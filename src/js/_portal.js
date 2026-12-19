// The launcher's portal (launcher/qml/Portal/shaders/vortex.frag), on the web.
// It is worked out one screen pixel per art pixel, a picture of a few hundred pixels
// across, and the browser scales that up. The whole thing costs less than a small video.
import frag from "./vortex.glsl";
const VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
const still = matchMedia("(prefers-reduced-motion: reduce)");
export const FRAME_H = 71.4;

export class Portal {
  // canvas: fills its positioned parent. place(): {x, y, cell} in CSS pixels, asked on every resize.
  // Making one costs nothing. start() is what asks the graphics card for anything, and the page calls
  // it after its first paint: compiling the shader takes the best part of a second on a cold start.
  constructor(canvas, place, { sparks = 1, backdrop = null } = {}) {
    this.canvas = canvas;
    this.place = place;
    this.sparks = sparks;
    this.backdrop = backdrop;
    this.gl = null;
    this.able = !!window.WebGLRenderingContext;
    this.open = 0;
    this.zoom = 1;
    this.rush = 0;
    this.aim = [0, 0];
    this.lean = [0, 0];
    this.t0 = performance.now();
    this.last = -1;
    this.seen = true;
    this.dirty = true;
    new ResizeObserver(() => this.layout()).observe(canvas.parentElement);
  }
  // Resolves true once the portal can draw, false if this browser cannot.
  start() {
    return (this.started ??= new Promise((done) => {
      const canvas = this.canvas,
        gl =
          this.able &&
          canvas.getContext("webgl", {
            alpha: true,
            premultipliedAlpha: true,
            antialias: false,
            depth: false,
            stencil: false,
            powerPreference: "low-power",
            failIfMajorPerformanceCaveat: true,
          });
      if (!gl) {
        this.able = false;
        return done(false);
      }
      // where the browser can compile off the main thread, let it, and look in once a frame
      const par = gl.getExtension("KHR_parallel_shader_compile");
      const sh = (type, src) => {
        const s = gl.createShader(type);
        gl.shaderSource(s, src);
        gl.compileShader(s);
        return s;
      };
      const build = () => {
        const p = gl.createProgram(),
          f = sh(gl.FRAGMENT_SHADER, frag);
        gl.attachShader(p, sh(gl.VERTEX_SHADER, VERT));
        gl.attachShader(p, f);
        gl.bindAttribLocation(p, 0, "p");
        gl.linkProgram(p);
        return [p, f];
      };
      let [pr, fs] = build();
      const use = () => {
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        const at = pr;
        this.gl = gl;
        this.u = new Proxy({}, { get: (o, k) => (o[k] ??= gl.getUniformLocation(at, k)) });
      };
      const ready = () => {
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
          console.warn(gl.getShaderInfoLog(fs) || gl.getProgramInfoLog(pr));
          this.able = false;
          return done(false);
        }
        use();
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          this.gl = null;
          canvas.classList.remove("is-live");
        });
        // the graphics card gave the canvas back: everything made on it is gone, so make it again
        canvas.addEventListener("webglcontextrestored", () => {
          [pr, fs] = build();
          if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
          use();
          this.layout();
          canvas.classList.add("is-live");
          this.dirty = true;
          this.wake();
        });
        new IntersectionObserver(([e]) => {
          this.seen = e.isIntersecting;
          if (this.seen) this.wake();
        }).observe(canvas);
        document.addEventListener("visibilitychange", () => this.wake());
        still.addEventListener("change", () => this.wake());
        if (matchMedia("(hover: hover)").matches)
          addEventListener(
            "pointermove",
            (e) => {
              if (!this.seen || this.off || still.matches) return;
              const r = canvas.parentElement.getBoundingClientRect();
              this.aim = [
                Math.max(-1, Math.min(1, (e.clientX - r.left - this.x) / (r.width / 2))),
                Math.max(-1, Math.min(1, (e.clientY - r.top - this.y) / (r.height / 2))),
              ];
            },
            { passive: true },
          );
        this.layout();
        canvas.classList.add("is-live");
        done(true);
      };
      const look = () => (!par || gl.getProgramParameter(pr, par.COMPLETION_STATUS_KHR) ? ready() : requestAnimationFrame(look));
      look();
    }));
  }
  layout() {
    const box = this.canvas.parentElement,
      w = box.clientWidth,
      h = box.clientHeight,
      { x, y, cell, keep } = this.place();
    if (!w || !h || !cell) return;
    Object.assign(this, {
      x,
      y,
      cell,
      keep: keep ? [(keep[0] - x) / cell, (keep[1] - y) / cell, (keep[2] - x) / cell, (keep[3] - y) / cell] : [0, 0, 0, 0],
    });
    // whole art pixels on every side of the portal's centre
    const l = Math.ceil(x / cell) + 1,
      t = Math.ceil(y / cell) + 1,
      r = Math.ceil((w - x) / cell) + 1,
      b = Math.ceil((h - y) / cell) + 1;
    this.canvas.width = l + r;
    this.canvas.height = t + b;
    this.cx = l;
    this.cy = t;
    Object.assign(this.canvas.style, {
      left: x - l * cell + "px",
      top: y - t * cell + "px",
      width: (l + r) * cell + "px",
      height: (t + b) * cell + "px",
      transformOrigin: `${l * cell}px ${t * cell}px`,
    });
    this.gl?.viewport(0, 0, l + r, t + b);
    this.dirty = true;
    this.wake();
  }
  set(open, zoom, rush = 0) {
    if (open === this.open && zoom === this.zoom && rush === this.rush) return;
    this.open = open;
    this.zoom = zoom;
    this.rush = rush;
    this.dirty = true;
    this.canvas.style.transform = zoom === 1 ? "" : `scale(${zoom})`;
    this.wake();
  }
  wake() {
    if (this.gl && !this.raf && !this.off) {
      clearTimeout(this.nap);
      this.nap = 0;
      this.raf = requestAnimationFrame((t) => this.frame(t));
    }
  }
  frame(now) {
    this.raf = 0;
    if (!this.gl || !this.seen || document.hidden || this.off) return;
    const t = still.matches ? 11 : 11 + (now - this.t0) / 1000,
      step = Math.floor(t * 12);
    if (step !== this.last || this.dirty) {
      // drawn on twelves, like the launcher
      for (const i of [0, 1]) this.lean[i] += (this.aim[i] - this.lean[i]) * 0.22;
      this.last = step;
      this.dirty = false;
      this.draw(t);
    }
    // nothing to do until the next twelfth, so sleep until just before it (set() wakes it sooner)
    if (!still.matches)
      this.nap = setTimeout(
        () => {
          this.nap = 0;
          this.wake();
        },
        Math.max(0, ((step + 1) / 12 - t) * 1000 - 3),
      );
  }
  draw(t) {
    const { gl, u, canvas: c } = this,
      b = this.backdrop;
    gl.uniform1f(u.time, t);
    gl.uniform1f(u.open, this.open);
    gl.uniform1f(u.rush, this.rush);
    gl.uniform1f(u.sparks, this.sparks);
    gl.uniform2f(u.center, this.cx, this.cy);
    gl.uniform2f(u.size, c.width, c.height);
    gl.uniform2f(u.pointer, ...this.lean);
    gl.uniform4f(u.keep, ...this.keep);
    gl.uniform4f(u.backdrop, ...(b ?? [0, 0, 0]), b ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
}
