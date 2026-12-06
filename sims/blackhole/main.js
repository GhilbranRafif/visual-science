import * as THREE from 'three';
import {runSim} from '../kit/runtime.js';
import {createStage} from '../kit/stage3d.js';
import {clamp01, easeInOutCubic, lerp, smooth} from '../kit/util.js';
import TL from './timeline.json';

// "Black hole": a Schwarzschild black hole ray-traced in one fragment shader.
// Light rays are bent step by step (photon orbit equation), so the far side of
// the accretion disk shows up wrapped over and under the shadow, with a photon
// ring at the edge and the approaching side Doppler-brightened.
// Units: Schwarzschild radius rs = 1. Disk from the ISCO (3 rs) to 13 rs.
//
// Narration, word and phrase timing come from timeline.json, which
// scripts/elevenlabs_tts.py writes from the ElevenLabs alignment. Every beat
// below is a narration line start; nothing is timed by hand.

const B = TL.beats;
const P = {
  bg: '#030306',
  fg: '#f4efe6',
  dim: 'rgba(244,239,230,0.38)',
  hot: '#ffd9a0',
  cool: '#9fc3ff',
  panel: 'rgba(6,6,10,0.62)',
};

const DEFAULTS = {
  duration: TL.duration,
  fps: 60,
  theme: 'dark',
  hud: {enabled: false, title: 'blackhole', subtitle: ''},
  director: {enabled: false},
  watermark: '',
  title: `${TL.title} · EXPLAINED`,
};

const VERT = /* glsl */ `
varying vec2 vNdc;
void main(){ vNdc = position.xy; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

const FRAG = /* glsl */ `
precision highp float;
varying vec2 vNdc;
uniform mat4 uProjInv; uniform mat4 uCamWorld; uniform vec3 uCam;
uniform float uT; uniform float uDisk; uniform float uSpin; uniform float uRing; uniform float uStars;
uniform float uSlow;

const float RIN = 3.0;
const float ROUT = 13.0;

float h3(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h2(i), h2(i + vec2(1, 0)), f.x), mix(h2(i + vec2(0, 1)), h2(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a * vnoise(p); p = p * 2.07 + 5.3; a *= 0.5; } return s; }

// blackbody-ish ramp, x = 0 cool outer edge .. 1 hottest inner edge
vec3 heat(float x){
  vec3 c = mix(vec3(0.55, 0.10, 0.03), vec3(1.0, 0.45, 0.12), smoothstep(0.0, 0.45, x));
  c = mix(c, vec3(1.0, 0.82, 0.55), smoothstep(0.4, 0.8, x));
  return mix(c, vec3(0.92, 0.95, 1.0), smoothstep(0.8, 1.0, x));
}

vec3 stars(vec3 d){
  vec3 c = vec3(0.0);
  for (int k = 0; k < 2; k++) {
    float sc = k == 0 ? 90.0 : 220.0;
    vec3 id = floor(d * sc);
    float h = h3(id + float(k) * 17.0);
    if (h > 0.985) {
      vec3 cc = normalize(id + 0.5 + (vec3(h3(id + 1.7), h3(id + 2.3), h3(id + 4.1)) - 0.5) * 0.7);
      float b = smoothstep(0.0016, 0.0, length(d - cc)) * (h - 0.985) * 48.0;
      c += b * mix(vec3(1.0, 0.85, 0.7), vec3(0.75, 0.85, 1.0), h3(id + 3.1)) * (k == 0 ? 1.0 : 0.5);
    }
  }
  float neb = fbm(vec2(atan(d.z, d.x) * 2.0, d.y * 3.0) + 11.0);
  c += vec3(0.03, 0.025, 0.055) * smoothstep(0.35, 1.0, neb);
  return c * uStars;
}

