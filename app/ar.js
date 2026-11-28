/*
 * Sergeant Chirp Dispatch – WebAR player (shared by every site).
 *
 * Each site folder (e.g. /pawling/) has:
 *   index.html   – tiny page that loads this file
 *   site.json    – titles, text, and the list of interactions (clips)
 *   targets.mind – compiled image target(s) for that site
 *   media/       – the video clips
 *
 * You should not need to edit this file to add a site or swap a video.
 * See README.md.
 *
 * URL options for testing:
 *   ?debug=1    shows frame rate and tracking state
 *   ?fakecam=1  replaces the camera with a moving picture of the sign (desktop testing)
 */
import { createVideoMaterial } from "./video-material.js";

const SITE_BASE = new URL("./", location.href);
const params = new URLSearchParams(location.search);
const DEBUG = params.has("debug");
const FAKECAM = params.has("fakecam");

const $ = (sel) => document.querySelector(sel);
let started = false; // becomes true once the camera + tracking are running
const show = (el, on = true) => { el.hidden = !on; };

// ---------------------------------------------------------------- UI
document.body.insertAdjacentHTML("beforeend", `
  <div id="ar"></div>

  <section id="start" class="layer pending">
    <img class="logo" id="brandLogo" alt="">
    <img class="hero" id="brandHero" alt="" hidden>
    <div class="card">
      <h1 data-text="title"></h1>
      <p class="subtitle" data-text="subtitle"></p>
      <p class="intro" data-text="intro"></p>
      <button class="btn" id="startBtn" disabled>Loading…</button>
      <p class="note" data-text="note"></p>
    </div>
  </section>

  <section id="loading" class="layer" hidden>
    <div class="spinner"></div>
    <div id="loadingText">Starting camera…</div>
  </section>

  <section id="hint" class="layer" hidden>
    <div class="frame"><i></i><i></i><i></i><i></i></div>
    <div class="pill"><img id="hintImg" alt="" hidden><span data-text="hint"></span></div>
  </section>

  <div id="controls">
    <div id="buffering" class="pill" hidden><div class="spinner" style="width:24px;height:24px;border-width:3px"></div><span data-text="loadingClip"></span></div>
    <button id="soundBtn" class="btn small light" hidden>🔊 Tap for sound</button>
    <button id="replayBtn" class="btn small" hidden>↻ Watch again</button>
  </div>

  <section id="error" class="layer" hidden>
    <h2 id="errTitle">Camera needed</h2>
    <p id="errMsg"></p>
    <ul id="errTips"></ul>
    <button class="btn small" onclick="location.reload()">Try again</button>
  </section>

  ${DEBUG ? '<div id="debug"></div>' : ""}
`);

const ui = {
  start: $("#start"), startBtn: $("#startBtn"),
  loading: $("#loading"), loadingText: $("#loadingText"),
  hint: $("#hint"), hintImg: $("#hintImg"),
  buffering: $("#buffering"), soundBtn: $("#soundBtn"), replayBtn: $("#replayBtn"),
  error: $("#error"), errTitle: $("#errTitle"), errMsg: $("#errMsg"), errTips: $("#errTips"),
  debug: $("#debug"),
};

function showError(title, msg, tips = []) {
  [ui.start, ui.loading, ui.hint].forEach((el) => show(el, false));
  ui.errTitle.textContent = title;
  ui.errMsg.textContent = msg;
  ui.errTips.innerHTML = tips.map((t) => `<li>${t}</li>`).join("");
  show(ui.error);
}

const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const cameraTips = isIOS
  ? ["Open this page in <b>Safari</b> (not inside Facebook or Instagram).",
     "Tap <b>aA</b> in the address bar → <b>Website Settings</b> → <b>Camera: Allow</b>.",
     "Or go to iPhone <b>Settings → Safari → Camera → Allow</b>."]
  : ["Open this page in <b>Chrome</b> (not inside Facebook or Instagram).",
     "Tap the <b>lock/settings icon</b> left of the address → <b>Permissions</b> → <b>Camera: Allow</b>.",
     "Then tap Try again."];

// ---------------------------------------------------------------- Config
let config;
try {
  const res = await fetch(new URL("site.json", SITE_BASE), { cache: "no-cache" });
  if (!res.ok) throw new Error(res.status);
  config = await res.json();
} catch (e) {
  showError("Oops", "This page is missing its settings file (site.json).");
  throw e;
}

