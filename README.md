# Sergeant Chirp Dispatch – WebAR

A visitor scans a QR code, a web page opens (no app), they tap **Tap to start**, point
their phone at the sign, and Chirp appears on top of it with sound. Move away → Chirp
pauses. Come back → he carries on.

Other guides in this folder:
- **SETUP-HOSTING.md** – putting it online with GitHub Pages and `ar.sergeantchirp.com`
- **TESTING.md** – test checklist for iPhone and Android, plus known limitations

---

## What's in the folder

```
chirp-ar/
  index.html          Landing page (list of sites)
  pawling/            ← one folder per site
    index.html          the AR page (identical in every site – don't edit)
    site.json           words, settings and the list of clips  ← you edit this
    targets.mind        the compiled sign image(s)
    target-0.jpg        picture of the sign (shown in the "point your camera" hint)
    media/
      clip1-packed.mp4  the clip
  app/                Shared code and branding (logo lives in app/brand/)
  vendor/             MindAR + three.js libraries (don't edit)
  tools/
    make-packed-video.bat   drag a transparent video onto it → web-ready MP4
    compile.html            turns sign pictures into targets.mind
    dev-server.py           test server for your computer
  source-files/       Your original full-size files (NOT uploaded to the website)
```

The live address for a site is the folder name, e.g. `https://ar.sergeantchirp.com/pawling/`.

> Right now `pawling/` holds the **test** clip (Bubbles) and the **test** target (the
> TLECon picture), so you can try everything before the real Kane House assets exist.

---

## Swap a video

1. Export the clip **with a transparent background** (WebM with alpha, or ProRes 4444 .mov).
2. Drag the file onto **`tools/make-packed-video.bat`**. A new file called
   `yourname-packed.mp4` appears next to the original. It holds Chirp on the left and a
   black-and-white transparency mask on the right – that's normal.
3. Copy the `-packed.mp4` into the site's `media` folder.
4. Open `site.json` (Notepad is fine) and change the `"src"` line to the new file name:
   ```json
   "src": "media/welcome-packed.mp4"
   ```
5. Publish (see "Update the live page" below).

Keep your original transparent export in `source-files/` – you'll want it if you re-convert later.

### Size and position of Chirp

In `site.json`, each clip has a `placement`. Measurements are in **sign widths**,
measured from the **centre of the sign**:

| Setting | Meaning | Example |
|---|---|---|
| `height` | How tall Chirp is, compared to the sign's width | `1.0` = as tall as the sign is wide |
| `x` | Left (−) / right (+) | `0.6` = beside the sign on the right |
| `y` | Down (−) / up (+) | see below |
| `align` | `"center"` – Chirp's middle is at x/y. `"bottom"` – Chirp's feet are at x/y | |

