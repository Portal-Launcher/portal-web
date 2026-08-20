/* Portal Launcher: persistent WebGL world.
   One scene for the whole page: floating obsidian debris (overworld),
   a hexagonal portal running a swirl shader, and a particle field that
   gets pulled into the portal during the descent, then drifts as embers
   on the other side. */

import * as THREE from "three";

const INK = 0x08060d;

const PORTAL_VERT = /* glsl */ `
  uniform float uRadius;
  varying vec2 vP;
  void main() {
    vP = position.xy / uRadius;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const PORTAL_FRAG = /* glsl */ `
  precision highp float;
  uniform float uTime;
  uniform float uIntensity;
  uniform float uAlpha;
  varying vec2 vP;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
               mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.03 + vec2(11.7, 5.3);
      a *= 0.5;
    }
    return v;
  }

  uniform vec2 uMouse;

  void main() {
    /* no positional lean: shifting the pattern uncovers a dark crescent at
       the borders. The cursor instead drives a soft luminance tilt below. */
    vec2 p = vP;
    float r = length(p);
    float ang = atan(p.y, p.x);
    float t = uTime;

    float swirl = ang + (2.0 + 2.3 * uIntensity) * pow(1.0 - clamp(r, 0.0, 1.0), 1.35)
                + t * (0.20 + 0.34 * uIntensity);
    vec2 q = vec2(cos(swirl), sin(swirl)) * r;

    /* domain warp makes the arms silky instead of streaky */
    vec2 w = vec2(fbm(q * 1.7 + t * 0.05), fbm(q * 1.7 - t * 0.04));
    float n = fbm(q * (2.6 + 1.4 * uIntensity) + w * 0.9 + t * 0.10);
    float n2 = fbm(q * 6.0 - w * 1.4 - t * 0.07);

    /* dim counter-rotating underlayer: two depths of cloud */
    float swirl2 = ang - t * (0.11 + 0.20 * uIntensity)
                 + 1.4 * pow(1.0 - clamp(r, 0.0, 1.0), 1.6);
    vec2 q2 = vec2(cos(swirl2), sin(swirl2)) * r;
    float under = fbm(q2 * 1.9 - t * 0.04);

    float bands = n + 0.42 * n2 + 0.30 * under - r * 0.34;

    /* stepped palette: obsidian, deep violet, brand violet, pale core lights */
    vec3 col = vec3(0.030, 0.018, 0.062);
    col = mix(col, vec3(0.165, 0.075, 0.360), smoothstep(0.14, 0.40, bands));
    col = mix(col, vec3(0.486, 0.227, 0.925), smoothstep(0.40, 0.64, bands));
    col = mix(col, vec3(0.706, 0.424, 1.000), smoothstep(0.64, 0.82, bands));
    col = mix(col, vec3(0.945, 0.880, 1.000), smoothstep(0.86, 0.97, bands));

    /* tunnel streaks flowing inward: reads as depth, not a flat disc */
    float streak = fbm(vec2(ang * 3.0, pow(r, 0.45) * 7.0 - t * (0.6 + 0.8 * uIntensity)));
    col *= 0.78 + 0.44 * streak;

    /* faint accretion ring that slowly breathes */
    float ring = exp(-pow((r - (0.44 + 0.05 * sin(t * 0.5))) * 9.0, 2.0));
    col += ring * vec3(0.55, 0.36, 0.95) * (0.16 + 0.30 * uIntensity);

    /* hot magenta filaments */
    float fil = smoothstep(0.96, 1.0, n2) * (0.30 + 0.70 * uIntensity);
    col = mix(col, vec3(1.0, 0.31, 0.85), fil);

    /* twinkling pixel sparks, like the specks in the logo */
    float sp = step(0.998, hash(floor(q * 90.0) + floor(t * 7.0))) * smoothstep(0.15, 0.5, r);
    col += sp * vec3(0.9, 0.8, 1.0) * (0.35 + 0.65 * uIntensity);

    /* breathing dark eye */
    float core = smoothstep(0.30 + 0.10 * uIntensity, 0.02, r);
    core *= 0.88 + 0.08 * sin(t * 1.7);
    col = mix(col, vec3(0.012, 0.006, 0.028), core);

    /* inner rim glow along the hexagon frame */
    float rim = smoothstep(0.80, 0.97, r) * smoothstep(1.03, 0.97, r);
    col += rim * vec3(0.42, 0.22, 0.80) * (0.5 + 0.8 * uIntensity);

    /* interactive: the side of the vortex facing the cursor breathes brighter */
    float tilt = clamp(dot(p, uMouse), -1.0, 1.0);
    col *= 1.0 + 0.09 * tilt;

    float edge = smoothstep(1.02, 0.90, r);
    gl_FragColor = vec4(col, edge * uAlpha);
  }
