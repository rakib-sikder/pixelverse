import type { EditFocus } from "@/components/edit-fields";
import type { SettingsPreset } from "@/store/use-converter-store";

/**
 * Task pages — "compress image to 50 KB", "add watermark", "remove background".
 *
 * Conversion pages (lib/conversions.ts) catch people who know the format pair
 * they want; these catch people who know the job they want done, which is the
 * larger share of image searches. Each entry is a real query with its own copy
 * and opens the converter preset for that job. The two tools that are not the
 * converter (background remover, base64) have their own routes and are listed
 * here with `custom: true` so navigation, the sitemap and the home grid still
 * read from one list.
 */

export type ToolCategory = "compress" | "resize" | "edit" | "ai" | "utility";

export const CATEGORY_LABELS: Record<ToolCategory, string> = {
  ai: "AI tools",
  compress: "Compress",
  resize: "Resize",
  edit: "Edit",
  utility: "Utilities",
};

export type Tool = {
  slug: string;
  /** Short label for menus and cards. */
  name: string;
  /** One line under the name on cards. */
  blurb: string;
  category: ToolCategory;
  title: string;
  description: string;
  heading: string;
  intro: string;
  /** Rendered as the numbered how-to and HowTo structured data. */
  steps: string[];
  /** Longer explainer sections, each a heading and paragraphs. */
  sections: { heading: string; body: string[] }[];
  faqs: { q: string; a: string }[];
  preset?: SettingsPreset;
  focus?: EditFocus;
  /** Has its own route instead of the shared converter template. */
  custom?: boolean;
  /** Slugs of tool or conversion pages to link as "related". */
  related: string[];
};

const kbPage = (kb: number, extra: string): Tool => ({
  slug: `compress-image-to-${kb}kb`,
  name: `Compress to ${kb} KB`,
  blurb: `Shrink a photo until it is under ${kb} KB.`,
  category: "compress",
  title: `Compress Image to ${kb}KB Online — Free JPG Reducer`,
  description: `Reduce a JPG, PNG or HEIC photo to under ${kb} KB in seconds. Free, no upload, no sign-up — the quality is chosen automatically to fit the limit.`,
  heading: `Compress an image to ${kb} KB`,
  intro: `Upload forms love a hard size limit. Drop your photo here and ImgTo searches for the highest JPG quality that still comes in under ${kb} KB — no guessing with sliders, and the photo never leaves your device.`,
  steps: [
    "Drop or paste your photo (JPG, PNG, HEIC, WebP and more all work).",
    `The size limit is already set to ${kb} KB. Optionally resize too — smaller dimensions keep more quality under the same limit.`,
    "Press Convert and download the result. The file card shows the exact size it reached.",
  ],
  sections: [
    {
      heading: `How ImgTo hits exactly ${kb} KB`,
      body: [
        `Instead of one fixed quality, ImgTo runs a binary search over the encoder's quality setting, re-encoding the image until it finds the best quality that fits under ${kb} KB. That is why the result looks as good as a ${kb} KB file can.`,
        extra,
      ],
    },
    {
      heading: "If the photo still will not fit",
      body: [
        "A very large photo can be too detailed to squeeze under a small limit at any sensible quality. Turn on Resize and bring the longest side down — 1200 px for most forms, 600 px for small ID uploads. Fewer pixels need far fewer bytes.",
      ],
    },
  ],
  faqs: [
    {
      q: `Will my photo still look good at ${kb} KB?`,
      a: `For on-screen use, almost always. ImgTo picks the highest quality that fits, and combining it with a modest resize keeps faces and text sharp.`,
    },
    {
      q: "Is my photo uploaded anywhere?",
      a: "No. Compression runs in your browser with WebAssembly. The file never leaves your phone or computer.",
    },
    {
      q: "Can I compress several photos at once?",
      a: "Yes — drop as many as you like. Each one is fitted under the limit separately and you can download them together as a ZIP.",
    },
  ],
  preset: { target: "jpeg", targetKb: kb },
  related: ["compress-image", "resize-image", "photo-resizer-300x300", "heic-to-jpg"],
});

