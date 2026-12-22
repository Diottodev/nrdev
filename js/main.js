/* ═══════════════════════════════════════════════════
   NICOLAS RENZ — PORTFÓLIO
   preloader · lenis · gsap · cursor · preview · clock
   ═══════════════════════════════════════════════════ */

(() => {
  "use strict";

  gsap.registerPlugin(ScrollTrigger);

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ── helpers ─────────────────────────────────────── */
  const $ = (sel, ctx = document) => ctx.querySelector(sel);
  const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

  const lerp = (a, b, t) => a + (b - a) * t;

  /* divide texto em chars dentro de spans */
  function splitChars(el) {
    const text = el.textContent;
    el.textContent = "";
    const frag = document.createDocumentFragment();
    for (const ch of text) {
      const s = document.createElement("span");
      s.className = "char";
      s.style.display = "inline-block";
      s.style.willChange = "transform";
      s.textContent = ch === " " ? "\u00A0" : ch;
      frag.appendChild(s);
    }
    el.appendChild(frag);
    return $$(".char", el);
  }

  /* ── LENIS (scroll suave) ────────────────────────── */
  let lenis = null;
  if (!reducedMotion && typeof Lenis !== "undefined") {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop(); // trava durante o preloader
  }

  const scrollTo = (target) => {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.4 });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
  };

  /* ── PRELOADER ───────────────────────────────────── */
  const preloader = $("#preloader");
  const count = $("#preloaderCount");
  const bar = $("#preloaderBar");
  const status = $("#preloaderStatus");
  const word = $("#preloaderWord");

  const greetings = ["OLÁ", "HELLO", "BONJOUR", "HOLA", "CIAO", "こんにちは", "OLÁ"];
  const statusSteps = [
    "CARREGANDO SISTEMA",
    "COMPILANDO PIXELS",
    "CALIBRANDO ANIMAÇÕES",
    "OTIMIZANDO TOKENS",
    "QUASE LÁ",
  ];

  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
    tl.to(".header", { opacity: 1, duration: 0.8 }, 0)
      .to(".hero__line > span", { y: 0, duration: 1.3, stagger: 0.09, ease: "expo.out" }, 0)
      .to(".hero__label > span, .hero__role > span, .hero__desc > span",
        { y: 0, duration: 1.1, stagger: 0.08 }, 0.25)
      .fromTo(".hero__binary span",
        { opacity: 0, x: 20 },
        { opacity: 1, x: 0, duration: 0.9, stagger: 0.1 }, 0.5)
      .fromTo(".hero__footer",
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.9 }, 0.7);
    return tl;
  }

  function runPreloader() {
    // estado inicial do hero
    gsap.set(".hero__line > span", { y: "112%" });
    gsap.set(".hero__label > span, .hero__role > span, .hero__desc > span", { y: "112%" });

    if (reducedMotion) {
      preloader.remove();
      document.body.removeAttribute("data-loading");
      gsap.set(".hero__line > span, .hero__label > span, .hero__role > span, .hero__desc > span", { y: 0 });
      gsap.set(".header", { opacity: 1 });
      lenis && lenis.start();
      initScrollAnimations();
      return;
    }

    const progress = { value: 0 };
    const tl = gsap.timeline();

    // saudações rotativas
    greetings.forEach((g, i) => {
      tl.call(() => (word.textContent = g), null, i * 0.32);
    });

    // nome sobe
    tl.to(".preloader__line span", {
      y: 0, duration: 1, stagger: 0.1, ease: "expo.out",
    }, 0.2);

    // contador 0 → 100
    tl.to(progress, {
      value: 100,
      duration: 2.4,
      ease: "power2.inOut",
      onUpdate() {
        const v = Math.round(progress.value);
        count.textContent = v;
        bar.style.width = v + "%";
        status.textContent = statusSteps[Math.min(Math.floor(v / 22), statusSteps.length - 1)];
      },
    }, 0.3);

    // saída: nome desce, cortinas cobrem e revelam
    tl.to(".preloader__center, .preloader__footer", {
      opacity: 0, y: -30, duration: 0.55, ease: "power2.in",
    }, "+=0.25")
      .set(".curtain", { transformOrigin: "bottom" })
      .to(".curtain--1", { scaleY: 1, duration: 0.55, ease: "expo.inOut" }, "<")
      .to(".curtain--2", { scaleY: 1, duration: 0.55, ease: "expo.inOut" }, "<0.1")
      .call(() => {
        preloader.remove();
        document.body.removeAttribute("data-loading");
        lenis && lenis.start();
        initScrollAnimations();
      })
      .set(".curtain", { transformOrigin: "top" })
      .to(".curtain--2", { scaleY: 0, duration: 0.75, ease: "expo.inOut" })
      .to(".curtain--1", { scaleY: 0, duration: 0.75, ease: "expo.inOut" }, "<0.12")
      .add(heroIntro(), "<0.25")
      .set(".curtain", { display: "none" });
  }

  /* ── ANIMAÇÕES DE SCROLL ─────────────────────────── */
  function initScrollAnimations() {
    if (reducedMotion) {
      gsap.set(".reveal-line > span, .reveal-words", { y: 0, opacity: 1 });
      return;
    }

    // linhas que sobem
    $$(".reveal-line > span").forEach((el) => {
      if (el.closest(".hero")) return; // hero já animado no intro
      gsap.fromTo(el, { y: "112%" }, {
        y: 0, duration: 1.1, ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });

    // título "sobre" palavra por palavra
    $$(".reveal-words").forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.innerHTML = words.map((w) => {
        const isEm = false;
        return `<span class="w" style="display:inline-block;overflow:hidden;vertical-align:top;"><span class="wi" style="display:inline-block;will-change:transform;">${w}</span></span>`;
      }).join(" ");
      // re-marca <em> perdidos: pinta palavras-chave
      $$(".wi", el).forEach((wi) => {
        if (["sustentam", "resolvem"].some((k) => wi.textContent.includes(k))) wi.style.color = "var(--green)";
      });
      gsap.fromTo($$(".wi", el), { y: "110%" }, {
        y: 0, duration: 1, stagger: 0.035, ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 85%" },
      });
    });

    // chars do título de contato
    $$(".split-chars-scroll").forEach((el) => {
      const chars = splitChars(el);
      gsap.fromTo(chars, { y: "112%" }, {
        y: 0, duration: 1, stagger: 0.03, ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%" },
      });
    });

    // cartões em frames
    $$(".project-card").forEach((item, i) => {
      gsap.fromTo(item, { opacity: 0, y: 40 }, {
        opacity: 1, y: 0, duration: 0.9, delay: (i % 2) * 0.06, ease: "expo.out",
        scrollTrigger: { trigger: item, start: "top 92%" },
      });
    });

    $$(".github-repo").forEach((repo, i) => {
      gsap.fromTo(repo, { opacity: 0, x: 24 }, {
        opacity: 1, x: 0, duration: 0.7, delay: i * 0.06, ease: "expo.out",
        scrollTrigger: { trigger: repo, start: "top 94%" },
      });
    });

    // linhas de stack
    $$(".stack__row").forEach((row, i) => {
      gsap.fromTo(row, { opacity: 0, x: -24 }, {
        opacity: 1, x: 0, duration: 0.7, delay: (i % 5) * 0.05, ease: "expo.out",
        scrollTrigger: { trigger: row, start: "top 94%" },
      });
    });

    // experiência
    $$(".xp__item").forEach((item) => {
      gsap.fromTo(item, { opacity: 0, y: 36 }, {
        opacity: 1, y: 0, duration: 0.9, ease: "expo.out",
        scrollTrigger: { trigger: item, start: "top 90%" },
      });
    });

    // cabeçalhos de seção
    $$(".section__head").forEach((head) => {
      gsap.fromTo(head, { opacity: 0, y: 24 }, {
        opacity: 1, y: 0, duration: 0.8, ease: "expo.out",
        scrollTrigger: { trigger: head, start: "top 92%" },
      });
    });

    // contadores de estatísticas
    $$(".stat__num").forEach((el) => {
      const target = parseInt(el.dataset.count, 10);
      const pad = parseInt(el.dataset.pad || "0", 10);
      const obj = { v: 0 };
      gsap.to(obj, {
        v: target, duration: 1.6, ease: "power2.out",
        scrollTrigger: { trigger: el, start: "top 90%" },
        onUpdate() {
          let txt = String(Math.round(obj.v));
          if (pad) txt = txt.padStart(pad, "0");
          el.textContent = txt;
        },
      });
    });

    // parallax leve no hero
    gsap.to(".hero__content", {
      y: -60, opacity: 0.35, ease: "none",
      scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: true },
    });
  }

  /* ── CAMPO FLUIDO WEBGL (SIMULAÇÃO DE LÍQUIDO) ───── */
  function initFluidCursor() {
    if (!finePointer || reducedMotion) return;
    const canvas = $("#cursorFluid");
    const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, premultipliedAlpha: false });
    if (!gl || !gl.getExtension("EXT_color_buffer_float")) return;

    const config = {
      SIM_RESOLUTION: 128,
      DYE_RESOLUTION: 720,
      DENSITY_DISSIPATION: 2.2,
      VELOCITY_DISSIPATION: 0.4,
      PRESSURE: 0.8,
      PRESSURE_ITERATIONS: 20,
      CURL: 30,
      SPLAT_RADIUS: 0.22,
      SPLAT_FORCE: 6000,
    };

    const vertexSource = `#version 300 es
precision highp float;
layout(location = 0) in vec2 aPosition;
uniform vec2 texelSize;
out vec2 vUv;
out vec2 vL;
out vec2 vR;
out vec2 vT;
out vec2 vB;
void main () {
  vUv = aPosition * 0.5 + 0.5;
  vL = vUv - vec2(texelSize.x, 0.0);
  vR = vUv + vec2(texelSize.x, 0.0);
  vT = vUv + vec2(0.0, texelSize.y);
  vB = vUv - vec2(0.0, texelSize.y);
  gl_Position = vec4(aPosition, 0.0, 1.0);
}`;

    const copySource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
