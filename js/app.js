/* ./pitpar/js/app.js */
import { navigate } from "./router.js";
import { albums } from "./songs.js";
import { initPlayer, playSongByIndex } from "./player/player.js";
import { setupForm } from "./form.js";
import { setupMenu } from "./menu.js";
import { renderAlbums as renderAlbumsMusica } from "./musica.js";
import { renderFriends, initFriendsModal } from "./friends.js";

// Inicializar navegación
window.navigate = navigate;
const initialSection = location.hash.replace("#", "") || "home";
navigate(initialSection, false);

// Inicializar menú hamburguesa (incluye el clic en el logo → inicio)
setupMenu();

// Inicializar reproductor
const songs = albums.flatMap(album => (album.songs || []).map(song => ({
  ...song,
  folder: album.folder,
  cover: album.cover
})));

initPlayer(songs);

window.playSongByIndex = playSongByIndex;

document.addEventListener("click", (e) => {
  const show = e.target.closest(".show");
  if (!show) return;

  show.classList.toggle("open");
});

// =========================
// CONTADOR DE VISITAS (Cloudflare Worker + D1)
// =========================
// Cada navegador guarda un ID aleatorio. Se envía al Worker, que lo anota
// una sola vez y devuelve el total. No se guarda IP ni datos personales.
const WORKER_URL = "https://contador-visitas.piter-parque2002.workers.dev/"; // <-- CAMBIA ESTO

function getVisitorId() {
  try {
    let id = localStorage.getItem("pp_visitor_id");
    if (!id) {
      id = (window.crypto && crypto.randomUUID)
        ? crypto.randomUUID()
        : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
      localStorage.setItem("pp_visitor_id", id);
    }
    return id;
  } catch (e) {
    return null; // sin localStorage (modo restringido): solo se consulta el total
  }
}

function loadVisitCounter() {
  const el = document.getElementById("gc-counter");
  const box = document.getElementById("visit-counter");
  if (!el) return;

  const CACHE_KEY = "pp_visit_total";
  let shown = false;

  const show = (n) => {
    el.textContent = "👁️ " + n + " visitas";
    if (box) box.style.display = "";
    shown = true;
  };

  // Último valor conocido mientras carga
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) show(cached);
  } catch (e) {}

  const id = getVisitorId();
  const options = id
    ? {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id })
      }
    : { method: "GET" };

  fetch(WORKER_URL, options)
    .then(res => {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(data => {
      if (typeof data.total !== "number") throw new Error("Respuesta sin 'total'");
      const total = data.total.toLocaleString("es");
      show(total);
      try { localStorage.setItem(CACHE_KEY, total); } catch (e) {}
    })
    .catch(err => {
      console.warn("Contador de visitas no disponible:", err);
      if (!shown && box) box.style.display = "none";
    });
}
loadVisitCounter();

window.addEventListener("popstate", (event) => {
  const section = event.state?.section || location.hash.replace("#", "") || "home";
  navigate(section, false);
});

// Render inicial
renderAlbumsMusica();
renderFriends();
initFriendsModal();

// Formularios
setupForm("contact-form", "form-status", "submit-btn");           // sugerencias
setupForm("contact-form-main", "form-status-main", "submit-btn-main"); // contacto