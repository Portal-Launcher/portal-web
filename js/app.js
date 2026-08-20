/* Portal Launcher site engine, v2.
   GSAP + ScrollTrigger + SplitText + Lenis orchestrate the DOM;
   js/scene.js (three.js) renders the persistent world behind it.
   Everything is progressive enhancement over a complete static page:
   - no JS: readable flat page
   - lite tier (low-end / reduced motion / save-data / no CDN): IO reveals only
   - fx tier: the full descent */
(function () {
  "use strict";

  var docEl = document.documentElement;
  docEl.classList.add("js");

  /* ---------------- tiering ----------------
     The inline <head> script already classed the root fx/lite before
     first paint (so the loader can cover the page). Here we only
     downgrade if the animation CDN failed to load. */
  var mem = navigator.deviceMemory || 8;
  var cores = navigator.hardwareConcurrency || 8;
  var hasGsap = !!(window.gsap && window.ScrollTrigger);
  var fx = docEl.classList.contains("fx") && hasGsap;
  var tier = (mem <= 4 || cores <= 4) ? "mid" : "high";
  if (docEl.classList.contains("fx") && !hasGsap) {
    docEl.classList.remove("fx");
    docEl.classList.add("lite");
    var deadLoader = document.getElementById("loader");
    if (deadLoader) deadLoader.remove();
  }

  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------------- shared bits (all tiers) ---------------- */
  var nav = document.getElementById("nav");
  var burger = document.getElementById("nav-burger");
  var navLinks = document.getElementById("nav-links");

  /* solid after the top; tucks away while scrolling down (its blur band
     draws a hard edge across the portal otherwise), returns on scroll up */
  var lastY = window.scrollY;
  function onNavScroll() {
    var y = window.scrollY;
    nav.classList.toggle("scrolled", y > 30);
    if (!navLinks.classList.contains("open")) {
      if (y > lastY + 6 && y > 320) nav.classList.add("hide");
      else if (y < lastY - 6 || y <= 320) nav.classList.remove("hide");
    }
    if (Math.abs(y - lastY) > 6) lastY = y;
  }
  onNavScroll();
  window.addEventListener("scroll", onNavScroll, { passive: true });

  burger.addEventListener("click", function () {
    var open = navLinks.classList.toggle("open");
    burger.setAttribute("aria-expanded", String(open));
  });
  navLinks.addEventListener("click", function (e) {
    if (e.target.tagName === "A") {
      navLinks.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  var copyBtn = document.getElementById("copy-verify");
  if (copyBtn && navigator.clipboard) {
    copyBtn.addEventListener("click", function () {
      var code = document.getElementById("verify-code");
      /* the terminal shows the command wrapped across lines;
         copy it as the single line you would actually paste */
      var oneLine = code.textContent
        .replace(/^\s*\$\s*/, "")
        .replace(/\\\s*\n\s*/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      navigator.clipboard.writeText(oneLine).then(function () {
        copyBtn.textContent = "Copied";
        setTimeout(function () { copyBtn.textContent = "Copy"; }, 1600);
      });
    });
  }

  /* ---------------- GitHub live data ---------------- */
  var REPO = "Portal-Launcher/PortalLauncher";
  var CACHE_KEY = "pl-gh-v1";
  var CACHE_TTL = 60 * 60 * 1000; /* 1 hour, so a fresh release shows up quickly */

  function applyGH(data) {
    if (!data) return;
    if (typeof data.stars === "number" && data.stars >= 25) {
      var n = data.stars >= 1000 ? (data.stars / 1000).toFixed(1) + "k" : String(data.stars);
      document.getElementById("gh-stars").textContent = "★ " + n;
    }
    if (data.tag) {
      var ver = data.tag.replace(/^v/, "");
      document.querySelectorAll("[data-version]").forEach(function (el) { el.textContent = ver; });
    }
    var assets = data.assets || [];
    function find(re) {
      for (var i = 0; i < assets.length; i++) {
        if (re.test(assets[i].name) && !/\.(sha256|sig)$/i.test(assets[i].name)) return assets[i];
      }
      return null;
    }
    function mb(a) { return Math.round(a.size / 1048576) + " MB"; }
    var exe = find(/\.exe$/i);
    var zip = find(/windows.*\.zip$/i);
    if (exe) {
      var heroBtn = document.getElementById("dl-primary");
      var winBtn = document.getElementById("dl-win-exe");
      if (!heroBtn.dataset.osOther) heroBtn.href = exe.url;
      winBtn.href = exe.url;
      document.getElementById("dl-win-exe-meta").textContent = ".exe · " + mb(exe);
      if (!heroBtn.dataset.osOther) {
        document.getElementById("dl-primary-meta").textContent =
          "v" + (data.tag || "").replace(/^v/, "") + " · " + mb(exe);
      }
    }
    if (zip) document.getElementById("dl-win-zip").href = zip.url;
    function upgrade(cardId, asset, label) {
      if (!asset) return;
      var card = document.getElementById(cardId);
      if (!card) return;
      var soon = card.querySelector(".dl-soon");
      if (soon) {
        var a = document.createElement("a");
        a.className = "btn btn-primary";
        a.rel = "noopener";
        a.href = asset.url;
        a.innerHTML = "<span>Download</span><small>" + label + " · " + mb(asset) + "</small>";
        soon.replaceWith(a);
      }
    }
    upgrade("dl-card-linux", find(/linux.*\.(tar\.gz|appimage)$/i) || find(/\.appimage$/i), "Linux");
    upgrade("dl-card-mac", find(/\.dmg$/i) || find(/mac.*\.(tar\.gz|zip)$/i), "macOS");
  }

  (function loadGH() {
    try {
      var cached = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (cached && Date.now() - cached.ts < CACHE_TTL) { applyGH(cached.data); return; }
    } catch (e) { /* ignore */ }
    Promise.all([
      fetch("https://api.github.com/repos/" + REPO).then(function (r) { return r.ok ? r.json() : null; }),
      fetch("https://api.github.com/repos/" + REPO + "/releases/latest").then(function (r) { return r.ok ? r.json() : null; })
    ]).then(function (res) {
      var repo = res[0], rel = res[1];
      if (!repo && !rel) return;
      var data = {
        stars: repo ? repo.stargazers_count : null,
        tag: rel ? rel.tag_name : null,
        assets: rel ? rel.assets.map(function (a) {
          return { name: a.name, size: a.size, url: a.browser_download_url };
        }) : []
      };
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ ts: Date.now(), data: data })); } catch (e) { /* ignore */ }
      applyGH(data);
    }).catch(function () { /* static fallbacks stay */ });
  })();

  /* ---------------- OS-aware primary button ---------------- */
  (function () {
    var ua = navigator.userAgent;
    var heroBtn = document.getElementById("dl-primary");
    var label = document.getElementById("dl-primary-label");
    var meta = document.getElementById("dl-primary-meta");
    if (/Mac|iPhone|iPad/i.test(ua) || (/Linux/i.test(ua) && !/Android/i.test(ua))) {
      heroBtn.dataset.osOther = "1";
      label.textContent = "Get Portal Launcher";
      meta.textContent = "Windows today · more platforms soon";
      heroBtn.href = "https://github.com/" + REPO + "/releases/latest";
    } else if (/Android/i.test(ua)) {
      heroBtn.dataset.osOther = "1";
      label.textContent = "Get Portal Launcher";
      meta.textContent = "for desktop · free";
    }
  })();

  /* ================================================================
     LITE PATH: IntersectionObserver reveals, static gate, IO steps
     ================================================================ */
  var mockwin = document.getElementById("mockwin");
  var steps = document.querySelectorAll(".step");

  if (!fx) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll("[data-r]").forEach(function (el) { io.observe(el); });

    setTimeout(function () {
      document.querySelectorAll("[data-r]:not(.in)").forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add("in");
      });
    }, 2200);

    if (mockwin && steps.length) {
      var sio = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting) {
            steps.forEach(function (s) { s.classList.remove("active"); });
            en.target.classList.add("active");
            mockwin.setAttribute("data-state", en.target.getAttribute("data-step"));
          }
        });
      }, { rootMargin: "-42% 0px -42% 0px" });
      steps.forEach(function (s) { sio.observe(s); });
    }
    return; /* lite path ends here */
  }

  /* ================================================================
     FX PATH
     ================================================================ */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  /* Lenis smooth scroll wired into the GSAP ticker */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 1.0 });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    /* anchor links through lenis */
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener("click", function (e) {
        var id = a.getAttribute("href");
        var target = id.length > 1 && document.querySelector(id);
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: 0, duration: 1.4 }); }
      });
    });
  }

  /* ---------------- three.js world (dynamic import) ---------------- */
  var scene = null;
  var sceneWanted = true;
  var canvas = document.getElementById("world");

  function sceneVisibilityGovernor() {
    /* the canvas is fully covered between #sharing and #download; stop rendering there.
       Positions are read live because pinned sections change the layout after load. */
    if (!scene) return;
    var share = document.getElementById("sharing");
    var dl = document.getElementById("download");
    function check() {
      if (!scene) return;
      var vh = window.innerHeight;
      var coveredTop = share.getBoundingClientRect().top < -vh * 0.5;
      var coveredBottom = dl.getBoundingClientRect().top > vh * 2;
      if ((coveredTop && coveredBottom) || document.hidden) scene.stop(); else scene.start();
    }
    ScrollTrigger.create({ onUpdate: check, trigger: document.body, start: 0, end: "max" });
    document.addEventListener("visibilitychange", check);
    check();
  }

  import("./scene.js").then(function (mod) {
    if (!sceneWanted) return;
    try {
      scene = mod.createScene(canvas, tier);
    } catch (e) {
      docEl.classList.add("no3d");
      return;
    }
    scene.onFirstFrame(function () { docEl.classList.add("world-ready"); });
    window.__plScene = scene;
    /* the world can finish loading after the user has already scrolled:
       sync both drivers before the first frame (start() snaps to them) */
    scene.setPhase(window.scrollY > document.getElementById("sharing").offsetTop - window.innerHeight ? 1 : 0);
    var g = document.getElementById("gate");
    var gr = g.getBoundingClientRect();
    var gp = Math.min(1, Math.max(0, -gr.top / (gr.height - window.innerHeight)));
    scene.setDescend(gp);
    scene.setCross(Math.min(1, Math.max(0, (gp - 0.88) / 0.09)));
    var dr = document.getElementById("download").getBoundingClientRect();
    scene.setExit(Math.min(1, Math.max(0, (window.innerHeight * 0.85 - dr.top) / (window.innerHeight * 0.6))));
    scene.start();
    window.addEventListener("resize", function () { scene.resize(); });
    if (finePointer) {
      window.addEventListener("mousemove", function (e) {
        scene.setPointer((e.clientX / window.innerWidth) * 2 - 1, -((e.clientY / window.innerHeight) * 2 - 1));
      }, { passive: true });
    }
    sceneVisibilityGovernor();
  }).catch(function () {
    docEl.classList.add("no3d");
  });

  /* ---------------- loader ---------------- */
  var loader = document.getElementById("loader");
  var introPlayed = false;

  /* split type only after the display font has swapped in, so line breaks
     are measured against Anton, not the fallback (race-capped so a slow
     font host can never stall the intro) */
  var fontsReady = (document.fonts && document.fonts.ready)
    ? Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1100); })])
    : Promise.resolve();

  function heroIntro() {
    if (introPlayed) return;
    introPlayed = true;
    fontsReady.then(function () {
      var tl = gsap.timeline({ defaults: { ease: "power4.out" } });
      var h1 = document.getElementById("hero-h1");
      if (window.SplitText && h1) {
        var split = new SplitText(h1, { type: "lines", mask: "lines" });
        tl.from(split.lines, { yPercent: 115, duration: 1.05, stagger: 0.09 }, 0.05);
      } else {
        tl.from(h1, { y: 40, opacity: 0, duration: 0.9 }, 0.05);
      }
      tl.from(".hero-sub", { y: 24, opacity: 0, duration: 0.7 }, 0.5)
        .from(".hero-cta > *", { y: 24, opacity: 0, duration: 0.6, stagger: 0.08 }, 0.62)
        .from(".hero-note", { y: 14, opacity: 0, duration: 0.5 }, 0.8)
        .from(".hero-logo", { scale: 0.82, y: 30, opacity: 0, duration: 1.2, ease: "expo.out" }, 0.2);
    });
  }

  if (loader) {
    var pctEl = document.getElementById("loader-pct");
    var fillEl = document.getElementById("loader-fill");
    var statusEl = document.getElementById("loader-status");
    var counter = { v: 0 };
    var ltl = gsap.timeline();
    ltl.to(counter, {
      v: 100, duration: 0.95, ease: "power2.inOut",
      onUpdate: function () {
        var v = counter.v;
        pctEl.textContent = Math.round(v) + "%";
        fillEl.style.transform = "scaleX(" + (v / 100).toFixed(3) + ")";
        if (v > 55 && statusEl.dataset.step !== "2") {
          statusEl.dataset.step = "2";
          statusEl.innerHTML = "spawning portal&hellip;";
        }
      }
    })
    .to(loader, {
      clipPath: "inset(0% 0% 100% 0%)", duration: 0.65, ease: "power4.inOut",
      onComplete: function () { loader.remove(); }
    }, ">-0.05")
    .add(heroIntro, "<+0.15");
    /* never trap anyone: hard cap */
    setTimeout(function () {
      if (document.body.contains(loader)) { loader.remove(); heroIntro(); }
    }, 2600);
  } else {
    heroIntro();
  }

  /* ---------------- generic reveals ---------------- */
  gsap.utils.toArray("[data-r]").forEach(function (el) {
    gsap.fromTo(el, { y: 34, opacity: 0 }, {
      y: 0, opacity: 1, duration: 0.85, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 88%", once: true }
    });
  });
  /* crawler / hidden-tab safety net */
  setTimeout(function () {
    document.querySelectorAll("[data-r]").forEach(function (el) {
      if (parseFloat(getComputedStyle(el).opacity) < 0.05 &&
          el.getBoundingClientRect().top < window.innerHeight) {
        gsap.set(el, { opacity: 1, y: 0 });
      }
    });
  }, 3000);

  /* ---------------- F3 debug readout ---------------- */
  var hudY = document.getElementById("hud-y");
  var hudDim = document.getElementById("hud-dim");
  var gate = document.getElementById("gate");
  var crossed = false;

  /* ---------------- the descent ---------------- */
  var beats = gsap.utils.toArray("#gate .beat");
  beats.forEach(function (b) {
    var r = (b.getAttribute("data-range") || "0,1").split(",");
    b._a = parseFloat(r[0]); b._b = parseFloat(r[1]);
  });
  var flash = document.getElementById("flash");
  var surfaceY = 320;

  ScrollTrigger.create({
    trigger: gate, start: "top top", end: "bottom bottom", scrub: true,
    onUpdate: function (self) {
      var p = self.progress;
      if (scene) {
        scene.setDescend(p);
        /* the crossing happens under the flash: by the time it clears,
           the portal is behind you and gone */
        scene.setCross(Math.min(1, Math.max(0, (p - 0.88) / 0.09)));
      }

      /* Y coordinate: 320 down to -64, then the nether takes over */
      var y = Math.round(surfaceY - p * 384);
      if (p >= 0.995 && !crossed) {
        crossed = true;
        hudDim.textContent = "DIM: THE_NETHER";
      } else if (p < 0.995 && crossed) {
        crossed = false;
        hudDim.textContent = "DIM: OVERWORLD";
      }
      hudY.textContent = "Y: " + (crossed ? "-64 (÷8)" : y);

      /* beats */
      for (var i = 0; i < beats.length; i++) {
        var b = beats[i];
        var span = b._b - b._a, edge = span * 0.28;
        var op = Math.min((p - b._a) / edge, (b._b - p) / edge, 1);
        op = Math.min(1, Math.max(0, op));
        b.style.opacity = op.toFixed(3);
        var lift = (1 - op) * 26;
        var sc = 0.96 + op * 0.04;
        b.style.transform = "translate(-50%, calc(-50% + " + lift.toFixed(1) + "px)) scale(" + sc.toFixed(3) + ")";
      }

      /* paper flash right at the crossing: rises to full and STAYS there
         until the next section scrolls in and fades it (fading it inside
         the gate re-revealed the portal behind it) */
      var gf = Math.min(1, Math.max(0, (p - 0.84) / 0.13));
      flash.style.opacity = (gf * gf).toFixed(3);
    }
  });

  /* fade the flash away as the other side arrives. fromTo with an explicit
     start: a plain to() locks its start value at load time (opacity 0) and
     would slam the flash off, un-hiding the portal mid-crossing */
  gsap.fromTo(flash, { opacity: 1 }, {
    opacity: 0, ease: "none", immediateRender: false,
    scrollTrigger: { trigger: "#sharing", start: "top 98%", end: "top 40%", scrub: true }
  });

  /* phase: overworld -> nether */
  ScrollTrigger.create({
    trigger: "#sharing", start: "top 90%",
    onEnter: function () { if (scene) scene.setPhase(1); },
    onLeaveBack: function () { if (scene) scene.setPhase(0); }
  });

  /* the exit portal reopens behind the download section */
  ScrollTrigger.create({
    trigger: "#download", start: "top 85%", end: "top 25%",
    onUpdate: function (self) { if (scene) scene.setExit(self.progress); },
    onLeave: function () { if (scene) scene.setExit(1); },
    onLeaveBack: function () { if (scene) scene.setExit(0); }
  });

  /* ---------------- sharing steps ---------------- */
  if (mockwin && steps.length) {
    steps.forEach(function (s) {
      ScrollTrigger.create({
        trigger: s, start: "top 58%", end: "bottom 42%",
        onToggle: function (self) {
          if (self.isActive) {
            steps.forEach(function (x) { x.classList.remove("active"); });
            s.classList.add("active");
            mockwin.setAttribute("data-state", s.getAttribute("data-step"));
          }
        }
      });
    });
  }

  /* ---------------- paper manifesto ---------------- */
  var manifesto = document.getElementById("interop-title");
  if (manifesto && window.SplitText) {
    fontsReady.then(function () {
      var msplit = new SplitText(manifesto, { type: "words" });
      gsap.fromTo(msplit.words, { opacity: 0.12 }, {
        opacity: 1, stagger: 0.05, ease: "none",
        scrollTrigger: { trigger: manifesto, start: "top 78%", end: "top 30%", scrub: true }
      });
    });
  }

  /* ---------------- horizontal arsenal ---------------- */
  var mm = gsap.matchMedia();
  mm.add("(min-width: 1024px)", function () {
    var track = document.getElementById("feat-track");
    var wrap = document.getElementById("feat-wrap");
    if (!track || !wrap) return;
    var getDist = function () { return track.scrollWidth - window.innerWidth; };
    var tween = gsap.to(track, {
      x: function () { return -getDist(); },
      ease: "none",
      scrollTrigger: {
        trigger: wrap, start: "top top", pin: true, scrub: 0.6,
        end: function () { return "+=" + getDist(); },
        invalidateOnRefresh: true,
        anticipatePin: 1
      }
    });
    return function () { tween.scrollTrigger && tween.scrollTrigger.kill(); tween.kill(); };
  });

  /* ---------------- footer wordmark rise ---------------- */
  var fw = document.querySelector(".foot-word");
  if (fw) {
    gsap.fromTo(fw, { yPercent: 32, opacity: 0.4 }, {
      yPercent: 0, opacity: 1, ease: "power2.out",
      scrollTrigger: { trigger: fw, start: "top 96%", end: "top 60%", scrub: true }
    });
  }

  /* re-measure everything once web fonts have swapped in (Anton changes
     heights substantially) and once more after the loader is gone */
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
  window.addEventListener("load", function () {
    setTimeout(function () { ScrollTrigger.refresh(); }, 400);
  });

  /* ---------------- custom cursor ---------------- */
  if (finePointer) {
    var cur = document.getElementById("cursor");
    cur.style.display = "block";
    var qx = gsap.quickTo(cur, "x", { duration: 0.16, ease: "power3.out" });
    var qy = gsap.quickTo(cur, "y", { duration: 0.16, ease: "power3.out" });
    window.addEventListener("mousemove", function (e) { qx(e.clientX); qy(e.clientY); }, { passive: true });
    document.addEventListener("mouseover", function (e) {
      cur.classList.toggle("big", !!e.target.closest("a, button, summary, .slab"));
    });
    document.addEventListener("mousedown", function () { cur.classList.add("down"); });
    document.addEventListener("mouseup", function () { cur.classList.remove("down"); });
  }

  /* ---------------- logo micro-parallax ---------------- */
  if (finePointer) {
    var logo = document.querySelector(".hero-logo");
    if (logo) {
      var lx = gsap.quickTo(logo, "x", { duration: 0.9, ease: "power3.out" });
      var ly = gsap.quickTo(logo, "y", { duration: 0.9, ease: "power3.out" });
      window.addEventListener("mousemove", function (e) {
        lx(((e.clientX / window.innerWidth) - 0.5) * 26);
        ly(((e.clientY / window.innerHeight) - 0.5) * 18);
      }, { passive: true });
    }
  }
})();
