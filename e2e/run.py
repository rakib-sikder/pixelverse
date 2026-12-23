"""
End-to-end checks against the built site.

    npm run build && npx wrangler dev --port 8787 --local   # in one terminal
    python -I e2e/run.py [base_url]                          # in another

Needs Python with Playwright (Chromium) and Pillow. Drives the real tools in
headless Chromium, downloads each result and inspects it with Pillow.
"""

import io
import json
import re
import sys
import tempfile
import time
from pathlib import Path

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
BASE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8787").rstrip("/")
TMP = Path(tempfile.mkdtemp(prefix="imgto-e2e-"))
results: list[tuple[str, bool, str]] = []


def check(name: str, ok: bool, detail: str = "") -> None:
    results.append((name, ok, detail))
    print(("PASS " if ok else "FAIL ") + name + (f" — {detail}" if detail else ""), flush=True)


def make_samples() -> dict[str, Path]:
    s = {}
    # Noisy photo-like JPEG, big enough that 50 KB needs real compression.
    im = Image.effect_noise((1600, 1200), 60).convert("RGB")
    d = ImageDraw.Draw(im)
    for i in range(0, 1600, 80):
        d.line((i, 0, 1600 - i, 1200), fill=(i % 255, 120, 200), width=9)
    s["photo"] = TMP / "photo.jpg"
    im.save(s["photo"], quality=95)
    # PNG with transparency.
    png = Image.new("RGBA", (640, 400), (0, 0, 0, 0))
    ImageDraw.Draw(png).ellipse((100, 50, 540, 350), fill=(220, 30, 60, 255))
    s["png"] = TMP / "logo.png"
    png.save(s["png"])
    # Portrait-ish scene for background removal: subject on a flat backdrop.
    p = Image.new("RGB", (640, 480), (40, 140, 220))
    pd = ImageDraw.Draw(p)
    pd.ellipse((220, 80, 420, 280), fill=(240, 200, 160))
    pd.rectangle((200, 260, 440, 480), fill=(200, 40, 40))
    s["person"] = TMP / "person.jpg"
    p.save(s["person"], quality=92)
    return s


def drop(page, path: Path) -> None:
    page.locator('input[type="file"]').first.set_input_files(str(path))


def convert_and_download(page, timeout=120_000) -> bytes:
    page.get_by_role("button", name=re.compile(r"^Convert \d")).click()
    btn = page.locator("li").get_by_role("button", name=re.compile("Download|Save", re.I)).first
    btn.wait_for(timeout=timeout)
    with page.expect_download(timeout=timeout) as dl:
        btn.click()
    return Path(dl.value.path()).read_bytes()