Common setups:
- **Over the middle of the sign:** `"height": 1.0, "x": 0, "y": 0, "align": "center"`
- **Standing on top of a square sign:** `"height": 0.8, "x": 0, "y": 0.5, "align": "bottom"`
  (for a sign that's half as tall as it is wide, use `"y": 0.25`)
- **Standing beside it:** `"height": 0.9, "x": 0.75, "y": -0.5, "align": "bottom"`

Small changes (0.1 at a time) are easiest to judge.

### Standing upright vs. lying flat

Add `"standing": true` to a clip's `placement` and Chirp stands **up out of the sign**, like a
cardboard cut-out on a table, instead of lying flat on it like a sticker. (Pawling uses this.)

```json
"placement": { "standing": true, "height": 1.0, "x": 0, "y": 0 }
```

- `x` / `y` are where his **feet** touch the sign (0, 0 = centre). `"y": -0.3` moves him toward
  the front (bottom) edge; `"y": 0.3` toward the back.
- He faces whoever is standing at the sign's **bottom edge**.
- `align` isn't used in standing mode.
- **Only use it on signs that lie flat or tilt back** (tables, lecterns, ground panels). On a sign
  hanging on a wall or upright post, "standing" would make Chirp stick straight out toward the
  visitor, sideways. For upright signs, remove `"standing": true` so he sits on the sign's face.

### Loop or play once

`"loop": false` → plays once, then shows a **Watch again** button.
`"loop": true` → repeats forever.

---

## Change the sign / image target

1. Put a straight-on, tightly cropped picture of the sign (JPG or PNG, ~1000–1500 px) in the
   site folder as `target-0.jpg`. The original print file is better than a photo.
2. Open **`tools/compile.html`** in Chrome on your computer. (Once the site is live you can use
   `https://ar.sergeantchirp.com/tools/compile.html` instead.)
3. Choose the picture → **Compile** → **Download targets.mind**.
4. Replace the site's `targets.mind` with the downloaded file.

Good targets have lots of detail and contrast (illustrations, borders, textures). Big
plain areas, repeating patterns and mostly-text signs track poorly. If you design a new
sign, give it a busy, high-contrast illustration – Chirp's art works well.

---

## Add a new site

1. Copy the whole `pawling` folder and rename it, e.g. `van-wyck`. Use lowercase,
   no spaces. The name becomes the web address.
2. Inside the new folder:
   - Replace `target-0.jpg` with the new sign and compile a new `targets.mind` (above).
   - Replace the clip in `media/`.
   - Edit `site.json`: `title`, `subtitle`, `intro`, and the clip's `src`.
3. Add a line for it to the main `index.html`:
   ```html
   <li><a class="site" href="van-wyck/">Van Wyck Homestead · Fishkill</a></li>
   ```
4. Publish. The new site is at `https://ar.sergeantchirp.com/van-wyck/`.
5. Make the QR code from that address (any free QR generator; you already use one).

---

## Give a site its own look (e.g. TLECon 27)

Sites use the Sergeant Chirp look unless their `site.json` has a `"brand"` section. The
`tlecon27/` site shows how it works: rainbow background, TLECon logo, Bubbles on the start screen.

```json
"brand": {
  "name": "TLECon 27",                    ← shown in the browser tab
  "character": "Bubbles",                 ← used in "Loading Bubbles…"
  "logo": "brand/tlecon27-logo.webp",     ← top of the start screen
  "hero": "brand/bubbles.webp",           ← big character picture (optional)
  "css": "brand/theme.css",               ← colours, fonts, background
  "icon": "brand/icon.png",               ← home-screen / tab icon
  "themeColor": "#a22b8c"                 ← phone's address-bar colour
}
```
(The `←` notes are just explanations here. Don't type them into the file.)

To restyle a branded site, swap the pictures in its `brand/` folder (keep the same file names)
or change the colour codes at the top of its `theme.css`. Logos and characters look best as
transparent PNG/WebP files about 600–900 px wide. Keep each picture under about 150 KB.

---

## Several clips at one site (up to 3–4 plaques)

Each clip gets its own plaque. All of a site's plaques go into **one** `targets.mind`:

1. In `tools/compile.html`, select **all** the plaque pictures at once. The order shown under
   the pictures is their number: target 0, target 1, target 2…
2. In `site.json`, add one entry per clip in `interactions`, with the matching `"target"` number:

```json
"interactions": [
  { "target": 0, "title": "Welcome",
    "video": { "mode": "packed", "src": "media/welcome-packed.mp4" },
    "placement": { "height": 1.0, "x": 0, "y": 0, "align": "center" }, "loop": false },

  { "target": 1, "title": "Mehetabel",
    "video": { "mode": "packed", "src": "media/mehetabel-packed.mp4" },
    "placement": { "height": 1.0, "x": 0, "y": 0, "align": "center" }, "loop": false }
]
```

Watch the commas: there's one **between** entries and none after the last.
One QR code per site is enough: the page recognises whichever plaque the visitor points at.
Only one clip plays at a time.

---

## Update the live page

After any change, open **GitHub Desktop**:
1. You'll see your changed files listed on the left.
2. Type a short note in **Summary** (e.g. "New Pawling clip") → **Commit to main**.
3. Click **Push origin**.
4. Wait 1–2 minutes, then reload the page on your phone. If you still see the old version,
   close the tab and open the link again, because phones keep a cached copy for a few minutes.

---

## Test on your computer (optional)

Phones need a real `https://` address for the camera, so the main test is the live site.
To check layout and wording on your PC first:

```
cd "E:\Sergeant Chirp Dispatch\Oblong\chirp-ar"
python tools/dev-server.py
```

Then open `http://localhost:8123/pawling/?fakecam=1&debug=1` in Chrome. `fakecam` replaces
the webcam with a moving picture of the sign (`?fakecam=tilt` shows it at an angle, as if it
lies on a table, which is the way to check a "standing" clip), and `debug` shows frame rate and tracking state.
`?debug=1` also works on the live site, on a phone.

---

## Video tips for rural cell data

- Target **2–3 MB for a 20-second clip**. The test clip is 2.0 MB for 19 s.
- The converter makes Chirp up to 720 px tall at your clip's frame rate, with quality level
  CRF 24 and mono 96 kbps audio. If clips get large, lower the frame rate to 24 or 25 fps in
  your editor, or raise `CRF` in the .bat to 26–28.
- Keep clips short: 15–30 seconds. Split longer stories into several plaques.
- Leave a little empty space around Chirp in the frame. Tight crops can get a faint edge line.
- If you only have a green/blue-screen version of a clip, set `"mode": "chroma"` and
  `"keyColor": "#00ff00"` (or the screen colour). This is a last resort: it's heavier on
  phones and the edges are rougher.

## Brand colours used

Navy `#11334c`, red `#ff0000`, white, taken from the SCD logo. Fonts are standard system fonts
(Georgia for headings), so nothing extra has to download.
