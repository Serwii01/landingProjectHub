(() => {
  const root = document.documentElement;
  const english = root.lang === "en";
  const nav = document.getElementById("nav");
  const themeBtn = document.getElementById("themeBtn");
  const menuBtn = document.getElementById("menuBtn");
  const links = document.getElementById("navLinks");

  try {
    const theme = localStorage.getItem("ph-theme");
    if (theme === "light" || theme === "dark") root.dataset.theme = theme;
  } catch { /* el tema del sistema sigue disponible */ }

  themeBtn.addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("ph-theme", root.dataset.theme); } catch { /* el tema sigue activo en esta página */ }
  });

  function setMenu(open) {
    links.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", english ? (open ? "Close menu" : "Open menu") : (open ? "Cerrar menú" : "Abrir menú"));
  }

  nav.classList.add("enhanced");
  menuBtn.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && links.classList.contains("open")) {
      setMenu(false);
      menuBtn.focus();
    }
  });
  matchMedia("(max-width: 1180px)").addEventListener("change", () => setMenu(false));

  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("role", "status");
  document.body.append(status);
  const timers = new WeakMap();

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      const field = document.createElement("textarea");
      field.value = text;
      field.className = "sr-only";
      field.setAttribute("readonly", "");
      field.setAttribute("aria-hidden", "true");
      document.body.append(field);
      field.select();
      try { return document.execCommand("copy"); }
      catch { return false; }
      finally { field.remove(); }
    }
  }

  document.querySelectorAll("button[data-copy]").forEach((button) => {
    const label = button.textContent;
    button.addEventListener("click", async () => {
      clearTimeout(timers.get(button));
      const copied = await copyText(button.dataset.copy);
      button.focus({ preventScroll: true });
      button.classList.toggle("done", copied);
      button.textContent = copied ? (english ? "Copied" : "Copiado") : label;
      status.textContent = copied
        ? (english ? "Copied to clipboard." : "Copiado al portapapeles.")
        : (english ? "Could not copy. Select the text to copy it manually." : "No se pudo copiar. Selecciona el texto para copiarlo manualmente.");
      timers.set(button, setTimeout(() => {
        button.textContent = label;
        button.classList.remove("done");
      }, 1600));
    });
  });
  root.classList.add("interactive");

  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("motion");
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        observer.unobserve(entry.target);
      }
    });
    document.querySelectorAll(".reveal").forEach((section) => observer.observe(section));
  }
})();
