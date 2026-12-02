(() => {
  const root = document.documentElement;
  const english = root.lang === "en";
  const t = (es, en) => (english ? en : es);
  const nav = document.getElementById("nav");
  const themeBtn = document.getElementById("themeBtn");
  const menuBtn = document.getElementById("menuBtn");
  const links = document.getElementById("navLinks");

  // Tema: oscuro por defecto, claro si el visitante lo eligió
  themeBtn?.addEventListener("click", () => {
    const light = root.dataset.theme !== "light";
    if (light) root.dataset.theme = "light"; else delete root.dataset.theme;
    try { localStorage.setItem("ph-theme", light ? "light" : "dark"); } catch { /* sigue activo en esta página */ }
  });

  // Menú en móvil
  const setMenu = (open) => {
    links.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? t("Cerrar menú", "Close menu") : t("Abrir menú", "Open menu"));
  };
  menuBtn?.addEventListener("click", () => setMenu(!links.classList.contains("open")));
  links?.addEventListener("click", (e) => { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && links?.classList.contains("open")) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia("(max-width: 900px)").addEventListener("change", () => setMenu(false));

  const onScroll = () => nav?.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Copiar al portapapeles
  const status = Object.assign(document.createElement("p"), { className: "sr-only" });
  status.setAttribute("role", "status");
  document.body.append(status);
  const copyText = async (text) => {
    try { await navigator.clipboard.writeText(text); return true; } catch {
      const field = Object.assign(document.createElement("textarea"), { value: text, className: "sr-only" });
      document.body.append(field);
      field.select();
      try { return document.execCommand("copy"); } catch { return false; } finally { field.remove(); }
    }
  };
  document.querySelectorAll("button[data-copy]").forEach((button) => {
    const label = button.textContent;
    let timer;
    button.addEventListener("click", async () => {
      clearTimeout(timer);
      const ok = await copyText(button.dataset.copy);
      button.classList.toggle("done", ok);
      button.textContent = ok ? t("Copiado", "Copied") : label;
      status.textContent = ok ? t("Copiado al portapapeles.", "Copied to clipboard.") : t("No se pudo copiar.", "Could not copy.");
      timer = setTimeout(() => { button.textContent = label; button.classList.remove("done"); }, 1600);
    });
  });

  // Aparición al hacer scroll (y gráficos que crecen)
  if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    root.classList.add("motion");
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("in");
        io.unobserve(entry.target);
      }
    }, { threshold: 0.15 });
    document.querySelectorAll(".reveal, .chart, .term, .diagram").forEach((el) => io.observe(el));
  }

  // Índice de la guía: marca el apartado que se está leyendo
  const toc = document.querySelector(".toc");
  if (toc && "IntersectionObserver" in window) {
    const items = new Map([...toc.querySelectorAll("a")].map((a) => [a.hash.slice(1), a]));
    const spy = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        items.forEach((a) => a.classList.remove("on"));
        items.get(entry.target.id)?.classList.add("on");
      }
    }, { rootMargin: "-60px 0px -60% 0px" });
    items.forEach((_, id) => { const h = document.getElementById(id); if (h) spy.observe(h); });
  }
})();
