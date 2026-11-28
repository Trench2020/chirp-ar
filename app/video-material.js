/*
 * Turns a <video> into a see-through material for the AR scene.
 *
 * modes (set in site.json → interactions[].video.mode):
 *   "packed"  (default, recommended) – one H.264 MP4 holding the colour picture
 *             and its transparency mask side by side (or stacked). Works the same
 *             on iPhone and Android. Made by tools/make-packed-video.bat.
 *             The colour half is pre-multiplied (black where transparent).
 *   "alpha"   – a video file that carries its own transparency
 *             (WebM VP9 for Android/Chrome, HEVC .mov for iPhone).
 *   "chroma"  – last-resort green/blue-screen removal on the phone.
 */

const VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAG_PACKED = /* glsl */ `
  uniform sampler2D map;
  uniform float stacked;   // 0 = side-by-side (colour left, mask right); 1 = stacked (colour top, mask bottom)
  uniform vec2 texel;      // 1 / video size, used to avoid bleeding across the seam
  varying vec2 vUv;
  void main() {
    vec2 cUv, aUv;
    if (stacked < 0.5) {
      float x = clamp(vUv.x * 0.5, texel.x, 0.5 - texel.x);
      cUv = vec2(x, vUv.y);
      aUv = vec2(x + 0.5, vUv.y);
    } else {
      float y = clamp(vUv.y * 0.5, texel.y, 0.5 - texel.y);
      cUv = vec2(vUv.x, y + 0.5);
      aUv = vec2(vUv.x, y);
    }
    vec3 col = texture2D(map, cUv).rgb;
    float a = texture2D(map, aUv).r;
    a = clamp((a - 0.06) / 0.88, 0.0, 1.0);   // removes compression noise near pure black/white
    col = min(col, vec3(a));                  // keep pre-multiplied colour valid
    gl_FragColor = vec4(col, a);
  }
`;

const FRAG_ALPHA = /* glsl */ `
  uniform sampler2D map;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(map, vUv);
    gl_FragColor = vec4(c.rgb * c.a, c.a);
  }
`;

const FRAG_CHROMA = /* glsl */ `
  uniform sampler2D map;
  uniform vec3 keyColor;
  uniform float similarity;
  uniform float smoothness;
  uniform float spill;
  varying vec2 vUv;
  vec2 toUV(vec3 rgb) {
    return vec2(
      rgb.r * -0.169 + rgb.g * -0.331 + rgb.b * 0.5 + 0.5,
      rgb.r * 0.5 + rgb.g * -0.419 + rgb.b * -0.081 + 0.5);
  }
  void main() {
    vec3 col = texture2D(map, vUv).rgb;
    float d = distance(toUV(col), toUV(keyColor));
    float a = smoothstep(similarity, similarity + smoothness, d);
    // reduce coloured fringe
    float s = pow(clamp(d / spill, 0.0, 1.0), 1.5);
    float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
    col = mix(vec3(lum), col, s);
    gl_FragColor = vec4(col * a, a);
  }
`;

function hexToVec3(THREE, hex) {
  const c = new THREE.Color(hex);
  return new THREE.Vector3(c.r, c.g, c.b);
}

export function createVideoMaterial(THREE, video, opts = {}) {
  const tex = new THREE.VideoTexture(video);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;

  const mode = opts.mode || "packed";
  let fragmentShader;
  const uniforms = { map: { value: tex } };

  if (mode === "packed") {
    fragmentShader = FRAG_PACKED;
    uniforms.stacked = { value: opts.layout === "stacked" ? 1 : 0 };
    uniforms.texel = { value: new THREE.Vector2(1 / 1000, 1 / 1000) };
    const setTexel = () => {
      if (video.videoWidth) uniforms.texel.value.set(1 / video.videoWidth, 1 / video.videoHeight);
    };
    video.addEventListener("loadedmetadata", setTexel);
    setTexel();
  } else if (mode === "chroma") {
    fragmentShader = FRAG_CHROMA;
    uniforms.keyColor = { value: hexToVec3(THREE, opts.keyColor || "#00ff00") };
    uniforms.similarity = { value: opts.similarity ?? 0.12 };
    uniforms.smoothness = { value: opts.smoothness ?? 0.08 };
    uniforms.spill = { value: opts.spill ?? 0.25 };
  } else {
    fragmentShader = FRAG_ALPHA;
  }

  return new THREE.ShaderMaterial({
    uniforms,
    vertexShader: VERT,
    fragmentShader,
    transparent: true,
    premultipliedAlpha: true,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
}