uniform sampler2D uTexture;
out vec4 fragColor;
void main () {
  fragColor = texture(uTexture, vUv);
}`;

    const clearSource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
uniform sampler2D uTexture;
uniform float value;
out vec4 fragColor;
void main () {
  fragColor = value * texture(uTexture, vUv);
}`;

    const splatSource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
uniform sampler2D uTarget;
uniform float aspectRatio;
uniform vec3 color;
uniform vec2 point;
uniform float radius;
out vec4 fragColor;
void main () {
  vec2 p = vUv - point.xy;
  p.x *= aspectRatio;
  vec3 splat = exp(-dot(p, p) / radius) * color;
  vec3 base = texture(uTarget, vUv).xyz;
  fragColor = vec4(base + splat, 1.0);
}`;

    const advectionSource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
uniform sampler2D uVelocity;
uniform sampler2D uSource;
uniform vec2 texelSize;
uniform float dt;
uniform float dissipation;
out vec4 fragColor;
void main () {
  vec2 velocity = texture(uVelocity, vUv).xy;
  vec2 coord = vUv - dt * velocity * texelSize;
  float decay = 1.0 + dissipation * dt;
  fragColor = texture(uSource, coord) / decay;
}`;

    const divergenceSource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main () {
  float L = texture(uVelocity, vL).x;
  float R = texture(uVelocity, vR).x;
  float T = texture(uVelocity, vT).y;
  float B = texture(uVelocity, vB).y;
  vec2 C = texture(uVelocity, vUv).xy;
  if (vL.x < 0.0) { L = -C.x; }
  if (vR.x > 1.0) { R = -C.x; }
  if (vT.y > 1.0) { T = -C.y; }
  if (vB.y < 0.0) { B = -C.y; }
  float div = 0.5 * (R - L + T - B);
  fragColor = vec4(div, 0.0, 0.0, 1.0);
}`;

    const curlSource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main () {
  float L = texture(uVelocity, vL).y;
  float R = texture(uVelocity, vR).y;
  float T = texture(uVelocity, vT).x;
  float B = texture(uVelocity, vB).x;
  float vorticity = R - L - T + B;
  fragColor = vec4(0.5 * vorticity, 0.0, 0.0, 1.0);
}`;

    const vorticitySource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uVelocity;