// Branding: each site can have its own look (see "brand" in site.json).
// Without it, the site uses the Sergeant Chirp Dispatch look.
const brand = {
  name: "Sergeant Chirp Dispatch",
  character: "Chirp",
  logo: "../app/brand/logo.png",
  ...(config.brand || {}),
};
const siteUrl = (f) => new URL(f, SITE_BASE).href;
// Keep the start screen invisible until its look has loaded, so it doesn't flash the wrong colours.
const reveal = () => ui.start.classList.remove("pending");
if (brand.css) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = siteUrl(brand.css);
  link.onload = link.onerror = reveal;
  setTimeout(reveal, 4000);
  document.head.appendChild(link);
} else {
  reveal();
}
if (brand.className) document.body.classList.add(brand.className);
$("#brandLogo").src = siteUrl(brand.logo);
$("#brandLogo").alt = brand.name;
if (brand.hero) { $("#brandHero").src = siteUrl(brand.hero); $("#brandHero").alt = brand.character; show($("#brandHero")); }
if (brand.themeColor) document.querySelector('meta[name="theme-color"]')?.setAttribute("content", brand.themeColor);
if (brand.icon) document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((l) => { l.href = siteUrl(brand.icon); });

const text = {
  title: config.title ?? "Sergeant Chirp Dispatch",
  subtitle: config.subtitle ?? "",
  intro: config.intro ?? "Sergeant Chirp has a dispatch for you!",
  hint: config.hint ?? "Point your camera at the sign",
  button: config.startButton ?? "Tap to start",
  note: config.note ?? "Turn your sound on. This uses your camera to find the sign – nothing is recorded or saved.",
  loadingClip: `Loading ${brand.character}…`,
};
document.querySelectorAll("[data-text]").forEach((el) => { el.textContent = text[el.dataset.text]; });
document.title = `${text.title} – ${brand.name}`;
if (config.hintImage) {
  ui.hintImg.src = new URL(config.hintImage, SITE_BASE).href;
  show(ui.hintImg);
}

// Start downloading the heavy AR libraries and the image-target file
// while the visitor reads the start screen.
const libs = Promise.all([
  import("../vendor/three/three.module.min.js"),
  import("../vendor/mindar/mindar-image-three.prod.js"),
]);

async function fetchWithRetry(url, tries = 3) {
  let lastErr;
  for (let i = 0; i < tries; i++) {
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
      return await res.blob();
    } catch (e) {
      lastErr = e;
      await new Promise((r) => setTimeout(r, 800 * (i + 1)));
    }
  }
  throw lastErr;
}
const targetsUrl = fetchWithRetry(new URL(config.targets || "targets.mind", SITE_BASE).href)
  .then((blob) => URL.createObjectURL(blob));
targetsUrl.catch(() => {}); // handled when the visitor taps start

function withTimeout(promise, ms, message) {
  return Promise.race([
    promise,
    new Promise((_, rej) => setTimeout(() => rej(new Error(message)), ms)),
  ]);
}

// ---------------------------------------------------------------- Players (one per interaction)
function pickSource(sources) {
  const probe = document.createElement("video");
  for (const s of sources) {
    if (!s.type || probe.canPlayType(s.type)) return s.src;
  }
  return sources[sources.length - 1].src;
}

const players = (config.interactions || []).map((inter, i) => {
  const v = inter.video || {};
  const video = document.createElement("video");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");
  video.preload = "auto";
  video.crossOrigin = "anonymous";
  video.loop = !!inter.loop;
  const src = v.sources ? pickSource(v.sources) : v.src;
  video.src = new URL(src, SITE_BASE).href;

  const p = {
    index: i, inter, video, mode: v.mode || "packed",
    visible: false, ended: false, mesh: null, material: null,
  };
  video.addEventListener("ended", () => {
    p.ended = true;
    refreshControls();
  });
  video.addEventListener("waiting", refreshControls);
  video.addEventListener("playing", refreshControls);
  video.addEventListener("canplay", refreshControls);
  return p;
});

if (!players.length) showError("Oops", "No clips are listed in site.json yet.");

function anyVisible() { return players.some((p) => p.visible); }

function refreshControls() {
  const p = players.find((x) => x.visible);
  show(ui.hint, started && !p);
  show(ui.replayBtn, !!p && p.ended && !p.inter.loop);
  show(ui.buffering, !!p && !p.ended && !p.video.paused && p.video.readyState < 3);
  show(ui.soundBtn, !!p && p.video.muted);
}

async function playClip(p) {
  if (p.ended && !p.inter.loop) { refreshControls(); return; }
  try {
    await p.video.play();
  } catch (err) {
    if (err.name === "NotAllowedError") {
      // Browser blocked sound: play silently and offer a "Tap for sound" button.
      p.video.muted = true;
      try { await p.video.play(); } catch (_) { /* ignore */ }
    }
  }
  refreshControls();
}

ui.replayBtn.addEventListener("click", () => {
  const p = players.find((x) => x.visible);
  if (!p) return;
  p.ended = false;
  p.video.currentTime = 0;
  playClip(p);
});
ui.soundBtn.addEventListener("click", () => {
  players.forEach((p) => { p.video.muted = false; });
  const p = players.find((x) => x.visible);
  if (p) p.video.play().catch(() => {});
  refreshControls();
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden) players.forEach((p) => p.video.pause());
  else players.filter((p) => p.visible).forEach(playClip);
});

// ---------------------------------------------------------------- Start
ui.startBtn.textContent = text.button;
ui.startBtn.disabled = false;

