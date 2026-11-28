/*
 * Desktop testing only (?fakecam=1).
 * Replaces the real camera with a canvas showing the sign drifting around,
 * disappearing for 4 seconds out of every 12 so pause/resume can be checked.
 * ?fakecam=tilt shows the sign at an angle, as if lying on a table.
 */
export function installFakeCamera(imageUrl, tilt = false) {
  const TILT = tilt;
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 720;
  const ctx = canvas.getContext("2d");
  const img = new Image();
  img.src = imageUrl;
  const t0 = performance.now();

  function draw() {
    const t = (performance.now() - t0) / 1000;
    ctx.fillStyle = "#77736a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    const visible = (t % 12) < 8;
    if (visible && img.complete && img.naturalWidth) {
      const s = 460;
      const h = s * img.naturalHeight / img.naturalWidth;
      ctx.save();
      ctx.translate(640 + Math.sin(t * 0.7) * 50, 360 + Math.cos(t * 0.5) * 15);
      ctx.rotate(Math.sin(t * 0.4) * 0.08);
      if (TILT) {
        // Look at the sign as if it lies on a table: far edge narrower, height squashed.
        const N = 120, hh = h * 0.6, wTop = s * 0.72;
        for (let i = 0; i < N; i++) {
          const v = i / N, w = wTop + (s - wTop) * v;
          ctx.drawImage(img, 0, v * img.naturalHeight, img.naturalWidth, img.naturalHeight / N + 1,
            -w / 2, -hh / 2 + v * hh, w, hh / N + 1);
        }
      } else {
        ctx.drawImage(img, -s / 2, -h / 2, s, h);
      }
      ctx.restore();
    }
  }
  setInterval(draw, 1000 / 30);
  draw();

  const stream = canvas.captureStream(30);
  if (!navigator.mediaDevices) navigator.mediaDevices = {};
  navigator.mediaDevices.getUserMedia = async () => stream;
  window.__fakeCam = { canvas };
}