uniform sampler2D uCurl;
uniform float curlStrength;
uniform float dt;
out vec4 fragColor;
void main () {
  float L = texture(uCurl, vL).x;
  float R = texture(uCurl, vR).x;
  float T = texture(uCurl, vT).x;
  float B = texture(uCurl, vB).x;
  float C = texture(uCurl, vUv).x;
  vec2 force = 0.5 * vec2(abs(T) - abs(B), abs(R) - abs(L));
  force /= length(force) + 0.0001;
  force *= curlStrength * C;
  force.y *= -1.0;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity += force * dt;
  velocity = min(max(velocity, -1000.0), 1000.0);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

    const pressureSource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uDivergence;
out vec4 fragColor;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  float divergence = texture(uDivergence, vUv).x;
  float pressure = (L + R + B + T - divergence) * 0.25;
  fragColor = vec4(pressure, 0.0, 0.0, 1.0);
}`;

    const gradientSource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
in vec2 vL;
in vec2 vR;
in vec2 vT;
in vec2 vB;
uniform sampler2D uPressure;
uniform sampler2D uVelocity;
out vec4 fragColor;
void main () {
  float L = texture(uPressure, vL).x;
  float R = texture(uPressure, vR).x;
  float T = texture(uPressure, vT).x;
  float B = texture(uPressure, vB).x;
  vec2 velocity = texture(uVelocity, vUv).xy;
  velocity.xy -= vec2(R - L, T - B);
  fragColor = vec4(velocity, 0.0, 1.0);
}`;

    const displaySource = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 vUv;
