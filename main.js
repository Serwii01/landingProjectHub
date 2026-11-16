(() => {
  // Tema: se recuerda en este navegador si se puede
  const root = document.documentElement;
  try { const t = localStorage.getItem("ph-theme"); if (t) root.dataset.theme = t; } catch {}
  document.getElementById("themeBtn").addEventListener("click", () => {
    const oscuro = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = oscuro ? "light" : "dark";
    try { localStorage.setItem("ph-theme", root.dataset.theme); } catch {}
  });

  // Menú en móvil
  const menuBtn = document.getElementById("menuBtn"), links = document.getElementById("navLinks");
  menuBtn.addEventListener("click", () => { const open = links.classList.toggle("open"); menuBtn.setAttribute("aria-expanded", open); });
  links.addEventListener("click", (e) => { if (e.target.tagName === "A") { links.classList.remove("open"); menuBtn.setAttribute("aria-expanded", "false"); } });

  // Borde de la barra al desplazarse
  const nav = document.getElementById("nav");
  const onScroll = () => nav.classList.toggle("scrolled", scrollY > 8);
  addEventListener("scroll", onScroll, { passive: true }); onScroll();

  // Copiar
  document.querySelectorAll(".copy").forEach((b) => b.addEventListener("click", async () => {
    const texto = b.dataset.copy;
    try { await navigator.clipboard.writeText(texto); }
    catch { const t = document.createElement("textarea"); t.value = texto; document.body.append(t); t.select(); document.execCommand("copy"); t.remove(); }
    const antes = b.textContent; b.textContent = document.documentElement.lang === "en" ? "Copied" : "Copiado"; b.classList.add("done");
    setTimeout(() => { b.textContent = antes; b.classList.remove("done"); }, 1600);
  }));

  // Aparición al entrar en pantalla y barras de ahorro
  const io = "IntersectionObserver" in window ? new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) {
      e.target.classList.add("in");
      e.target.querySelectorAll(".bar span").forEach((s) => (s.style.width = s.dataset.w + "%"));
      io.unobserve(e.target);
    }
  }, { threshold: 0.12 }) : null;
  document.querySelectorAll(".reveal").forEach((el) => {
    if (io) io.observe(el);
    else { el.classList.add("in"); el.querySelectorAll(".bar span").forEach((s) => (s.style.width = s.dataset.w + "%")); }
  });
})();