export const TOOLS: Tool[] = [
  {
    slug: "remove-background",
    name: "Remove background",
    blurb: "Cut out the subject and make the background transparent or any colour.",
    category: "ai",
    custom: true,
    title: "Remove Background from Image Free — AI, No Upload",
    description:
      "Remove image backgrounds in seconds with AI that runs in your browser. Free transparent PNG or white background — no upload, no sign-up, no watermark.",
    heading: "Remove the background from an image",
    intro:
      "Product photos, profile pictures, passport and ID photos, stickers — drop the image and the AI model cuts out the subject automatically. It runs entirely on your device, so the photo is never uploaded to a server.",
    steps: [
      "Drop, paste or choose a photo (JPG, PNG, WebP, HEIC…).",
      "Wait a few seconds while the AI model separates the subject from the background. The first run downloads the model once; after that it is cached.",
      "Keep the background transparent, or pick white, a colour, or blur — then download a PNG or JPG.",
    ],
    sections: [
      {
        heading: "Free background removal without uploading your photo",
        body: [
          "Most background removers send your photo to their servers and charge for the full-resolution result. ImgTo runs an open-licence segmentation model (ormbg, Apache-2.0) directly in your browser with ONNX Runtime WebAssembly, so the full-resolution cut-out is free and the image stays private.",
          "On computers with WebGPU you can switch to the HD model (BiRefNet, MIT licence) for finer hair and edge detail.",
        ],
      },
      {
        heading: "What it is good at",
        body: [
          "People, portraits and selfies; products on a table; pets; cars; logos on a plain background. Photos with a clear subject and some contrast against the background give the cleanest edges.",
          "For passport and visa photos, remove the background, choose white, then use the 300×300 photo resizer to hit the exact size your form asks for.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is the background remover really free?",
        a: "Yes. There are no credits, no sign-up and no watermark, and the download is full resolution.",
      },
      {
        q: "Is my photo uploaded?",
        a: "No. The AI model is downloaded to your browser and runs there. Your photo never leaves your device.",
      },
      {
        q: "Why is the first run slower?",
        a: "The first time, the browser downloads the AI model (about 44 MB, or 115 MB for HD). It is cached, so later photos start almost instantly.",
      },
      {
        q: "Can I put a white background for a passport photo?",
        a: "Yes — after the cut-out, choose White as the background and download as JPG.",
      },
    ],
    related: ["photo-resizer-300x300", "compress-image", "resize-image", "png-to-jpg"],
  },
  {
    slug: "compress-image",
    name: "Compress image",
    blurb: "Make JPG, PNG and WebP files smaller without visible loss.",
    category: "compress",
    title: "Compress Image Online Free — Reduce JPG, PNG Size",
    description:
      "Compress images online for free. Reduce JPG, PNG, WebP and HEIC file size by up to 90% with no visible quality loss. Batch compression, no upload, no sign-up.",
    heading: "Compress images without losing quality",
    intro:
      "Big photos slow down websites, bounce off email size limits and get rejected by upload forms. ImgTo re-encodes them with modern codecs (MozJPEG, libwebp, AVIF) right in your browser and usually cuts the size by more than half with no difference you can see.",
    steps: [
      "Drop your images — as many as you like.",
      "Keep JPG, or switch to WebP/AVIF for even smaller files. Move the quality slider, or set a target size in KB.",
      "Press Convert and download each file, or all of them as a ZIP.",
    ],
    sections: [
      {
        heading: "Which format compresses best?",
        body: [
          "For photos, AVIF is the smallest, WebP is close behind and opens everywhere on the web, and JPG (encoded with MozJPEG here) is the safe choice for email, documents and forms.",
          "For screenshots, logos and graphics with flat colour, PNG with the oxipng optimiser or lossless WebP keeps every pixel and still saves space.",
        ],
      },
      {
        heading: "The biggest saving is usually resizing",
        body: [
          "A 4000-pixel camera photo shown at 1200 pixels wastes most of its bytes. Turning on Resize alongside compression often makes a file ten times smaller with no visible change on screen.",
        ],
      },
    ],
    faqs: [
      {
        q: "Does compressing reduce quality?",
        a: "Lossy compression discards detail the eye barely notices. At the default quality the difference is very hard to see; raise the slider for photos you will print or crop.",
      },
      {
        q: "How do I compress to a specific size like 100 KB?",
        a: "Turn on Target file size and type the limit. ImgTo picks the best quality that fits automatically.",
      },
      {
        q: "Are my images uploaded?",
        a: "No, all compression happens in your browser. Nothing is sent to a server.",
      },
    ],
    preset: { target: "jpeg" },
    related: ["compress-jpeg", "compress-png", "compress-image-to-100kb", "jpg-to-webp"],
  },
  {
    slug: "compress-jpeg",
    name: "Compress JPEG",
    blurb: "Shrink JPG photos with MozJPEG.",
    category: "compress",
    title: "Compress JPEG Online — Reduce JPG File Size Free",
    description:
      "Reduce JPG and JPEG file size online with MozJPEG. Batch compress photos without visible quality loss, free, with no upload and no limits.",
    heading: "Compress JPEG photos",
    intro:
      "Phone and camera JPGs are saved at very high quality to be safe, which makes them several megabytes each. Re-encoding with MozJPEG at a sensible quality usually halves them or better while looking the same.",
    steps: [
      "Drop your JPG/JPEG files.",
      "Adjust quality (75 is a good default) or set a target size in KB.",
      "Convert and download the smaller JPGs, one by one or as a ZIP.",
    ],
    sections: [
      {
        heading: "Why MozJPEG",
        body: [
          "MozJPEG is Mozilla's improved JPEG encoder. It produces standard JPG files that open everywhere, but uses smarter quantisation and progressive encoding to make them 5–15% smaller than ordinary encoders at the same quality.",
          "Compressing from the original each time matters: ImgTo always works from your source file, so trying several quality settings never stacks up generations of loss.",
        ],
      },
    ],
    faqs: [
      {
        q: "What quality should I use?",
        a: "70–80 for sharing and websites, 85–90 for photos you may print. Below 60 artefacts start to show around edges and text.",
      },
      {
        q: "JPG or JPEG — is there a difference?",
        a: "No. They are the same format; .jpeg and .jpg are just two spellings of the extension.",
      },
    ],
    preset: { target: "jpeg", quality: 75 },
    related: ["compress-image", "compress-image-to-50kb", "png-to-jpg", "jpg-to-webp"],
  },
  {
    slug: "compress-png",
    name: "Compress PNG",
    blurb: "Lossless PNG optimisation with oxipng.",
    category: "compress",
    title: "Compress PNG Online — Lossless PNG Optimizer Free",
    description:
      "Optimise PNG images losslessly with oxipng in your browser. Keep transparency and every pixel while reducing file size. Free, no upload.",
    heading: "Compress PNG images losslessly",
    intro:
      "PNG is lossless, so the usual way to shrink it — throwing away detail — is not on the table. Instead, ImgTo re-packs the image with oxipng, trying better filters and deflate settings to make the same pixels take fewer bytes.",
    steps: [
      "Drop your PNG files (screenshots, logos, graphics).",
      "Leave “Optimise with oxipng” on. For much bigger savings, switch the output to WebP with Lossless on.",
      "Convert and download — transparency is kept.",
    ],
    sections: [
      {
        heading: "How much smaller will it get?",
        body: [
          "Typically 10–30% for PNGs saved by ordinary software, sometimes more for screenshots. Because nothing is discarded, the result is pixel-for-pixel identical.",
          "If the PNG is a photograph, PNG is the wrong format for it — converting to JPG or WebP will cut it by 80–90%.",
        ],
      },
    ],
    faqs: [
      {
        q: "Will transparency be kept?",
        a: "Yes. The alpha channel is preserved exactly.",
      },
      {
        q: "Is it really lossless?",
        a: "Yes. oxipng only changes how the data is packed, never the pixel values.",
      },
    ],
    preset: { target: "png", optimize: true },
    related: ["compress-image", "png-to-webp", "png-to-jpg", "remove-background"],
  },
  kbPage(
    20,
    "20 KB is a common limit for signatures and thumbnail photos on government and exam portals. At this size, resizing the image to around 300 px wide first is almost always necessary.",
  ),
  kbPage(
    50,
    "50 KB is typical for passport-size photos and signatures on job, admission and visa application portals. A 300×300 or 600×600 photo fits comfortably at good quality.",
  ),
  kbPage(
    100,
    "100 KB fits a sharp profile or ID photo, or a reasonably detailed photo at around 1000 px wide — the most common limit on online application forms.",
  ),
  kbPage(
    200,
    "200 KB leaves room for a full-width photo at 1600–2000 px, which is enough for most websites, listings and email attachments.",
  ),
  {
    slug: "resize-image",
    name: "Resize image",
    blurb: "Change width and height in pixels or percent.",
    category: "resize",
    title: "Resize Image Online — Change Image Size in Pixels Free",
    description:
      "Resize images to exact pixel dimensions or by percentage. Keep aspect ratio, crop to fill, batch resize JPG, PNG, WebP and HEIC. Free, no upload.",
    heading: "Resize images to any size",
    intro:
      "Set a width, a height, or both, or scale by percentage. ImgTo uses high-quality Lanczos resampling and can fit inside the box, fill it exactly by cropping, or stretch — for one photo or a whole folder.",
    steps: [
      "Drop your images.",
      "Open Resize: choose pixels or percent, type the size, and pick Fit, Fill or Stretch.",
      "Choose the output format and press Convert, then download.",
    ],
    sections: [
      {
        heading: "Fit, fill or stretch?",
        body: [
          "Fit keeps the whole picture inside the size you give, so one side may come out smaller. Fill covers the whole box and crops the overflow from the centre — use it for exact sizes like 1080×1080 posts. Stretch forces the size and distorts the picture, which is rarely what you want.",
          "Leave one side empty to have it calculated from the aspect ratio.",
        ],
      },
      {
        heading: "Common sizes",
        body: [
          "Instagram post 1080×1080, story 1080×1920; Facebook cover 1640×624; YouTube thumbnail 1280×720; LinkedIn banner 1584×396; passport photo 600×600; website hero 1920 wide.",
        ],
      },
    ],
    faqs: [
      {
        q: "Will resizing make my image blurry?",
        a: "Making an image smaller keeps it sharp. Making it larger than the original cannot add detail, so “Don't enlarge” is on by default.",
      },
      {
        q: "Can I resize many images at once?",
        a: "Yes — every file in the queue gets the same resize settings, and you can download them all as a ZIP.",
      },
    ],
    preset: { target: "jpeg", ops: { resize: { mode: "dimensions", width: 1200, height: null, fit: "contain", noEnlarge: true } } },
    related: ["compress-image", "photo-resizer-300x300", "favicon-generator", "rotate-image"],
  },
  {
    slug: "photo-resizer-300x300",
    name: "Photo 300×300 (job form)",
    blurb: "Applicant photo at 300×300 px under 100 KB.",
    category: "resize",
    title: "Resize Photo to 300x300 Pixels & 100KB — Job Application",
    description:
      "Make a 300×300 pixel applicant photo under 100 KB for job, admission and government application forms (e.g. Teletalk). Free, instant, no upload.",
    heading: "Resize a photo to 300×300 pixels under 100 KB",
    intro:
      "Online job and admission applications — including Teletalk-based government circulars in Bangladesh — usually ask for a 300×300 pixel photo no larger than 100 KB. This page is preset to exactly that: drop your photo and download a compliant JPG.",
    steps: [
      "Drop a clear, front-facing photo. For a white background, run it through Remove background first.",
      "The output is already set to 300×300 pixels (cropped to fill from the centre) and under 100 KB.",
      "Press Convert, check the preview, and download the JPG.",
    ],
    sections: [
      {
        heading: "Photo requirements most forms use",
        body: [
          "Size 300×300 pixels, JPG format, maximum 100 KB, recent colour photo with a plain light background and the face centred. Always check the exact numbers in the circular you are applying to — if they differ, change Resize and Target file size before converting.",
          "The crop is taken from the centre. If your face is off to one side, crop the photo roughly square on your phone first.",
        ],
      },
    ],
    faqs: [
      {
        q: "Does this work for Teletalk job applications?",
        a: "Yes — the preset matches the common Teletalk applicant photo requirement of 300×300 px and up to 100 KB. Always confirm with the specific circular.",
      },
      {
        q: "My photo is from an iPhone (HEIC). Will it work?",
        a: "Yes, HEIC photos are converted to JPG automatically.",
      },
    ],
    preset: {
      target: "jpeg",
      targetKb: 100,
      ops: { resize: { mode: "dimensions", width: 300, height: 300, fit: "cover", noEnlarge: false } },
    },
    related: ["signature-resizer-300x80", "remove-background", "compress-image-to-100kb", "heic-to-jpg"],
  },
  {
    slug: "signature-resizer-300x80",
    name: "Signature 300×80",
    blurb: "Applicant signature at 300×80 px under 60 KB.",
    category: "resize",
    title: "Resize Signature to 300x80 Pixels & 60KB — Online Free",
    description:
      "Resize a scanned or photographed signature to 300×80 pixels under 60 KB for job and admission application forms. Free and private — nothing is uploaded.",
    heading: "Resize a signature to 300×80 pixels under 60 KB",
    intro:
      "Application portals typically want the signature as a 300×80 pixel JPG of at most 60 KB. Photograph your signature on white paper, drop it here and download a file that passes the check.",
    steps: [
      "Sign on plain white paper with a dark pen and take a sharp photo in good light.",
      "Crop the photo close around the signature on your phone, then drop it here — size and limit are preset.",
      "Optionally raise Contrast under Adjust to make the ink darker, then Convert and download.",
    ],
    sections: [
      {
        heading: "Tips for a clean signature image",
        body: [
          "Shoot straight from above so the signature is not skewed, avoid shadows from your phone, and crop most of the empty paper away before resizing — a 300×80 box is very wide and short, so extra paper above and below makes the ink tiny.",
          "In Adjust colours, set Black & white to 100 and raise Contrast to around 150 for crisp black ink on a white background.",
        ],
      },
    ],
    faqs: [
      {
        q: "What size is a signature for Teletalk applications?",
        a: "Commonly 300×80 pixels and up to 60 KB. Confirm with the circular you are applying to.",
      },
      {
        q: "Can I make the background pure white?",
        a: "Raise Contrast and Brightness under Adjust colours until the paper turns white, or use Remove background and choose a white background.",
      },
    ],
    preset: {
      target: "jpeg",
      targetKb: 60,
      ops: { resize: { mode: "dimensions", width: 300, height: 80, fit: "cover", noEnlarge: false } },
    },
    focus: "adjust",
    related: ["photo-resizer-300x300", "compress-image-to-50kb", "black-and-white-image", "resize-image"],
  },
  {
    slug: "favicon-generator",
    name: "Favicon generator",
    blurb: "Multi-size favicon.ico from any image.",
    category: "resize",
    title: "Favicon Generator — Create favicon.ico from PNG or JPG",
    description:
      "Generate a multi-size favicon.ico (16, 32, 48, 64, 128, 256 px) from any PNG, JPG or SVG in your browser. Free, instant and private.",
    heading: "Generate a favicon.ico",
    intro:
      "Drop your logo and get a single favicon.ico containing every standard size, so browsers and Windows always pick a crisp one. The image is squared and resized to 256 px first.",
    steps: [
      "Drop a square logo or icon — PNG or SVG with a transparent background works best.",
      "Output is preset to ICO at 256×256, containing 16–256 px sizes.",
      "Convert, download favicon.ico and place it at the root of your website.",
    ],
    sections: [
      {
        heading: "Why one ICO with several sizes",
        body: [
          "Browser tabs show 16 or 32 px, bookmarks and shortcuts up to 64 px, and Windows tiles larger. A favicon with only one size gets scaled and looks soft everywhere else; a multi-size ICO lets each place pick the sharpest match.",
          "Keep the design simple: thin lines and small text disappear at 16 pixels.",
        ],
      },
    ],
    faqs: [
      {
        q: "Where do I put favicon.ico?",
        a: "At the root of your site (example.com/favicon.ico). Browsers request it there automatically.",
      },
      {
        q: "Is transparency supported?",
        a: "Yes, each size inside the ICO is a PNG with full transparency.",
      },
    ],
    preset: {
      target: "ico",
      ops: { resize: { mode: "dimensions", width: 256, height: 256, fit: "cover", noEnlarge: false } },
    },
    related: ["png-to-ico", "jpg-to-ico", "svg-to-png", "remove-background"],
  },
  {
    slug: "rotate-image",
    name: "Rotate image",
    blurb: "Turn photos 90°, 180° or 270°.",
    category: "edit",
    title: "Rotate Image Online — Turn Photos 90° Free",
    description:
      "Rotate JPG, PNG, WebP and HEIC images 90°, 180° or 270° and save them permanently. Batch rotate in your browser — free, no upload.",
    heading: "Rotate images",
    intro:
      "Sideways phone photos and scans are fixed with two clicks. Rotate one image or a whole batch, then save in the same or a different format.",
    steps: [
      "Drop the images you want to rotate.",
      "Under Rotate & flip, press Left or Right until the rotation is correct.",
      "Convert and download the rotated files.",
    ],
    sections: [
      {
        heading: "Rotation that sticks",
        body: [
          "Some viewers rotate photos using a hidden EXIF orientation flag, which other apps ignore — that is why a photo can look right on your phone and sideways on a website. ImgTo actually rotates the pixels, so the result looks the same everywhere.",
        ],
      },
    ],
    faqs: [
      {
        q: "Does rotating reduce quality?",
        a: "Saving as PNG keeps it lossless. JPG re-encodes at the quality you pick, which at 85+ is visually identical.",
      },
      {
        q: "Can I rotate many photos at once?",
        a: "Yes, the same rotation applies to every image in the queue.",
      },
    ],
    preset: { target: "jpeg", quality: 90 },
    focus: "rotate",
    related: ["flip-image", "resize-image", "watermark-image", "compress-image"],
  },
  {
    slug: "flip-image",
    name: "Flip / mirror image",
    blurb: "Mirror horizontally or flip vertically.",
    category: "edit",
    title: "Flip Image Online — Mirror Photo Horizontally Free",
    description:
      "Mirror a photo horizontally or flip it vertically in one click. Fix mirrored selfies and scanned documents. Free, batch, no upload.",
    heading: "Flip or mirror an image",
    intro:
      "Front cameras often save selfies mirrored, so text on your shirt reads backwards. Mirror it back here, or flip any image upside down.",
    steps: [
      "Drop your images.",
      "Mirror is already on; toggle Flip for a vertical flip, or rotate as well.",
      "Convert and download.",
    ],
    sections: [
      {
        heading: "Mirror vs flip",
        body: [
          "Mirror swaps left and right, like looking in a mirror — the fix for selfies. Flip swaps top and bottom. Combining both is the same as rotating by 180°.",
        ],
      },
    ],
    faqs: [
      { q: "How do I un-mirror a selfie?", a: "Drop it here and press Convert — Mirror is pre-selected." },
      { q: "Is the photo uploaded?", a: "No, flipping runs in your browser." },
    ],
    preset: { target: "jpeg", quality: 90, ops: { flipH: true } },
    focus: "rotate",
    related: ["rotate-image", "resize-image", "compress-image", "remove-background"],
  },
  {
    slug: "watermark-image",
    name: "Add watermark",
    blurb: "Stamp text on photos in batch.",
    category: "edit",
    title: "Add Watermark to Photos Online Free — Batch, No Upload",
    description:
      "Add a text watermark to photos in batch: choose text, colour, size, opacity and position. Protect your images before posting. Free, private, no upload.",
    heading: "Add a watermark to your photos",
    intro:
      "Type your name, brand or website, choose where it goes and how strong it looks, and every photo in the queue is stamped the same way. The watermark scales with each image so it looks consistent across sizes.",
    steps: [
      "Drop the photos to watermark.",
      "In Watermark, type the text, then set colour, size, opacity and one of nine positions.",
      "Convert and download — the original files are untouched.",
    ],
    sections: [
      {
        heading: "A watermark that deters without ruining the photo",
        body: [
          "Around 50–70% opacity in a corner is visible enough to credit you without distracting from the picture. For stock-style protection, put it in the middle at lower opacity and a larger size — it is much harder to crop out.",
          "The watermark is drawn after resizing, so it is never blurred by scaling.",
        ],
      },
    ],
    faqs: [
      { q: "Can I watermark many photos at once?", a: "Yes, the same watermark is applied to every image in the queue." },
      { q: "Can I add a logo instead of text?", a: "Text watermarks are supported today; image/logo watermarks are on the roadmap." },
    ],
    preset: { target: "jpeg", quality: 88 },
    focus: "watermark",
    related: ["compress-image", "resize-image", "rotate-image", "black-and-white-image"],
  },
  {
    slug: "black-and-white-image",
    name: "Black & white",
    blurb: "Convert photos to grayscale.",
    category: "edit",
    title: "Convert Image to Black and White Online — Grayscale Free",
    description:
      "Turn colour photos into black and white (grayscale) instantly. Adjust contrast and brightness, batch convert, free and private.",
    heading: "Make an image black and white",
    intro:
      "Convert photos and scans to grayscale for a classic look, for printing on a mono printer, or to make document scans cleaner. Fine-tune brightness and contrast before you save.",
    steps: [
      "Drop your images.",
      "Black & white is preset to 100%. Raise Contrast for punchier results or for scanned documents.",
      "Convert and download.",
    ],
    sections: [
      {
        heading: "Tips",
        body: [
          "For documents and signatures, push Contrast to 140–170 so paper turns white and ink turns black. For portraits, a little extra contrast and a touch of Sharpen restore the depth colour was providing.",
        ],
      },
    ],
    faqs: [
      { q: "Does grayscale make the file smaller?", a: "Usually a little, since there is less colour information to store." },
      { q: "Can I get a sepia tone instead?", a: "Yes, set Black & white to 0 and raise Sepia under Adjust colours." },
    ],
    preset: { target: "jpeg", quality: 88, ops: { filters: { brightness: 100, contrast: 110, saturation: 100, grayscale: 100, sepia: 0, blur: 0, sharpen: 0 } } },
    focus: "adjust",
    related: ["blur-image", "sharpen-image", "signature-resizer-300x80", "watermark-image"],
  },
  {
    slug: "blur-image",
    name: "Blur image",
    blurb: "Soften a photo or make a blurred background.",
    category: "edit",
    title: "Blur Image Online Free — Gaussian Blur Photo Tool",
    description:
      "Apply a Gaussian blur to any photo — make soft backgrounds, wallpapers or hide details. Adjustable strength, batch, free and private.",
    heading: "Blur an image",
    intro:
      "Add an even Gaussian blur to a whole image: create soft background plates for text, dreamy wallpapers, or obscure details before you share a screenshot.",
    steps: [
      "Drop your images.",
      "Set the blur radius under Adjust colours & effects (preset to 8 px).",
      "Convert and download.",
    ],
    sections: [
      {
        heading: "How strong should the blur be?",
        body: [
          "The radius is in pixels of the output image, so a 4000 px photo needs more blur than a 800 px one for the same look. 4–8 px softens, 15–25 px turns a scene into a smooth background, 30+ px leaves only colour.",
          "Blurring is irreversible once saved — keep your original.",
        ],
      },
    ],
    faqs: [
      { q: "Can I blur only part of an image?", a: "Not yet — the blur applies to the whole image. Selective blur is on the roadmap." },
      { q: "Is blurring enough to hide sensitive text?", a: "A strong blur (20 px+) hides small text well, but for passwords or IDs it is safer to crop the area out completely." },
    ],
    preset: { target: "jpeg", quality: 88, ops: { filters: { brightness: 100, contrast: 100, saturation: 100, grayscale: 0, sepia: 0, blur: 8, sharpen: 0 } } },
    focus: "adjust",
    related: ["black-and-white-image", "sharpen-image", "remove-background", "compress-image"],
  },
  {
    slug: "sharpen-image",
    name: "Sharpen image",
    blurb: "Crisper details with unsharp mask.",
    category: "edit",
    title: "Sharpen Image Online — Make Blurry Photos Clearer Free",
    description:
      "Sharpen slightly soft photos with an unsharp mask and adjust brightness and contrast. Free, batch, runs in your browser with no upload.",
    heading: "Sharpen an image",
    intro:
      "A gentle unsharp mask brings back crispness to photos that were resized, slightly out of focus or softened by compression.",
    steps: [
      "Drop your images.",
      "Sharpen is preset to 50 — raise or lower to taste.",
      "Convert and download.",
    ],
    sections: [
      {
        heading: "What sharpening can and cannot do",
        body: [
          "Sharpening increases contrast along edges, which makes slightly soft photos look crisper. It cannot recover detail that was never captured, so a badly blurred photo will gain halos rather than clarity. Use moderate values and check faces and text in the preview.",
        ],
      },
    ],
    faqs: [
      { q: "How much sharpening should I use?", a: "20–50 for photos that will be viewed on screen; push higher only for heavily downscaled images." },
      { q: "Does it work in batch?", a: "Yes, every image in the queue is sharpened the same way." },
    ],
    preset: { target: "jpeg", quality: 90, ops: { filters: { brightness: 100, contrast: 100, saturation: 100, grayscale: 0, sepia: 0, blur: 0, sharpen: 50 } } },
    focus: "adjust",
    related: ["blur-image", "black-and-white-image", "resize-image", "compress-image"],
  },
  {
    slug: "image-to-base64",
    name: "Image to Base64",
    blurb: "Data URI and Base64 string for HTML/CSS.",
    category: "utility",
    custom: true,
    title: "Image to Base64 Converter — Data URI for HTML & CSS",
    description:
      "Convert JPG, PNG, SVG, WebP or GIF to a Base64 string or data URI, with ready-to-paste HTML img and CSS background snippets. Free, private, instant.",
    heading: "Convert an image to Base64",
    intro:
      "Embed small icons and images directly in HTML, CSS, JSON or email templates. Drop an image to get its Base64 string, a data URI, and copy-ready snippets.",
    steps: [
      "Drop or paste an image.",
      "Pick the output: raw Base64, data URI, HTML <img> or CSS background.",
      "Click Copy and paste it into your code.",
    ],
    sections: [
      {
        heading: "When to inline images as Base64",
        body: [
          "Base64 makes data about a third larger than the original file, and inlined images cannot be cached separately. It is worth it for tiny icons, email templates where external images are blocked, and single-file HTML documents — not for large photos.",
          "Compress or resize the image first to keep the string short.",
        ],
      },
    ],
    faqs: [
      { q: "Is my image uploaded?", a: "No. The encoding uses your browser's FileReader; nothing leaves your device." },
      { q: "Can I convert Base64 back to an image?", a: "Yes — paste a data URI or Base64 string in the decoder box below the encoder and download the image." },
    ],
    related: ["compress-image", "svg-to-png", "png-to-webp", "favicon-generator"],
  },
];

export const CUSTOM_TOOL_SLUGS = new Set(TOOLS.filter((t) => t.custom).map((t) => t.slug));

export function toolBySlug(slug: string): Tool | undefined {
  return TOOLS.find((t) => t.slug === slug);
}

/** Tools served by the shared [slug] template (i.e. not custom routes). */
export const TEMPLATE_TOOLS = TOOLS.filter((t) => !t.custom);