void main(){
  vec4 v = uProjInv * vec4(vNdc, 1.0, 1.0);
  vec3 dir = normalize((uCamWorld * vec4(v.xyz / v.w, 0.0)).xyz);
  vec3 p = uCam, vel = dir;
  vec3 hv = cross(p, vel); float h2v = dot(hv, hv);
  vec3 col = vec3(0.0); float trans = 1.0;
  bool fell = false;
  float minR = 1e9;
  for (int i = 0; i < 150; i++) {
    float r = length(p);
    minR = min(minR, r);
    if (r < 1.0) { fell = true; break; }
    if (r > 60.0 && dot(p, vel) > 0.0) break;
    float dt = clamp(0.09 * r * (r < 4.0 ? 0.6 : 1.0), 0.03, 2.5);
    vec3 acc = -1.5 * h2v * p / pow(r, 5.0);
    vec3 np = p + vel * dt + 0.5 * acc * dt * dt;
    vec3 nacc = -1.5 * h2v * np / pow(max(length(np), 0.5), 5.0);
    vel += 0.5 * (acc + nacc) * dt;
    if (p.y * np.y < 0.0) {
      vec3 q = mix(p, np, p.y / (p.y - np.y));
      float rq = length(q.xz);
      if (rq > RIN * 0.92 && rq < ROUT) {
        float x = clamp01i(rq);
        // Keplerian speed (c = 1, GM = 0.5) and Doppler beaming toward the camera
        float spd = sqrt(0.5 / max(rq - 1.0, 0.2));
        vec3 tang = normalize(vec3(-q.z, 0.0, q.x));
        float gam = inversesqrt(max(1.0 - spd * spd, 0.05));
        float dop = 1.0 / (gam * (1.0 - spd * dot(tang, -normalize(vel))));
        float grav = sqrt(max(1.0 - 1.0 / rq, 0.0));
        float g = clamp(dop * grav, 0.45, 1.55);
        float ang = atan(q.z, q.x) - uSpin * spd / rq * 6.0;
        float lr = log(rq);
        vec2 cs = vec2(cos(ang), sin(ang));
        float tex = fbm(vec2(lr * 9.0, 0.0) + cs * 1.8) * 0.7 + 0.45 * fbm(vec2(lr * 28.0, 3.0) + cs * 4.5);
        float edge = smoothstep(RIN * 0.92, RIN * 1.25, rq) * (1.0 - smoothstep(ROUT * 0.62, ROUT, rq));
        float temp = pow(RIN / rq, 0.75);
        vec3 e = heat(clamp(temp * g * 0.9, 0.0, 1.0)) * pow(g, 2.4) * (0.16 + 0.62 * temp) * (0.45 + 0.9 * tex) * edge;
        float a = clamp(edge * (0.55 + 0.45 * tex), 0.0, 0.92);
        col += trans * e * a * uDisk;
        trans *= 1.0 - a;
        if (trans < 0.03) break;
      }
    }
    p = np;
  }
  if (!fell) col += trans * stars(normalize(vel));
  // photon ring: rays that skimmed the photon sphere (1.5 rs)
  col += vec3(1.0, 0.86, 0.66) * exp(-pow((minR - 1.5) / 0.035, 2.0)) * 0.38 * uRing * trans * trans * (fell ? 0.0 : 1.0);
  gl_FragColor = vec4(col, 1.0);
}`.replace('clamp01i(rq)', 'clamp((ROUT - rq) / (ROUT - RIN), 0.0, 1.0)');

runSim(DEFAULTS, async ({cfg, canvas, capture}) => {
  const st = createStage(canvas, {viewport: () => ({top: 0, bottom: 0})}, {
    bg: P.bg,
    fov: 40,
    capture,
    exposure: 0.95,
    bloom: {strength: 0.4, radius: 0.45, threshold: 0.78},
  });
  const {scene, camera} = st;
  const U = {
    uProjInv: {value: new THREE.Matrix4()},
    uCamWorld: {value: new THREE.Matrix4()},
    uCam: {value: new THREE.Vector3()},
    uT: {value: 0},
    uDisk: {value: 1},
    uSpin: {value: 0},
    uRing: {value: 1},
    uStars: {value: 1},
    uSlow: {value: 0},
  };
  const quad = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({vertexShader: VERT, fragmentShader: FRAG, uniforms: U, depthTest: false, depthWrite: false}),
  );
  quad.frustumCulled = false;
  scene.add(quad);

  // ---- overlay (1080 px wide layout, scaled to the window)
  const ov = document.createElement('div');
  ov.className = 'bh-ov';
  ov.innerHTML = `<div class="bh-title">${cfg.title}</div>
    <div class="bh-cap"><span></span></div>
    <div class="bh-bar"><i></i></div><div class="bh-time"></div>
    <canvas class="bh-lines"></canvas>`;
  document.getElementById('app').appendChild(ov);
  const capEl = ov.querySelector('.bh-cap'), capSpan = ov.querySelector('.bh-cap span');
  const barFill = ov.querySelector('.bh-bar i'), timeEl = ov.querySelector('.bh-time');
  const lineCv = ov.querySelector('.bh-lines'), lctx = lineCv.getContext('2d');

  // caption chunks with per-word spans, highlighted as the voice reaches them
  const CHUNKS = TL.phrases.flatMap((p) => p.chunks);
  CHUNKS.forEach((c, i) => {
    const next = CHUNKS[i + 1];
    c.show = c.start - 0.12;
    c.hide = next ? Math.min(next.start - 0.12, c.end + 1.4) : c.end + 1.6;
  });
  let shown = -1, wordEls = [];

  // labels: anchor is a world point (projected straight; fine away from the shadow)
  // or a screen offset from the hole's centre, in units of the shadow's radius
  const LABELS = [
    {text: 'EVENT HORIZON', sub: 'r = 1 rₛ · no way out', at: [0, 0], side: -1, t0: B.edge + 0.5, t1: B.disk - 0.2, c: P.fg},
    {text: 'ACCRETION DISK', sub: 'gas at millions of °C', at: [-0.95, -1.05], side: -1, t0: B.disk + 0.5, t1: B.lens - 0.2, c: P.hot},
    {text: 'APPROACHING SIDE', sub: 'Doppler-brightened', world: [5.2, 0, 1.2], side: 1, t0: B.disk + 2.6, t1: B.lens - 0.2, c: P.hot},
    {text: 'FAR SIDE OF THE DISK', sub: 'its light bent over the top', at: [0.45, 1.68], side: 1, t0: B.lens + 1.7, t1: B.horizon - 0.2, c: P.hot},
    {text: 'PHOTON RING', sub: 'light orbiting at 1.5 rₛ', at: [0.76, 0.6], side: 1, t0: B.horizon + 0.6, t1: B.time - 0.2, c: P.hot},
    {text: 'SHADOW', sub: '2.6× the horizon’s size', at: [-0.35, 0.25], side: -1, t0: B.horizon + 1.2, t1: B.time - 0.2, c: P.fg},
    {text: 'TIME DILATION', sub: 'at 1.2 rₛ a clock runs at 0.41×', at: [0.95, -0.15], side: 1, t0: B.time + 0.4, t1: B.close - 0.1, c: P.cool},
  ].map((L) => {
    const el = document.createElement('div');
    el.className = `bh-lab ${L.side < 0 ? 'l' : 'r'}`;
    el.innerHTML = `<b><i style="background:${L.c}"></i>${L.text}</b><span>${L.sub}</span>`;
    ov.appendChild(el);
    return {...L, el};
  });

  let s = 1, OW = 1080, OH = 1350;
  const layoutOv = () => {
    const iw = innerWidth, ih = innerHeight;
    s = iw / ih <= 1080 / 1350 ? iw / 1080 : ih / 1350;
    OW = iw / s;
    OH = ih / s;
    Object.assign(ov.style, {width: `${OW}px`, height: `${OH}px`, transform: `scale(${s})`});
    const dpr = devicePixelRatio || 1;
    lineCv.width = Math.round(iw * dpr);
    lineCv.height = Math.round(ih * dpr);
    Object.assign(lineCv.style, {width: `${OW}px`, height: `${OH}px`});
  };
  layoutOv();
  st.resize();

  // ---- camera: [distance, elevation°, azimuth°] per narration beat; opening = closing shot (loops)
  const WIDE = [46, 11, -18];
  const K = [
    [0, WIDE],
    [B.edge, [40, 9, -10]],
    [B.disk + 0.6, [30, 24, 4]],
    [B.lens - 0.4, [27, 14, 14]],
    [B.lens + 1.6, [24, 2.2, 20]],
    [B.horizon + 0.6, [17, 4, 24]],
    [B.time, [15, 9, 28]],
    [B.close - 0.2, [13.5, 8, 31]],
    [B.close + 2.6, [40, 10, -12]],
    [TL.duration, WIDE],
  ];
  const camAt = (t) => {
    let i = 0;
    while (i < K.length - 2 && t > K[i + 1][0]) i++;
    const [t0, a] = K[i], [t1, b] = K[i + 1];
    const k = easeInOutCubic((t - t0) / (t1 - t0));
    return a.map((v, j) => lerp(v, b[j], k));
  };
  const spinAt = (t) => {
    // disk rotation phase: steady, a touch faster once the narration says so, slower at "time runs slow"
    let a = 0;
    for (let x = 0; x < t; x += 1 / 60) a += (1 + 0.8 * smooth((x - B.disk) / 2) - 0.75 * smooth((x - B.time) / 1.2) * (1 - smooth((x - B.close - 0.8) / 1.5))) / 60;
    return a;
  };
  const DEG = Math.PI / 180;
  const centre = new THREE.Vector3();

  return {
    resize() {
      st.resize();
      layoutOv();
    },
    render(t) {
      const [d, el, az] = camAt(t);
      camera.position.set(d * Math.cos(el * DEG) * Math.sin(az * DEG), d * Math.sin(el * DEG), d * Math.cos(el * DEG) * Math.cos(az * DEG));
      camera.up.set(Math.sin(-0.12 + 0.12 * smooth((t - B.lens) / 2)), 1, 0).normalize();
      camera.lookAt(centre);
      camera.updateMatrixWorld();
      U.uProjInv.value.copy(camera.projectionMatrixInverse);
      U.uCamWorld.value.copy(camera.matrixWorld);
      U.uCam.value.copy(camera.position);
      U.uT.value = t;
      U.uSpin.value = spinAt(t);
      const hero = Math.exp(-Math.pow((t - B.lens - 1.4) / 1.1, 2));
      U.uDisk.value = 0.9 + 0.15 * smooth((t - B.disk) / 1.5) * (1 - smooth((t - B.close) / 2)) + 0.18 * hero;
      U.uRing.value = 0.7 + 0.9 * smooth((t - B.horizon - 0.3) / 0.8) * (1 - smooth((t - B.close) / 1.5));
      st.bloomPass.strength = 0.4 + 0.2 * hero;
      st.render();

      // captions
      let ci = -1;
      CHUNKS.forEach((c, i) => (t >= c.show && t < c.hide ? (ci = i) : 0));
      if (ci !== shown) {
        shown = ci;
        capSpan.innerHTML = '';
        wordEls = ci < 0 ? [] : CHUNKS[ci].words.map((w) => {
          const e = document.createElement('i');
          e.textContent = w.text + ' ';
          capSpan.appendChild(e);
          return e;
        });
      }
      if (ci >= 0) {
        const c = CHUNKS[ci];
        capEl.style.opacity = (smooth((t - c.show) / 0.14) * (1 - smooth((t - c.hide + 0.14) / 0.14))).toFixed(3);
        c.words.forEach((w, k) => wordEls[k].classList.toggle('on', t >= w.start - 0.03));
      } else capEl.style.opacity = '0';
      barFill.style.width = `${((t / cfg.duration) * 100).toFixed(2)}%`;
      timeEl.textContent = `${t.toFixed(1)} / ${cfg.duration.toFixed(1)} s`;

      // labels + leader lines
      const dpr = lineCv.width / (OW * s);
      lctx.setTransform(s * dpr, 0, 0, s * dpr, 0, 0);
      lctx.clearRect(0, 0, OW, OH);
      const c0 = st.project([0, 0, 0]);
      // apparent shadow radius ≈ 2.6 rs seen from distance d
      const shadowPx = Math.tan(Math.asin(Math.min(0.99, 2.598 / d))) / Math.tan((camera.fov * DEG) / 2) * (st.size.h / 2);
      for (const L of LABELS) {
        const a = smooth((t - L.t0) / 0.3) * (1 - smooth((t - L.t1) / 0.3));
        if (a <= 0.001) {
          L.el.style.opacity = '0';
          continue;
        }
        const p = L.world ? st.project(L.world) : {x: c0.x + L.at[0] * shadowPx, y: c0.y - L.at[1] * shadowPx};
        const ax = p.x / s, ay = p.y / s;
        L.el.style.opacity = a.toFixed(3);
        const ly = Math.min(OH - 330, Math.max(170, ay + (L.side < 0 ? -1 : 1) * 0));
        L.el.style.top = `${ly - 27}px`;
        const w = L.el.offsetWidth;
        const ex = L.side < 0 ? 40 + w + 12 : OW - 40 - w - 12;
        lctx.globalAlpha = a;
        lctx.strokeStyle = 'rgba(244,239,230,0.85)';
        lctx.lineWidth = 1.6;
        lctx.beginPath();
        lctx.moveTo(ex, ly);
        lctx.lineTo(lerp(ex, ax, 0.4), ly);
        lctx.lineTo(ax, ay);
        lctx.stroke();
        lctx.fillStyle = P.fg;
        lctx.beginPath();
        lctx.arc(ax, ay, 4.5, 0, Math.PI * 2);
        lctx.fill();
        lctx.globalAlpha = 1;
      }
      return {};
    },
  };
});
