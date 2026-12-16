/* ./pitpar/js/menu.js */

// =========================
// BOTÓN DE MODO CLARO / OSCURO (va en la barra de navegación)
// =========================
function setupThemeToggle() {
  const navTop = document.getElementById("nav-top");
  const menuToggle = document.getElementById("menu-toggle");
  if (!navTop) return;

  const root = document.documentElement;
  const btn = document.createElement("button");
  btn.id = "theme-toggle";
  btn.type = "button";

  function apply(theme) {
    const light = theme === "light";
    if (light) root.setAttribute("data-theme", "light");
    else root.removeAttribute("data-theme");

    // Muestra el icono del modo al que se va a cambiar
    btn.textContent = light ? "🌙" : "☀️";
    const label = light ? "Cambiar a modo oscuro" : "Cambiar a modo claro";
    btn.setAttribute("aria-label", label);
    btn.title = label;
  }

  let saved = null;
  try { saved = localStorage.getItem("pp_theme"); } catch (e) {}
  apply(saved === "light" ? "light" : "dark");

  btn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    apply(next);
    try { localStorage.setItem("pp_theme", next); } catch (e) {}
  });

  // En móvil queda junto a la hamburguesa; en escritorio, al final de la barra
  navTop.insertBefore(btn, menuToggle);
}

// =========================
// MENÚ HAMBURGUESA
// =========================
export function setupMenu() {
  setupThemeToggle();

  const navLinks = document.getElementById("nav-links");
  const menuToggle = document.getElementById("menu-toggle");
  const logo = document.getElementById("logoNavBar");

  if (!navLinks || !menuToggle) return;

  // Accesibilidad del botón hamburguesa
  menuToggle.setAttribute("aria-controls", "nav-links");
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Abrir menú");

  function setOpen(open) {
    navLinks.classList.toggle("active", open);
    document.body.classList.toggle("menu-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
  }

  // Abrir / cerrar con el botón
  menuToggle.addEventListener("click", () => {
    setOpen(!navLinks.classList.contains("active"));
  });

  // Cerrar al elegir una sección
  navLinks.querySelectorAll("button").forEach(btn => {
    btn.addEventListener("click", () => setOpen(false));
  });

  // Cerrar al tocar el fondo vacío del menú
  navLinks.addEventListener("click", (e) => {
    if (e.target === navLinks) setOpen(false);
  });

  // El logo lleva al inicio
  if (logo) {
    logo.addEventListener("click", () => {
      setOpen(false);
      if (window.navigate) window.navigate("home");
    });
  }

  // Cerrar con Escape
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setOpen(false);
  });

  // Si se agranda la pantalla (girar el móvil, etc.) se limpia el estado
  window.matchMedia("(min-width: 769px)").addEventListener("change", (e) => {
    if (e.matches) setOpen(false);
  });
}