ui.startBtn.addEventListener("click", async () => {
  ui.startBtn.disabled = true;

  // Unlock video + sound while we still have the visitor's tap (required by iPhone).
  for (const p of players) {
    p.video.muted = false;
    const pr = p.video.play();
    p.video.pause();
    if (pr) pr.catch(() => {});
  }

  show(ui.start, false);
  show(ui.loading);
  ui.loadingText.textContent = "Starting camera…";

  try {
    if (FAKECAM) {
      const { installFakeCamera } = await import("./fake-camera.js");
      installFakeCamera(new URL(config.hintImage || "target-0.jpg", SITE_BASE).href, params.get("fakecam") === "tilt");
    }
    await startAR();
  } catch (err) {
    console.error(err);
    if (err && err.kind === "network") {
      showError("Weak signal",
        `We couldn't download everything ${brand.character} needs. Check your signal or Wi-Fi and try again.`, []);
    } else if (!window.isSecureContext) {
      showError("Needs a secure link", "The camera only works on an https:// address.", []);
    } else if (!navigator.mediaDevices?.getUserMedia) {
      showError("Browser not supported", "This browser can't use the camera for AR.", cameraTips);
    } else {
      showError("Camera needed",
        "We couldn't open your camera. Please allow camera access and try again.", cameraTips);
    }
  }
});

async function startAR() {
  let THREE, MindARThree, imageTargetSrc;
  try {
    [[THREE, { MindARThree }], imageTargetSrc] = await withTimeout(
      Promise.all([libs, targetsUrl]), 60000, "download timeout");
  } catch (e) {
    e.kind = "network";
    throw e;
  }

  const mindar = new MindARThree({
    container: $("#ar"),
    imageTargetSrc,
    maxTrack: 1,
    uiLoading: "no", uiScanning: "no", uiError: "no",
    ...(config.tracking || {}),
  });
  const { renderer, scene, camera } = mindar;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  for (const p of players) {
    const pl = p.inter.placement || {};
    const anchor = mindar.addAnchor(p.inter.target ?? p.index);
    const material = createVideoMaterial(THREE, p.video, p.inter.video || {});
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    mesh.visible = false;
    anchor.group.add(mesh);
    p.mesh = mesh;
    p.material = material;

    // Size the plane once we know the clip's shape.
    const fit = () => {
      const vw = p.video.videoWidth, vh = p.video.videoHeight;
      if (!vw || !vh) return;
      const layout = (p.inter.video || {}).layout || "side-by-side";
      let aspect = vw / vh;
      if (p.mode === "packed") aspect = layout === "stacked" ? vw / (vh / 2) : (vw / 2) / vh;
      const h = pl.height ?? 1;
      const w = h * aspect;
      mesh.scale.set(w, h, 1);
      // x/y are measured in "sign widths" from the centre of the sign.
      // align "center": the clip's centre sits at x/y. align "bottom": the clip's feet sit at y.
      if (pl.standing) {
        // Stand the clip upright on the sign, like a cardboard cut-out:
        // its feet touch the sign at x/y, its face points toward the sign's bottom edge,
        // and it rises straight up out of the sign's surface.
        mesh.rotation.set(Math.PI / 2, 0, 0);
        mesh.position.set(pl.x ?? 0, pl.y ?? 0, h / 2 + (pl.lift ?? 0));
        mesh.material.side = THREE.DoubleSide;
        mesh.material.needsUpdate = true;
      } else {
        const yOffset = (pl.align === "bottom") ? h / 2 : 0;
        mesh.position.set(pl.x ?? 0, (pl.y ?? 0) + yOffset, pl.z ?? 0.01);
      }
      mesh.visible = true;
    };
    if (p.video.readyState >= 1) fit(); else p.video.addEventListener("loadedmetadata", fit, { once: true });

    anchor.onTargetFound = () => {
      p.visible = true;
      playClip(p);
    };
    anchor.onTargetLost = () => {
      p.visible = false;
      p.video.pause();
      refreshControls();
    };
  }

  ui.loadingText.textContent = "Getting ready…";
  // MindAR can hang silently on some failures, so give up after a while.
  await withTimeout(mindar.start(), 45000, "start timeout");

  started = true;
  show(ui.loading, false);
  refreshControls();

  // Render loop
  let frames = 0, last = performance.now(), fps = 0;
  renderer.setAnimationLoop(() => {
    renderer.render(scene, camera);
    if (DEBUG) {
      frames++;
      const now = performance.now();
      if (now - last > 1000) { fps = frames; frames = 0; last = now; }
      ui.debug.textContent =
        `fps ${fps}\n` +
        players.map((p) => `#${p.index} ${p.visible ? "FOUND" : "lost "} ` +
          `${p.video.paused ? "paused" : "playing"} t=${p.video.currentTime.toFixed(1)} ` +
          `rs=${p.video.readyState}${p.video.muted ? " muted" : ""}`).join("\n");
    }
  });

  // Expose for testing in the browser console.
  window.__chirp = { mindar, players };
}
