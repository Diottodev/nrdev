// A abertura não depende das bibliotecas de animação carregadas no fim da página.
(() => {
  "use strict";
  const intro = document.getElementById("preloader");
  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || location.hash || performance.getEntriesByType("navigation")[0]?.type === "back_forward") {
    intro.remove();
    return;
  }

  const word = document.getElementById("preloaderWord");
  const count = document.getElementById("preloaderCount");
  const status = document.getElementById("preloaderStatus");
  const bar = document.getElementById("preloaderBar");
  const greetings = ["OLÁ", "TUDO BEM?", "BOAS-VINDAS"];
  const messages = ["RIO GRANDE DO SUL", "INTERFACES", "APIs", "INTEGRAÇÕES", "PROJETOS"];
  const start = performance.now();
  let frame, exitTimer, revealTimer;
  const events = new AbortController();
  const reveal = () => {
    if (!document.body.hasAttribute("data-loading")) return;
    document.body.removeAttribute("data-loading");
    document.dispatchEvent(new Event("portfolio:reveal"));
  };

  function finish() {
    events.abort();
    window.cancelAnimationFrame(frame);
    clearTimeout(exitTimer);
    clearTimeout(revealTimer);
    clearTimeout(fallback);
    intro.remove();
    reveal();
  }

  function update(now) {
    const t = Math.max(0, Math.min((now - start) / 1250, 1));
    const progress = t * t * (3 - 2 * t);
    const value = Math.floor(progress * 100);
    word.textContent = greetings[Math.min(Math.floor(t * greetings.length), greetings.length - 1)];
    status.textContent = messages[value === 100 ? 4 : Math.floor(value / 25)];
    count.textContent = String(value);
    bar.style.transform = "scaleX(" + progress + ")";
    if (t < 1) {
      frame = requestAnimationFrame(update);
      return;
    }
    exitTimer = setTimeout(() => {
      intro.classList.add("is-leaving");
      revealTimer = setTimeout(reveal, 380);
      exitTimer = setTimeout(finish, 830);
    }, 160);
  }

  const fallback = setTimeout(finish, 2600);
  const options = { signal: events.signal, passive: true };
  intro.addEventListener("click", finish, options);
  window.addEventListener("wheel", finish, options);
  window.addEventListener("touchmove", finish, options);
  window.addEventListener("keydown", finish, options);
  window.addEventListener("pagehide", finish, options);
  motion.addEventListener("change", finish, options);
  document.body.setAttribute("data-loading", "");
  intro.hidden = false;
  frame = requestAnimationFrame(update);
})();