uniform sampler2D uDye;
uniform vec2 texelSize;
uniform float uTime;
uniform float uHover;
out vec4 fragColor;
void main () {
  vec2 wobble = vec2(
    sin(vUv.y * 90.0 + uTime * 0.8),
    cos(vUv.x * 90.0 - uTime * 0.7)
  ) * 0.0015;
  float density = texture(uDye, vUv + wobble).r;
  float left = texture(uDye, vUv - vec2(texelSize.x, 0.0)).r;
  float right = texture(uDye, vUv + vec2(texelSize.x, 0.0)).r;
  float down = texture(uDye, vUv - vec2(0.0, texelSize.y)).r;
  float up = texture(uDye, vUv + vec2(0.0, texelSize.y)).r;

  vec2 grad = vec2(right - left, up - down);
  vec3 normal = normalize(vec3(-grad * 9.0, 0.4 + density));

  vec3 lightDir = normalize(vec3(-0.42, 0.55, 0.72));
  vec3 viewDir = vec3(0.0, 0.0, 1.0);
  vec3 halfDir = normalize(lightDir + viewDir);

  float diffuse = max(dot(normal, lightDir), 0.0);
  float specular = pow(max(dot(normal, halfDir), 0.0), 42.0);
  float sharpSpec = pow(max(dot(normal, halfDir), 0.0), 140.0);
  float fresnel = pow(1.0 - clamp(dot(normal, viewDir), 0.0, 1.0), 2.4);

  float body = smoothstep(0.035, 0.16, density);
  float aura = smoothstep(0.004, 0.04, density) * (1.0 - body);

  vec3 darkMetal = vec3(0.018, 0.03, 0.024);
  vec3 silver = vec3(0.46, 0.6, 0.48);
  vec3 green = vec3(0.29, 0.87, 0.51);

  vec3 color = mix(darkMetal, silver, clamp(diffuse * 0.9 + specular, 0.0, 1.0));
  color += green * density * 0.16;
  color += green * fresnel * (0.3 + uHover * 0.24);
  color += vec3(0.9) * sharpSpec * 0.45;
  color += green * aura * (0.62 + uHover * 0.3);

  float alpha = body * 0.5 + aura * 0.14;
  fragColor = vec4(color, clamp(alpha, 0.0, 0.55));
}`;

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        console.warn("Fluid shader:", gl.getShaderInfoLog(shader));
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    }

    function createProgram(source) {
      const program = gl.createProgram();
      const vertex = compile(gl.VERTEX_SHADER, vertexSource);
      const fragment = compile(gl.FRAGMENT_SHADER, source);
      if (!vertex || !fragment) return null;
      gl.attachShader(program, vertex);
      gl.attachShader(program, fragment);
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        console.warn("Fluid link:", gl.getProgramInfoLog(program));
        return null;
      }
      const uniforms = {};
      const total = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
      for (let i = 0; i < total; i++) {
        const name = gl.getActiveUniform(program, i).name;
        uniforms[name] = gl.getUniformLocation(program, name);
      }
      return {
        uniforms,
        bind() { gl.useProgram(program); },
      };
    }

    const copyProgram = createProgram(copySource);
    const clearProgram = createProgram(clearSource);
    const splatProgram = createProgram(splatSource);
    const advectionProgram = createProgram(advectionSource);
    const divergenceProgram = createProgram(divergenceSource);
    const curlProgram = createProgram(curlSource);
    const vorticityProgram = createProgram(vorticitySource);
    const pressureProgram = createProgram(pressureSource);
    const gradientProgram = createProgram(gradientSource);
    const displayProgram = createProgram(displaySource);
    if (!copyProgram || !clearProgram || !splatProgram || !advectionProgram ||
        !divergenceProgram || !curlProgram || !vorticityProgram || !pressureProgram ||
        !gradientProgram || !displayProgram) return;

    const quad = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    function blit(target) {
      if (!target) {
        gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      } else {
        gl.viewport(0, 0, target.width, target.height);
        gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
      }
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    function createFBO(width, height, filter) {
      gl.activeTexture(gl.TEXTURE0);
      const texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
      const fbo = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
      gl.viewport(0, 0, width, height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return {
        texture,
        fbo,
        width,
        height,
        texelSizeX: 1 / width,
        texelSizeY: 1 / height,
        attach(unit) {
          gl.activeTexture(gl.TEXTURE0 + unit);
          gl.bindTexture(gl.TEXTURE_2D, texture);
          return unit;
        },
      };
    }

    function createDoubleFBO(width, height, filter) {
      let front = createFBO(width, height, filter);
      let back = createFBO(width, height, filter);
      return {
        width,
        height,
        texelSizeX: front.texelSizeX,
        texelSizeY: front.texelSizeY,
        get read() { return front; },
        get write() { return back; },
        swap() {
          const temp = front;
          front = back;
          back = temp;
        },
      };
    }

    function getResolution(resolution) {
      let aspect = gl.drawingBufferWidth / gl.drawingBufferHeight;
      if (aspect < 1) aspect = 1 / aspect;
      const min = Math.round(resolution);
      const max = Math.round(resolution * aspect);
      return gl.drawingBufferWidth > gl.drawingBufferHeight
        ? { width: max, height: min }
        : { width: min, height: max };
    }

    let dye;
    let velocity;
    let divergence;
    let curl;
    let pressure;

    function initFramebuffers() {
      const simRes = getResolution(config.SIM_RESOLUTION);
      const dyeRes = getResolution(config.DYE_RESOLUTION);
      dye = createDoubleFBO(dyeRes.width, dyeRes.height, gl.LINEAR);
      velocity = createDoubleFBO(simRes.width, simRes.height, gl.LINEAR);
      divergence = createFBO(simRes.width, simRes.height, gl.NEAREST);
      curl = createFBO(simRes.width, simRes.height, gl.NEAREST);
      pressure = createDoubleFBO(simRes.width, simRes.height, gl.NEAREST);
    }

    function resizeCanvas() {
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(innerWidth * pixelRatio));
      canvas.height = Math.max(1, Math.floor(innerHeight * pixelRatio));
      initFramebuffers();
    }

    resizeCanvas();

    const pointer = {
      x: 0.5, y: 0.5,
      prevX: 0.5, prevY: 0.5,
      deltaX: 0, deltaY: 0,
      moved: false,
    };
    let targetHover = 0;
    let hoverSmooth = 0;
    let raf = 0;
    let lastTime = performance.now();
    let lastInteraction = 0;

    function correctDeltaX(delta) {
      const aspect = canvas.width / canvas.height;
      if (aspect < 1) delta *= aspect;
      return delta;
    }

    function correctDeltaY(delta) {
      const aspect = canvas.width / canvas.height;
      if (aspect > 1) delta /= aspect;
      return delta;
    }

    function correctRadius(radius) {
      const aspect = canvas.width / canvas.height;
      if (aspect > 1) radius *= aspect;
      return radius;
    }

    function splat(x, y, dx, dy) {
      splatProgram.bind();
      gl.uniform1i(splatProgram.uniforms.uTarget, velocity.read.attach(0));
      gl.uniform1f(splatProgram.uniforms.aspectRatio, canvas.width / canvas.height);
      gl.uniform2f(splatProgram.uniforms.point, x, y);
      gl.uniform3f(splatProgram.uniforms.color, dx, dy, 0);
      gl.uniform1f(splatProgram.uniforms.radius, correctRadius(config.SPLAT_RADIUS / 100));
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(splatProgram.uniforms.uTarget, dye.read.attach(0));
      gl.uniform3f(splatProgram.uniforms.color, 0.55, 0.55, 0.55);
      blit(dye.write);
      dye.swap();
    }

    function splatPointer() {
      const dx = pointer.deltaX * config.SPLAT_FORCE;
      const dy = pointer.deltaY * config.SPLAT_FORCE;
      splat(pointer.x, pointer.y, dx, dy);
    }

    function step(dt) {
      gl.disable(gl.BLEND);

      curlProgram.bind();
      gl.uniform2f(curlProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(curlProgram.uniforms.uVelocity, velocity.read.attach(0));
      blit(curl);

      vorticityProgram.bind();
      gl.uniform2f(vorticityProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(vorticityProgram.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(vorticityProgram.uniforms.uCurl, curl.attach(1));
      gl.uniform1f(vorticityProgram.uniforms.curlStrength, config.CURL);
      gl.uniform1f(vorticityProgram.uniforms.dt, dt);
      blit(velocity.write);
      velocity.swap();

      divergenceProgram.bind();
      gl.uniform2f(divergenceProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(divergenceProgram.uniforms.uVelocity, velocity.read.attach(0));
      blit(divergence);

      clearProgram.bind();
      gl.uniform1i(clearProgram.uniforms.uTexture, pressure.read.attach(0));
      gl.uniform1f(clearProgram.uniforms.value, config.PRESSURE);
      blit(pressure.write);
      pressure.swap();

      pressureProgram.bind();
      gl.uniform2f(pressureProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(pressureProgram.uniforms.uDivergence, divergence.attach(0));
      for (let i = 0; i < config.PRESSURE_ITERATIONS; i++) {
        gl.uniform1i(pressureProgram.uniforms.uPressure, pressure.read.attach(1));
        blit(pressure.write);
        pressure.swap();
      }

      gradientProgram.bind();
      gl.uniform2f(gradientProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(gradientProgram.uniforms.uPressure, pressure.read.attach(0));
      gl.uniform1i(gradientProgram.uniforms.uVelocity, velocity.read.attach(1));
      blit(velocity.write);
      velocity.swap();

      advectionProgram.bind();
      gl.uniform2f(advectionProgram.uniforms.texelSize, velocity.texelSizeX, velocity.texelSizeY);
      gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectionProgram.uniforms.uSource, velocity.read.attach(0));
      gl.uniform1f(advectionProgram.uniforms.dt, dt);
      gl.uniform1f(advectionProgram.uniforms.dissipation, config.VELOCITY_DISSIPATION);
      blit(velocity.write);
      velocity.swap();

      gl.uniform1i(advectionProgram.uniforms.uVelocity, velocity.read.attach(0));
      gl.uniform1i(advectionProgram.uniforms.uSource, dye.read.attach(1));
      gl.uniform1f(advectionProgram.uniforms.dissipation, config.DENSITY_DISSIPATION);
      blit(dye.write);
      dye.swap();
    }

    function render(timestamp) {
      raf = 0;
      const now = performance.now();
      const dt = Math.min((now - lastTime) / 1000, 1 / 60);
      lastTime = now;

      if (pointer.moved) {
        splatPointer();
        pointer.moved = false;
        lastInteraction = now;
      }

      hoverSmooth = lerp(hoverSmooth, targetHover, 0.08);
      step(dt);

      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      displayProgram.bind();
      gl.uniform2f(displayProgram.uniforms.texelSize, dye.texelSizeX, dye.texelSizeY);
      gl.uniform1i(displayProgram.uniforms.uDye, dye.read.attach(0));
      gl.uniform1f(displayProgram.uniforms.uTime, timestamp * 0.001);
      gl.uniform1f(displayProgram.uniforms.uHover, hoverSmooth);
      blit(null);

      if (!document.hidden && now - lastInteraction < 6500) schedule();
    }

    function schedule() {
      if (!raf) raf = requestAnimationFrame(render);
    }

    window.addEventListener("pointermove", (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = 1 - (event.clientY - rect.top) / rect.height;
      pointer.prevX = pointer.x;
      pointer.prevY = pointer.y;
      pointer.x = x;
      pointer.y = y;
      pointer.deltaX = correctDeltaX(pointer.x - pointer.prevX);
      pointer.deltaY = correctDeltaY(pointer.y - pointer.prevY);
      pointer.moved = Math.abs(pointer.deltaX) > 0 || Math.abs(pointer.deltaY) > 0;
      targetHover = event.target.closest(".glsl-hover") ? 1 : 0;
      schedule();
    }, { passive: true });

    document.addEventListener("pointerover", (event) => {
      targetHover = event.target.closest(".glsl-hover") ? 1 : 0;
      schedule();
    }, { passive: true });

    document.documentElement.addEventListener("pointerleave", () => {
      targetHover = 0;
    });

    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeCanvas();
        schedule();
      }, 150);
    });
  }

  initFluidCursor();

  /* ── REAÇÕES DOS ELEMENTOS AO RASTRO ─────────────── */
  function initFluidReactions() {
    if (!finePointer || reducedMotion) return;

    const selector = ".project-card, .stack__row, .xp__item, .github__profile, .github-repo, .contact__email, .contact__socials a, .footer__top, .about__title";
    const RADIUS = 260;
    let items = [];
    let rects = [];
    let frame = 0;
    let pointerX = -9999;
    let pointerY = -9999;

    function measure() {
      rects = items.map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          el,
          left: rect.left,
          top: rect.top,
          right: rect.right,
          bottom: rect.bottom,
          width: rect.width,
          height: rect.height,
        };
      });
    }

    function collect() {
      items = $$(selector);
      items.forEach((el) => el.classList.add("fluid-reactive"));
      measure();
    }

    function update() {
      frame = 0;
      for (const rect of rects) {
        const nearestX = Math.max(rect.left, Math.min(pointerX, rect.right));
        const nearestY = Math.max(rect.top, Math.min(pointerY, rect.bottom));
        const dx = pointerX - nearestX;
        const dy = pointerY - nearestY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const raw = Math.max(0, 1 - distance / RADIUS);
        const intensity = raw * raw * (3 - 2 * raw);
        const fx = rect.width ? ((pointerX - rect.left) / rect.width) * 100 : 50;
        const fy = rect.height ? ((pointerY - rect.top) / rect.height) * 100 : 50;
        rect.el.style.setProperty("--fluid", intensity.toFixed(3));
        rect.el.style.setProperty("--fx", `${fx.toFixed(1)}%`);
        rect.el.style.setProperty("--fy", `${fy.toFixed(1)}%`);
      }
    }

    function requestUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    window.addEventListener("pointermove", (event) => {
      pointerX = event.clientX;
      pointerY = event.clientY;
      requestUpdate();
    }, { passive: true });

    document.documentElement.addEventListener("pointerleave", () => {
      pointerX = -9999;
      pointerY = -9999;
      requestUpdate();
    });

    window.addEventListener("scroll", () => {
      measure();
      requestUpdate();
    }, { passive: true });

    window.addEventListener("resize", () => {
      measure();
      requestUpdate();
    }, { passive: true });

    window.setInterval(collect, 1600);
    collect();
  }

  initFluidReactions();

  /* ── TILT 3D DOS PROJETOS ────────────────────────── */
  function initProjectTilt() {
    if (!finePointer || reducedMotion) return;

    $$(".project-card").forEach((card) => {
      const browser = $(".project-browser", card);
      if (!browser) return;
      let frame = 0;

      const reset = () => {
        browser.style.setProperty("--tilt-x", "0deg");
        browser.style.setProperty("--tilt-y", "0deg");
        browser.style.setProperty("--glow-x", "50%");
        browser.style.setProperty("--glow-y", "50%");
      };

      card.addEventListener("pointermove", (event) => {
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const rect = card.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width - 0.5;
          const y = (event.clientY - rect.top) / rect.height - 0.5;
          browser.style.setProperty("--tilt-x", `${(-y * 2.6).toFixed(2)}deg`);
          browser.style.setProperty("--tilt-y", `${(x * 2.6).toFixed(2)}deg`);
          browser.style.setProperty("--glow-x", `${((x + 0.5) * 100).toFixed(1)}%`);
          browser.style.setProperty("--glow-y", `${((y + 0.5) * 100).toFixed(1)}%`);
        });
      }, { passive: true });

      card.addEventListener("pointerleave", reset);
      card.addEventListener("blur", reset, true);
    });
  }
  initProjectTilt();

  /* ── FRAME / CASE VIEWER ─────────────────────────── */
  const projectViewer = $("#projectViewer");
  const viewerDialog = $(".project-viewer__dialog", projectViewer);
  const viewerFrame = $("#projectViewerFrame");
  const viewerTitle = $("#projectViewerTitle");
  const viewerDescription = $("#projectViewerDescription");
  const viewerStack = $("#projectViewerStack");
  const viewerVisibility = $("#projectViewerVisibility");
  const viewerActions = $("#projectViewerActions");
  let lastFocusedElement = null;

  function closeProjectViewer() {
    if (!projectViewer.classList.contains("is-open")) return;
    projectViewer.classList.remove("is-open");
    projectViewer.setAttribute("aria-hidden", "true");
    document.body.classList.remove("viewer-open");
    lenis && lenis.start();
    lastFocusedElement?.focus();
  }

  function openProjectViewer(card, trigger) {
    lastFocusedElement = trigger;
    viewerTitle.textContent = card.dataset.title;
    viewerDescription.textContent = card.dataset.description;
    viewerStack.textContent = card.dataset.stack;
    viewerVisibility.textContent = card.dataset.visibility === "PRIVADO" ? "PRIVADO · CASE SOB SOLICITAÇÃO" : "CÓDIGO ABERTO";
    viewerFrame.replaceChildren($(".project-browser", card).cloneNode(true));
    viewerActions.replaceChildren();

    const isPrivate = card.dataset.visibility === "PRIVADO";
    const actions = isPrivate
      ? [{ label: "SOLICITAR APRESENTAÇÃO ↗", href: `mailto:nicodiottodev@gmail.com?subject=${encodeURIComponent(`${card.dataset.title} — case privado`)}`, primary: true }]
      : [
          card.dataset.live ? { label: "ABRIR DEMO ↗", href: card.dataset.live, primary: true } : null,
          card.dataset.code ? { label: "VER CÓDIGO ↗", href: card.dataset.code } : null,
        ].filter(Boolean);

    actions.forEach((action) => {
      const link = document.createElement("a");
      link.href = action.href;
      link.target = action.href.startsWith("mailto:") ? "_self" : "_blank";
      if (link.target === "_blank") link.rel = "noopener";
      link.textContent = action.label;
      if (action.primary) link.classList.add("is-primary");
      viewerActions.append(link);
    });

    projectViewer.classList.add("is-open");
    projectViewer.setAttribute("aria-hidden", "false");
    document.body.classList.add("viewer-open");
    lenis && lenis.stop();
    window.setTimeout(() => viewerDialog.focus(), 20);
  }

  $$(".project-open").forEach((button) => {
    button.addEventListener("click", () => openProjectViewer(button.closest(".project-card"), button));
  });
  $$('[data-close-project]').forEach((button) => button.addEventListener("click", closeProjectViewer));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeProjectViewer();
  });

  /* ── GITHUB AO VIVO (API PÚBLICA) ────────────────── */
  async function loadGitHubProfile() {
    const sync = $("#githubSync");
    try {
      const headers = { Accept: "application/vnd.github+json" };
      const [profileResponse, reposResponse] = await Promise.all([
        fetch("https://api.github.com/users/Diottodev", { headers }),
        fetch("https://api.github.com/users/Diottodev/repos?per_page=100&sort=updated", { headers }),
      ]);
      if (!profileResponse.ok || !reposResponse.ok) throw new Error("API indisponível");
      const [profile, repos] = await Promise.all([profileResponse.json(), reposResponse.json()]);
      $("#githubRepoCount").textContent = profile.public_repos;
      $("#githubFollowers").textContent = profile.followers;
      $("#githubStars").textContent = repos.reduce((sum, repo) => sum + repo.stargazers_count, 0);

      const picks = ["runic", "smart-food", "zenithly-ui"];
      const featured = picks.map((name) => repos.find((repo) => repo.name === name)).filter(Boolean);
      if (featured.length) {
        $("#githubRepos").replaceChildren(...featured.map((repo) => {
          const link = document.createElement("a");
          link.className = "github-repo";
          link.href = repo.html_url;
          link.target = "_blank";
          link.rel = "noopener";
          const copy = document.createElement("span");
          const name = document.createElement("b");
          const description = document.createElement("small");
          const stars = document.createElement("i");
          name.textContent = repo.name;
          description.textContent = repo.description || `Projeto público em ${repo.language || "desenvolvimento"}.`;
          stars.className = "mono";
          stars.textContent = `★ ${repo.stargazers_count}`;
          copy.append(name, description);
          link.append(copy, stars);
          return link;
        }));
      }
      sync.textContent = "ATUALIZADO AGORA · API PÚBLICA DO GITHUB";
    } catch {
      sync.textContent = "DADOS DO GITHUB · EXIBINDO ÚLTIMO SNAPSHOT";
    }
  }
  loadGitHubProfile();

  /* ── MAGNÉTICO ───────────────────────────────────── */
  if (finePointer && !reducedMotion) {
    $$(".magnetic").forEach((el) => {
      const strength = 0.35;
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        const x = e.clientX - r.left - r.width / 2;
        const y = e.clientY - r.top - r.height / 2;
        gsap.to(el, { x: x * strength, y: y * strength, duration: 0.4, ease: "power3.out" });
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ── COPIAR EMAIL ────────────────────────────────── */
  const copyBtn = $("#copyEmail");
  const copyLabel = $("#copyLabel");
  copyBtn.addEventListener("click", async () => {
    const email = "nicodiottodev@gmail.com";
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = email;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    copyLabel.textContent = "✓ COPIADO";
    copyBtn.style.borderColor = "var(--green)";
    setTimeout(() => {
      copyLabel.textContent = "COPIAR";
      copyBtn.style.borderColor = "";
    }, 2200);
  });

  /* ── RELÓGIO LOCAL (Brasília) ────────────────────── */
  const timeEl = $("#localTime");
  const fmt = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit", minute: "2-digit", second: "2-digit",
    timeZone: "America/Sao_Paulo",
  });
  const tick = () => (timeEl.textContent = fmt.format(new Date()));
  tick();
  setInterval(tick, 1000);

  /* ── MENU MOBILE ─────────────────────────────────── */
  const menuToggle = $(".header__toggle");
  const mobileMenu = $("#mobileMenu");
  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    mobileMenu.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    mobileMenu.setAttribute("aria-hidden", String(!open));
    document.body.classList.toggle("menu-open", open);
    if (lenis) open ? lenis.stop() : lenis.start();
  };
  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener("click", () => setMenu(!mobileMenu.classList.contains("is-open")));
    $$(".mobile-menu__nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") setMenu(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 760) setMenu(false);
    });
  }

  /* ── NAV / VOLTAR AO TOPO ────────────────────────── */
  $("#backToTop").addEventListener("click", () => scrollTo(0));
  $$('.header__nav a, .mobile-menu__nav a, .header__logo').forEach((a) => {
    a.addEventListener("click", (e) => {
      const href = a.getAttribute("href");
      if (href && href.startsWith("#")) {
        e.preventDefault();
        const target = href === "#top" ? 0 : $(href);
        if (target !== null) scrollTo(target);
      }
    });
  });

  /* ── split inicial dos chars do hero ─────────────── */
  $$(".split-chars").forEach((el) => splitChars(el));

  /* go */
  runPreloader();
})();
