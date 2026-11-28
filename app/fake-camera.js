/*
 * Desktop testing only (?fakecam=1).
 * Replaces the real camera with a canvas showing the sign drifting around,
 * disappearing for 4 seconds out of every 12 so pause/resume can be checked.
 */
export function installFakeCamera(imageUrl) {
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
      ctx.drawImage(img, -s / 2, -h / 2, s, h);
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