def main() -> int:
    samples = make_samples()
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        ctx = browser.new_context(accept_downloads=True, viewport={"width": 1366, "height": 900})
        page = ctx.new_page()
        errors: list[str] = []
        # Ad networks are blocked or unapproved on localhost; only our own errors count.
        page.on(
            "console",
            lambda m: m.type == "error"
            and not re.search(r"bauval|abscloud|araplhn|googlesyndication|adsbygoogle|ERR_|Failed to load resource|403|CORS", m.text)
            and errors.append(m.text),
        )
        page.on("pageerror", lambda e: errors.append(str(e)))

        # 1. Every sitemap URL renders with one H1, a canonical, JSON-LD and ads.
        sitemap = page.request.get(f"{BASE}/sitemap.xml").text()
        urls = re.findall(r"<loc>https://imgto\.online([^<]*)</loc>", sitemap)
        bad = []
        titles = set()
        for path in urls:
            resp = page.goto(BASE + (path or "/"))
            html = page.content()
            h1 = page.locator("h1").count()
            canon = page.locator('link[rel="canonical"]').get_attribute("href")
            title = page.title()
            lds = page.locator('script[type="application/ld+json"]').all_inner_texts()
            try:
                [json.loads(x) for x in lds]
                ld_ok = len(lds) >= 1
            except ValueError:
                ld_ok = False
            expected = f"https://imgto.online{path}".rstrip("/")
            ok = resp.status == 200 and h1 == 1 and canon == expected
            ok = ok and ld_ok and "adsbygoogle" in html and title not in titles
            titles.add(title)
            if not ok:
                bad.append(f"{path} status={resp.status} h1={h1} canon={canon} ld={ld_ok}")
        check(f"all {len(urls)} sitemap pages render with SEO tags + ads", not bad, "; ".join(bad[:5]))

        resp = page.goto(f"{BASE}/definitely-not-a-page")
        check("unknown path returns 404", resp.status == 404, str(resp.status))
        check("ads.txt served", "pub-3572966239030187" in page.request.get(f"{BASE}/ads.txt").text())

        # 2. Ads render on the home page (iframes get their srcdoc once in view).
        page.goto(BASE + "/")
        page.mouse.wheel(0, 3000)
        page.wait_for_timeout(1500)
        frames = page.locator('iframe[title="Advertisement"]')
        with_src = sum(1 for i in range(frames.count()) if frames.nth(i).get_attribute("srcdoc"))
        check("Adsterra slots filled on home", with_src >= 3, f"{with_src} of {frames.count()} iframes have srcdoc")

        # 3. Plain conversion.
        page.goto(f"{BASE}/png-to-jpg")
        drop(page, samples["png"])
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out))
        check("png-to-jpg produces a JPEG", im.format == "JPEG", im.format)

        # 4. Size budget.
        page.goto(f"{BASE}/compress-image-to-50kb")
        drop(page, samples["photo"])
        out = convert_and_download(page)
        check("compress-image-to-50kb fits 50 KB", len(out) <= 50 * 1024, f"{len(out)} bytes")

        # 5. Job-form photo preset.
        page.goto(f"{BASE}/photo-resizer-300x300")
        drop(page, samples["photo"])
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out))
        check("photo-resizer-300x300 → 300×300 ≤100 KB", im.size == (300, 300) and len(out) <= 100 * 1024, f"{im.size} {len(out)}B")

        page.goto(f"{BASE}/signature-resizer-300x80")
        drop(page, samples["photo"])
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out))
        check("signature-resizer → 300×80 ≤60 KB", im.size == (300, 80) and len(out) <= 60 * 1024, f"{im.size} {len(out)}B")

        # 6. TIFF now encodes in the browser.
        page.goto(f"{BASE}/png-to-tiff")
        drop(page, samples["png"])
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out))
        im.load()
        check("png-to-tiff writes a readable TIFF with alpha", im.format == "TIFF" and im.mode == "RGBA" and im.size == (640, 400), f"{im.format} {im.mode} {im.size}")

        # 6b. …and the deflate TIFF it wrote decodes again (UTIF needs pako).
        tiff = TMP / "roundtrip.tiff"
        tiff.write_bytes(out)
        page.goto(f"{BASE}/tiff-to-png")
        drop(page, tiff)
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out))
        check("tiff-to-png decodes a deflate TIFF", im.format == "PNG" and im.size == (640, 400), f"{im.format} {im.size}")

        # 7. Rotate.
        page.goto(f"{BASE}/rotate-image")
        drop(page, samples["png"])
        page.get_by_role("button", name="Right").click()
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out))
        check("rotate-image turns 90°", im.size == (400, 640), str(im.size))

        # 8. Black & white.
        page.goto(f"{BASE}/black-and-white-image")
        drop(page, samples["photo"])
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out)).convert("RGB")
        px = [im.getpixel((x, y)) for x in range(0, 1600, 97) for y in range(0, 1200, 89)]
        spread = max(max(p) - min(p) for p in px)
        check("black-and-white-image is grayscale", spread <= 12, f"max channel spread {spread}")

        # 9. Watermark changes the pixels where it is placed.
        page.goto(f"{BASE}/watermark-image")
        drop(page, samples["png"])
        page.get_by_label("Text").fill("IMGTO TEST")
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out)).convert("RGB")
        corner = im.crop((400, 330, 630, 395))
        colors = len(set(corner.tobytes()[i:i + 3] for i in range(0, len(corner.tobytes()), 3)))
        check("watermark-image draws text in the corner", colors > 3, f"{colors} colours in corner")

        # 10. Favicon.
        page.goto(f"{BASE}/favicon-generator")
        drop(page, samples["png"])
        out = convert_and_download(page)
        im = Image.open(io.BytesIO(out))
        check("favicon-generator writes multi-size ICO", im.format == "ICO" and len(im.info.get("sizes", [])) >= 5, str(im.info.get("sizes")))

        # 11. Base64.
        page.goto(f"{BASE}/image-to-base64")
        drop(page, samples["png"])
        page.get_by_test_id("b64-output").wait_for()
        text = page.get_by_test_id("b64-output").input_value()
        check("image-to-base64 gives a PNG data URI", text.startswith("data:image/png;base64,iVBOR"), text[:30])
        page.get_by_label("Base64 to image").fill(text)
        page.get_by_role("button", name="Decode").click()
        check("base64 decodes back to an image", page.get_by_test_id("b64-decoded").is_visible())

        # 12. Background removal with the real model.
        page.goto(f"{BASE}/remove-background")
        drop(page, samples["person"])
        card = page.get_by_test_id("bg-result").first
        page.wait_for_function(
            "document.querySelector('[data-testid=bg-result]')?.dataset.status === 'done' || document.querySelector('[data-testid=bg-result]')?.dataset.status === 'error'",
            timeout=300_000,
        )
        status = card.get_attribute("data-status")
        if status == "done":
            with page.expect_download() as dl:
                card.get_by_role("button", name="Download").click()
            im = Image.open(dl.value.path())
            a = im.getchannel("A")
            check(
                "remove-background: transparent backdrop, opaque subject",
                im.format == "PNG" and a.getpixel((5, 5)) < 20 and a.getpixel((320, 300)) > 235,
                f"corner α={a.getpixel((5, 5))} centre α={a.getpixel((320, 300))}",
            )
            page.get_by_role("radio", name="White").click()
            with page.expect_download() as dl:
                card.get_by_role("button", name="Download").click()
            im = Image.open(dl.value.path()).convert("RGB")
            check("remove-background: white background JPG", im.getpixel((5, 5)) >= (245, 245, 245), str(im.getpixel((5, 5))))
        else:
            check("remove-background finished", False, card.inner_text())

        check("no app console errors", not errors, " | ".join(errors[:3]))
        browser.close()

    failed = [r for r in results if not r[1]]
    print(f"\n{len(results) - len(failed)}/{len(results)} checks passed")
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main())
