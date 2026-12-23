// The valley behind the opening story: one canvas, one loop. Everything it shows is worked out from the numbers
// it is given (time of day, who is on, where the camera is), never from what it showed before.
import frag from "./valley.glsl";
const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}",
  TIMES = ["sunset", "dusk", "night", "dawn"],
  // a tall window sees only the right of the painting, so it gets only that part of it
  TALL = [0.4, 0.6],
  // without these there is nothing to see; a time of day can be stood in for by another
  FIRST = ["map", "who", "lamps", "sunset"],
  STRIP = 135; // rows
const still = matchMedia("(prefers-reduced-motion: reduce)");

export class Valley {
  constructor(canvas) {
    Object.assign(this, {
      canvas,
      on: [0, 0, 0, 0, 0],
      tod: 0,
      zoom: 1,
      focus: [0.5, 0.5],
      lean: [0, 0],
      shade: 0,
      mute: 0,
      walk: [0, 0, 0],
      words: 0.3,
    });
    this.tall = innerHeight > innerWidth && innerWidth <= 900;
    this.crop = this.tall ? TALL : [0, 1];
    this.tex = {};
    this.asked = {};
    this.wanted = new Set();
    this.cap = Math.min(1.5, devicePixelRatio);
    this.top = this.cap;
    this.late = this.good = this.life = 0;
    this.wait = 240;
    // how long a frame has taken lately, how long it takes whatever the picture is like, and the try that finds that out
    this.mean = 16;
    this.floor = this.steps = this.quick = 0;
    // called when the graphics card lets go of the picture, and when it has it back
    this.onlost = this.onback = this.onfresh = () => {};
  }
  // Resolves true once sunset can be drawn, false if this browser cannot do it well.
  start() {
    return (this.started ??= this.make());
  }
  async make() {
    const { canvas } = this,
      gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "high-performance",
        failIfMajorPerformanceCaveat: true,
      });
    if (!gl) return false;
    this.gl = gl;
    if (!(await this.program())) return false;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      this.ready = false;
      this.life++; // whatever is on its way belongs to the card that let go
      this.onlost();
    });
    canvas.addEventListener("webglcontextrestored", async () => {
      // it can let go again at any point of this: then the next return starts over
      const { life } = this;
      this.tex = {};
      this.asked = {};
      if (!(await this.program())) return;
      await Promise.all([...this.wanted].map((n) => this.load(n)));
      if (life !== this.life || !FIRST.every((n) => this.tex[n])) return;
      this.ready = true;
      // the window may have changed meanwhile
      if (this.cw) this.resize(this.cw, this.ch);
      this.onback();
    });
    const first = await Promise.all(FIRST.map((n) => this.load(n)));
    return (this.ready = first.every(Boolean));
  }
  async program() {
    const { gl } = this,
      par = gl.getExtension("KHR_parallel_shader_compile"),
      p = gl.createProgram();
    for (const [type, src] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, frag],
    ]) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      gl.attachShader(p, s);
      if (type === gl.FRAGMENT_SHADER) this.fs = s;
    }
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    while (par && !gl.isContextLost() && !gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR)) await new Promise(requestAnimationFrame);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.warn(gl.getShaderInfoLog(this.fs) || gl.getProgramInfoLog(p));
      return false;
    }
    gl.useProgram(p);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(p, k)) });
    ["skyA", "skyB", "lamps", "halo", "map", "who"].forEach((n, i) => gl.uniform1i(this.u[n], i));
    this.w = this.h = 0;
    return true;
  }
  // a window that has been widened sees past the part of the paintings a narrow one was given: the whole ones are
  // fetched, and take over together
  async widen() {
    this.tall = false;
    const { tex: old, life } = this,
      into = {},
      names = Object.keys(this.asked);
    const got = await Promise.all(names.map((n) => this.fetch(n, into).catch(() => false)));
    if (!got.every(Boolean) || life !== this.life) return (this.tall = true);
    this.tex = into;
    this.crop = [0, 1];
    this.w = 0;
    for (const t of Object.values(old)) this.gl.deleteTexture(t);
    this.onfresh();
  }
  load(name) {
    this.wanted.add(name);
    return (this.asked[name] ??= Promise.resolve(this.widening)
      .then(() => this.fetch(name))
      .catch(() => {
        delete this.asked[name];
        return false;
      }));
  }
  async fetch(name, into) {
    const tall = this.tall,
      file = `${name}${tall && !/map|who/.test(name) ? "-tall" : ""}${/map|who/.test(name) ? ".webp" : ".avif"}`,
      r = await fetch(`/valley/${file}?v=${FILES.valley[file] ?? ""}`);
    if (!r.ok) return false;
    const pic = await createImageBitmap(await r.blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" });
    // sent to the graphics card while the page rests: a big picture takes it a few milliseconds
    await this.rest();
    const { gl, life } = this,
      gone = () => gl.isContextLost() || life !== this.life;
    if (gone()) return false;
    const make = (soft) => {
      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const [k, v] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, soft ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ])
        gl.texParameteri(gl.TEXTURE_2D, k, v);
      return tex;
    };
    // A painting goes to the graphics card in strips, one a frame, so no frame waits for a whole one. It has an
    // alpha nobody uses: without one the browser converts every pixel itself.
    const { width: w, height: h } = pic,
      tex = make();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (let y = 0; y < h; y += STRIP) {
      const strip = await createImageBitmap(pic, 0, y, w, Math.min(STRIP, h - y), {
        colorSpaceConversion: "none",
        premultiplyAlpha: "none",
      });
      await new Promise((ok) => (document.hidden ? setTimeout(ok, 16) : requestAnimationFrame(ok)));
      if (gone()) return false;
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, gl.RGBA, gl.UNSIGNED_BYTE, strip);
      strip.close();
    }
    // the window was widened while a narrow one was on its way
    if (!into && tall !== this.tall) return false;
    into ??= this.tex;
    into[name] = tex;
    if (name === "lamps") {
      // the same light, small and softened in steps: the glow in the air and the paths on the water
      const c = document.createElement("canvas");
      c.width = 512;
      c.height = 256;
      c.getContext("2d").drawImage(pic, 0, 0, 512, 256);
      into.halo = make(true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
      gl.generateMipmap(gl.TEXTURE_2D);
    }
    pic.close();
    if (into === this.tex) this.onfresh();
    return true;
  }
  rest() {
    const busy = () => document.documentElement.classList.contains("is-scrolling");
    return new Promise((ok) => {
      const look = (n) =>
        busy() && n < 25 ? setTimeout(look, 80, n + 1) : (window.requestIdleCallback ?? setTimeout)(ok, { timeout: 300 });
      look(0);
    });
  }
  // the part of the painting in view: [left, top, width, height], 0 to 1
  view(w = this.canvas.clientWidth, h = this.canvas.clientHeight) {
    const a = w / h,
      art = 16 / 9,
      sx = (a > art ? 1 : a / art) / this.zoom,
      sy = (a > art ? art / a : 1) / this.zoom;
    return [this.focus[0] * (1 - sx), this.focus[1] * (1 - sy), sx, sy];
  }
  resize(w, h) {
    if (w !== this.cw || h !== this.ch) this.w = 0;
    this.cw = w;
    this.ch = h;
    if (this.ready && this.tall && w / h > 1.04) this.widening = this.widen();
  }
  // Frames that keep coming late make the picture a little coarser. The frame rate is never what gives.
  // It gets its sharpness back after a run of good ones, and waits longer each time that turned out too soon.
  // Where a much coarser picture is no quicker, the picture is not what holds the frames back (a phone that saves its
  // battery shows thirty a second, whatever is in them): then it is sharp again and stays so.
  pace(ms, hz) {
    this.mean += (ms - this.mean) * 0.25;
    this.quick = ms < this.floor * 0.7 ? this.quick + 1 : 0;
    if (this.quick > 20) this.floor = 0;
    const late = ms > Math.max(1000 / hz, this.floor) * 1.6;
    this.late = Math.max(0, this.late + (late ? 1 : -0.12));
    this.good = late ? 0 : this.good + 1;
    if (this.late > 8 && this.steps && (this.steps === 2 || this.cap <= 0.6)) {
      if (this.mean > this.before[0] * 0.8) {
        this.floor = this.mean;
        this.cap = this.before[1];
        this.w = 0;
      }
      this.steps = this.late = this.good = 0;
    } else if (this.late > 8 && this.cap > 0.6) {
      if (!this.steps++) this.before = [this.mean, this.cap];
      this.cap = Math.max(0.6, this.cap * 0.8);
      this.wait = Math.min(4000, this.wait * 2);
      this.late = this.good = this.w = 0;
    } else if (this.good > this.wait && this.cap < this.top) {
      this.cap = Math.min(this.top, this.cap / 0.8);
      this.good = this.w = this.steps = 0;
    }
  }
  draw(time) {
    const { gl, u } = this;
    if (!this.ready || !this.cw) return;
    const r = Math.min(this.cap, devicePixelRatio);
    if (!this.w) {
      this.canvas.width = this.w = Math.round(this.cw * r);
      this.canvas.height = this.h = Math.round(this.ch * r);
      gl.viewport(0, 0, this.w, this.h);
      gl.uniform2f(u.size, this.w, this.h);
      gl.uniform2f(u.crop, ...this.crop);
    }
    const i = Math.min(2, Math.floor(this.tod)),
      // a time of day that has not arrived yet is stood in for by the nearest one that has
      has = (k) => this.tex[TIMES[k]] ?? this.tex[TIMES[k - 1]] ?? this.tex[TIMES[k - 2]] ?? this.tex.sunset;
    [has(i), has(i + 1), this.tex.lamps, this.tex.halo, this.tex.map, this.tex.who].forEach((t, k) => {
      gl.activeTexture(gl.TEXTURE0 + k);
      gl.bindTexture(gl.TEXTURE_2D, t);
    });
    gl.uniform1f(u.blend, this.tod - i);
    gl.uniform1f(u.time, still.matches ? 3 : time % 3600);
    gl.uniform1f(u.calm, still.matches ? 0 : 1);
    gl.uniform1f(u.deep, Math.max(0, 1 - Math.abs(this.tod - 2)));
    gl.uniform1f(u.shade, this.shade);
    gl.uniform1f(u.zoom, this.zoom);
    gl.uniform1f(u.mute, this.mute);
    gl.uniform1f(u.words, this.words);
    gl.uniform3f(u.walk, ...this.walk);
    gl.uniform2f(u.focus, ...this.focus);
    gl.uniform2f(u.lean, ...this.lean);
    gl.uniform4f(u.on, ...this.on.slice(0, 4));
    gl.uniform1f(u.on5, this.on[4]);
    gl.uniform1f(u.any, Math.max(...this.on));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