`;

function makeSprite() {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.7)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGlowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, "rgba(214, 160, 255, 0.9)");
  grad.addColorStop(0.28, "rgba(150, 90, 255, 0.42)");
  grad.addColorStop(0.6, "rgba(96, 48, 200, 0.14)");
  grad.addColorStop(1, "rgba(96, 48, 200, 0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createScene(canvas, tier) {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: "high-performance"
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.75 : 1.25));
  renderer.setClearColor(INK, 1);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(INK, 0.048);

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
  camera.position.set(0, 0, 9);

  /* ----- lights ----- */
  scene.add(new THREE.AmbientLight(0x2a2140, 1.4));
  const key = new THREE.DirectionalLight(0xb46cff, 2.2);
  key.position.set(5, 7, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0xff4fd8, 30, 40, 1.8);
  rim.position.set(0, 0, -9);
  scene.add(rim);

  /* ----- portal ----- */
  const R = 2.3;
  const shape = new THREE.Shape();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 180) * (60 * i - 90);
    const x = Math.cos(a) * R, y = Math.sin(a) * R;
    i ? shape.lineTo(x, y) : shape.moveTo(x, y);
  }
  shape.closePath();
  const portalGeo = new THREE.ShapeGeometry(shape, 8);
  const portalMat = new THREE.ShaderMaterial({
    vertexShader: PORTAL_VERT,
    fragmentShader: PORTAL_FRAG,
    uniforms: {
      uTime: { value: 0 },
      uIntensity: { value: 0 },
      uAlpha: { value: 1 },
      uRadius: { value: R },
      uMouse: { value: new THREE.Vector2(0, 0) }
    },
    transparent: true,
    depthWrite: false
  });
  const portal = new THREE.Mesh(portalGeo, portalMat);
  const PORTAL_FAR = -13, PORTAL_NEAR = 3.4;
  portal.position.set(0, 0, PORTAL_FAR);
  portal.rotation.z = Math.PI / 6; /* flat-top hexagon, like the logo */
  scene.add(portal);

  /* opaque void behind the portal face: it writes depth, so anything that
     drifts through the portal is swallowed instead of showing on both sides */
  const voidMat = new THREE.MeshBasicMaterial({ color: 0x050309 });
  voidMat.fog = false;
  /* kept inside the fully opaque region of the shader (alpha fade starts at
     r=0.90); at 0.985 its hard edge showed through the translucent rim as a
     dark hexagonal line while the portal scaled */
  const voidMesh = new THREE.Mesh(portalGeo, voidMat);
  voidMesh.scale.setScalar(0.88);
  voidMesh.position.z = -0.012; /* nearly coplanar: camera parallax must never reveal its edge */
  portal.add(voidMesh);

  /* soft additive aura instead of a patterned halo clone
     (a scaled clone leaves a visible seam along the inner mesh edge) */
  const glowMat = new THREE.SpriteMaterial({
    map: makeGlowTexture(),
    blending: THREE.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    opacity: 0.4
  });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.set(R * 3.6, R * 3.6, 1);
  glow.position.z = 0.05;
  portal.add(glow);

  /* ----- obsidian debris (overworld) -----
     Real crying-obsidian texture on plain cubes. No overlay meshes:
     coplanar geometry z-fights and shimmers while rotating. */
  const obsTex = new THREE.TextureLoader().load("assets/obsidian.png");
  obsTex.colorSpace = THREE.SRGBColorSpace;
  obsTex.anisotropy = 4;
  const blocks = new THREE.Group();
  const blockMat = new THREE.MeshStandardMaterial({
    map: obsTex,
    color: 0xbdb3cf,
    roughness: 0.82,
    metalness: 0.06
  });
  const blockData = [];
  for (let i = 0; i < 10; i++) {
    const s = 0.4 + Math.random() * 0.75;
    const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), blockMat);
    b.position.set(
      (Math.random() - 0.5) * 14,
      (Math.random() - 0.5) * 7,
      -1 - Math.random() * 6
    );
    /* keep the middle clear for the headline */
    if (Math.abs(b.position.x) < 2.4) b.position.x += Math.sign(b.position.x || 1) * 3.2;
    b.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    blocks.add(b);
    blockData.push({
      mesh: b,
      rx: (Math.random() - 0.5) * 0.22,
      ry: (Math.random() - 0.5) * 0.28,
      bobA: Math.random() * Math.PI * 2,
      bobS: 0.25 + Math.random() * 0.3,
      baseY: b.position.y
    });
  }
  scene.add(blocks);

  /* ----- particles ----- */
  const COUNT = tier === "high" ? 1400 : 700;
  const pGeo = new THREE.BufferGeometry();
  const pos = new Float32Array(COUNT * 3);
  const col = new Float32Array(COUNT * 3);
  const P = [];
  const palette = [
    new THREE.Color(0xb46cff), new THREE.Color(0x7c3aed),
    new THREE.Color(0xff4fd8), new THREE.Color(0xe9d5ff),
    new THREE.Color(0xffffff)
  ];
  for (let i = 0; i < COUNT; i++) {
    const c = palette[Math.floor(Math.pow(Math.random(), 1.6) * palette.length)];
    col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    P.push({
      a: Math.random() * Math.PI * 2,
      r: 1.2 + Math.random() * 8.5,
      h: (Math.random() - 0.5) * 9,
      z: -2 - Math.random() * 9,
      sp: 0.05 + Math.random() * 0.22,
      ph: Math.random() * Math.PI * 2
    });
  }
  pGeo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.09,
    map: makeSprite(),
    vertexColors: true,
    transparent: true,
    opacity: 0.9,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true
  });
  const points = new THREE.Points(pGeo, pMat);
  points.frustumCulled = false;
  scene.add(points);

  /* ----- state ----- */
  const state = {
    descend: 0,   /* 0..1 progress through the gate */
    phase: 0,     /* 0 overworld, 1 the other side */
    cross: 0,     /* 1 once you've gone through: the portal is behind you */
    exit: 0,      /* 1 at the download section: the way back opens */
    px: 0, py: 0, /* pointer -1..1 */
    running: false,
    firstFrame: null
  };
  let smD = 0, smPh = 0, smCr = 0, smEx = 0, smX = 0, smY = 0;

  function resize() {
    const w = canvas.clientWidth || window.innerWidth;
    const h = canvas.clientHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();

  const clock = new THREE.Clock();
  let raf = 0;

  function frame() {
    if (!state.running) return;
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    /* smooth the driven values so scroll jumps never pop */
    smD += (state.descend - smD) * Math.min(1, dt * 7);
    smPh += (state.phase - smPh) * Math.min(1, dt * 4);
    smCr += (state.cross - smCr) * Math.min(1, dt * 4.5);
    smEx += (state.exit - smEx) * Math.min(1, dt * 4);
    smX += (state.px - smX) * Math.min(1, dt * 5);
    smY += (state.py - smY) * Math.min(1, dt * 5);

    const d = smD, ph = smPh, cross = smCr, exit = smEx;
    const dEase = d * d * (3 - 2 * d); /* smoothstep */

    /* portal approach: accelerating, like falling into it. It hangs in the
       distance through the first beats, then rushes up to swallow the frame.
       Once crossed it is BEHIND you and disappears; the exit reopens it. */
    const dGrow = Math.pow(dEase, 1.4);
    portal.position.z = PORTAL_FAR + (PORTAL_NEAR - PORTAL_FAR) * dGrow;
    portal.scale.setScalar(1 + dGrow * 2.6);
    portal.rotation.z = Math.PI / 6 + t * 0.014 + dEase * 0.18;
    const pAlpha = Math.min(1, (0.3 + 0.7 * dGrow) * (1 - cross) + exit * 0.8);
    const pInten = Math.max(Math.pow(dEase, 0.7) * (1 - cross), exit * 0.5);
    portalMat.uniforms.uTime.value = t;
    portalMat.uniforms.uIntensity.value = pInten;
    portalMat.uniforms.uAlpha.value = pAlpha;
    portalMat.uniforms.uMouse.value.set(smX, smY);
    portal.visible = pAlpha > 0.02;
    voidMesh.visible = pAlpha > 0.04;
    glowMat.opacity = (0.35 + dGrow * 0.55) * (1 - cross) + exit * 0.45;
    rim.intensity = 24 + dEase * 70 * (1 - cross) + exit * 44 + ph * 8;
    rim.position.z = portal.position.z - 1.5;

    /* debris: drift in the overworld, float away on the other side */
    blocks.position.y = (dEase + ph) * 7.5;
    blocks.position.z = -dEase * 3;
    for (let i = 0; i < blockData.length; i++) {
      const bd = blockData[i];
      bd.mesh.rotation.x += bd.rx * dt;
      bd.mesh.rotation.y += bd.ry * dt;
      bd.mesh.position.y = bd.baseY + Math.sin(t * bd.bobS + bd.bobA) * 0.35;
    }

    /* particles: pulled in during the descent, released after crossing,
       gently drawn back in at the exit */
    const suck = Math.max(dEase * (1 - cross), exit * 0.4);
    const pz = portal.position.z;
    const arr = pGeo.attributes.position.array;
    for (let i = 0; i < COUNT; i++) {
      const p = P[i];
      p.a += dt * (p.sp * (0.5 + suck * 3.2) + suck * 0.35);
      if (ph > 0.5 && suck < 0.05) p.h += dt * 0.25; /* embers rise */
      if (p.h > 5) p.h = -5;

      const wob = Math.sin(t * 0.4 + p.ph) * 0.3;
      const ax = Math.cos(p.a) * p.r;
      const ay = p.h + wob;
      const az = p.z;
      const sr = p.r * (1 - suck * 0.88);
      const sx = Math.cos(p.a) * sr;
      const sy = Math.sin(p.a) * sr * 0.85;
      const sz = pz - 0.3 + Math.sin(p.ph) * 0.4;

      arr[i * 3]     = ax + (sx - ax) * suck;
      arr[i * 3 + 1] = ay + (sy - ay) * suck;
      arr[i * 3 + 2] = az + (sz - az) * suck;
    }
    pGeo.attributes.position.needsUpdate = true;
    pMat.opacity = 0.55 + suck * 0.45 - ph * 0.25;
    pMat.size = 0.09 + suck * 0.05;

    /* camera: pointer parallax + slow breathing */
    camera.position.x = smX * 0.7;
    camera.position.y = smY * 0.45 + Math.sin(t * 0.23) * 0.08;
    camera.position.z = 9 - dEase * 1.1;
    camera.lookAt(0, 0, portal.position.z * 0.3);

    renderer.render(scene, camera);
    if (state.firstFrame) { const cb = state.firstFrame; state.firstFrame = null; cb(); }
    raf = requestAnimationFrame(frame);
  }

  return {
    debug() {
      return { descend: state.descend, phase: state.phase, cross: state.cross, exit: state.exit,
               smD: smD, smCr: smCr, smEx: smEx,
               portalZ: portal.position.z, portalScale: portal.scale.x,
               portalAlpha: portalMat.uniforms.uAlpha.value, running: state.running };
    },
    setDescend(v) { state.descend = v; },
    setPhase(v) { state.phase = v; },
    setCross(v) { state.cross = v; },
    setExit(v) { state.exit = v; },
    setPointer(x, y) { state.px = x; state.py = y; },
    onFirstFrame(cb) { state.firstFrame = cb; },
    resize,
    start() {
      if (state.running) return;
      state.running = true;
      /* snap the eased values so resuming (tab switch, render pause)
         never shows the portal catching up to the scroll position */
      smD = state.descend;
      smPh = state.phase;
      smCr = state.cross;
      smEx = state.exit;
      clock.getDelta();
      raf = requestAnimationFrame(frame);
    },
    stop() {
      state.running = false;
      cancelAnimationFrame(raf);
    }
  };
}
