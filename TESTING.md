# Testing checklist

Test on **one iPhone (Safari)** and **one Android phone (Chrome)**. Open the page from the
live `https://` address. The camera won't work from a file or a plain `http://` address.

Tip: add `?debug=1` to the address (e.g. `…/pawling/?debug=1`) to see frame rate and
tracking state in the corner. Above 20 fps is fine; under 15 fps will feel choppy.

## Before you start
- [ ] Print the target (`source-files/TLE Icon Test 4.jpg`, or the real sign later) at least
      15 cm / 6 in wide, on **matte** paper if you can. Glossy paper glares.
- [ ] Phone volume up. On iPhone, also check the ring/silent switch.
- [ ] Make a QR code from the page address and scan it with the phone's normal camera app.

## At your desk – iPhone ☐ / Android ☐

| # | Check | iPhone | Android |
|---|---|---|---|
| 1 | QR opens the page in Safari / Chrome (not an app) | ☐ | ☐ |
| 2 | Branded start screen appears within ~3 s on Wi-Fi | ☐ | ☐ |
| 3 | Tap to start → phone asks for camera permission → Allow | ☐ | ☐ |
| 4 | Camera view appears with the corner frame and the "Point your camera at the sign" hint | ☐ | ☐ |
| 5 | Point at the print: clip appears on it within ~1–2 s, **with sound** | ☐ | ☐ |
| 6 | Background around the character is see-through, with no black or white box | ☐ | ☐ |
| 7 | Character stays stuck to the print as you move/tilt the phone slowly | ☐ | ☐ |
| 8 | Move the phone away: clip **pauses** and the hint comes back | ☐ | ☐ |
| 9 | Point back: clip **resumes from where it stopped** (doesn't restart) | ☐ | ☐ |
| 10 | Let it finish: **Watch again** button appears and works | ☐ | ☐ |
| 11 | If "🔊 Tap for sound" ever appears, tapping it turns sound on | ☐ | ☐ |
| 12 | Deny camera on a fresh visit: a friendly "Camera needed" screen with instructions appears | ☐ | ☐ |
| 13 | Lock the phone mid-clip, unlock: no sound playing in the background, and it resumes when you point at the print | ☐ | ☐ |
| 14 | Repeat on **cellular data with Wi-Fi off**: note how long until Chirp appears | ___ s | ___ s |
| 15 | Try in dim room light | ☐ | ☐ |
| 16 | Try from 30 cm, 1 m, 2 m away, and at a steep angle | ☐ | ☐ |

## On site at the Kane House – iPhone ☐ / Android ☐

| # | Check | iPhone | Android |
|---|---|---|---|
| 1 | Signal strength at the sign: ___ bars, LTE/5G/3G? Time until Chirp appears: ___ s | ☐ | ☐ |
| 2 | QR on the real sign scans easily from a comfortable distance | ☐ | ☐ |
| 3 | Tracking works on the **real** sign (not just the print) | ☐ | ☐ |
| 4 | Works in direct sun, in shade, and (if relevant) at dusk | ☐ | ☐ |
| 5 | No glare problem from the sign's surface / laminate at normal viewing angles | ☐ | ☐ |
| 6 | Chirp's size and position look right next to the real sign | ☐ | ☐ |
| 7 | Sound is loud enough outdoors at full volume | ☐ | ☐ |
| 8 | A second visit loads faster (cached) | ☐ | ☐ |
| 9 | Hand the phone to someone who hasn't seen it: can they get it working without help? | ☐ | ☐ |

Note the phone models and iOS/Android versions you used:
iPhone ________ iOS ____   Android ________ version ____

---

# Known limitations compared with Zappar

- **Tracking stability.** MindAR is a free, open-source tracker. Zappar's commercial engine is
  more polished. Expect a little more wobble, especially at steep angles (past about 45–50°),
  far away, or when the sign fills only a small part of the screen. It's best at 0.5–2 m,
  roughly facing the sign. Moving fast can make it lose the sign for a moment. The page
  pauses, then resumes.
- **Chirp only exists while the sign is in view.** This is image tracking by design (it's
  the more stable choice on Android). There's no "leave Chirp in the room" mode like
  Zappar's world tracking.
- **Low light and glare.** Dim light makes the camera image noisy and detection slower.
  Glossy or laminated signs can wash out in sun. Matte finishes and evenly lit spots work best.
- **Sign design matters.** Signs with large plain areas, mostly text, or repeating patterns
  track poorly. Detailed, high-contrast artwork tracks well.
- **Older phones.** Needs iOS 15+ (iPhone 7 or newer) or a recent Android Chrome. On older
  or budget Androids, startup takes longer (the tracking engine is about 2.2 MB and has to
  warm up) and the frame rate may drop. Phones from about 2019 onward should be fine.
- **First-load size.** About 4 MB the first visit (engine ~3.2 MB + target 0.7 MB) plus
  about 2 MB per clip. Zappar's app/WebAR loader is similar or larger, but on weak rural
  signal the first load may take 10–30 s. Later visits use the cached copy.
- **In-app browsers.** Opening the link inside Facebook, Instagram or some QR-reader apps
  may block the camera. The phone's normal camera app opens Safari/Chrome correctly.
- **No built-in analytics.** Zappar gives scan statistics. This doesn't (yet). A free,
  privacy-friendly counter (e.g. GoatCounter) can be added later if you want numbers.
- **One clip at a time.** The page tracks one plaque at a time. If two plaques are in view,
  only one plays.
- **No offline mode.** Visitors need some signal.
