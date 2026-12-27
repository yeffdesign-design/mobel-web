const WHATSAPP_NUM = "584220117738";
const IG_POSTS = [
  { tipo: "Proyecto real", tema: "Diseño de mobiliario instalado en Valencia, Carabobo", url: "https://www.instagram.com/p/Dg01oqnFtsr/" },
  { tipo: "Reel", tema: "Crea tu centro de entretenimiento 100% a tu gusto", url: "https://www.instagram.com/reel/DffvknjKgWZ/" },
  { tipo: "Carrusel", tema: "Modelo Essenzza: wallpanel gris claro + mueble flotante gris oscuro", url: "https://www.instagram.com/p/DeXhlkzlufT/" },
  { tipo: "Reel", tema: "Cocinas modernas de alta gama a la medida", url: "https://www.instagram.com/reel/DdXg__aKO5K/" },
  { tipo: "Reel", tema: "Detalles de fabricación y acabados möbel", url: "https://www.instagram.com/reel/Dc62pBJq0bs/" }
];

let CATALOG = { modelos: [], colores: [] };
let activeCategory = "todos";
let showAllModels = false;

function classifyModel(m) {
  const txt = `${m.nombre || ""} ${m.descripcion || ""}`.toLowerCase();
  if (txt.includes("cocina") || txt.includes("alacena") || txt.includes("barra")) return "cocina";
  if (txt.includes("pared completa") || txt.includes("modular") || txt.includes("torre")) return "pared";
  if (txt.includes("led") || txt.includes("alistonado") || txt.includes("panel")) return "led";
  return "flotante";
}

function waUrl(message) {
  return `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(message)}`;
}

function updateQuote() {
  const selModel = document.getElementById("qModel");
  const selColor = document.getElementById("qColor");
  const widthInput = document.getElementById("qWidth");
  const cityInput = document.getElementById("qCity");

  const model = CATALOG.modelos.find((x) => x.id === selModel.value) || CATALOG.modelos[0];
  if (!model) return;

  const width = Math.max(1.0, Math.min(8.0, parseFloat(widthInput.value) || 2.2));
  const rate = Number(model.precio_por_metro || 250);
  const total = Math.round(width * rate);

  document.getElementById("qImg").src = `./assets/catalogo/${model.imagen}`;
  document.getElementById("qImg").alt = model.nombre;
  document.getElementById("qName").textContent = `${model.id} · ${model.nombre.replace(/\s*\(Referencia\)\s*/i, "")}`;
  document.getElementById("qDesc").textContent = model.descripcion || "";
  document.getElementById("qTotal").textContent = `$${total} USD (ref.)`;

  const colorName = selColor.value || "Por definir";
  const city = cityInput.value || "Valencia, Carabobo";
  const msg = `Hola möbel, me interesa el diseño ${model.id} para un espacio de ${width.toFixed(2)} m de ancho, acabado ${colorName}, instalación en ${city}. ¿Podemos confirmar detalles y medidas?`;
  document.getElementById("qWaBtn").href = waUrl(msg);
}

function renderCatalog() {
  const grid = document.getElementById("catalogGrid");
  const filtered = CATALOG.modelos.filter((m) => activeCategory === "todos" || classifyModel(m) === activeCategory);
  const visible = showAllModels ? filtered : filtered.slice(0, 12);

  grid.innerHTML = visible
    .map((m) => {
      const cleanTitle = (m.nombre || m.id).replace(/\s*\(Referencia\)\s*/i, "");
      const quoteMsg = `Hola möbel, quiero cotizar el diseño ${m.id} (${cleanTitle}) para mi espacio.`;
      return `
        <article class="model-card">
          <img src="./assets/catalogo/${m.imagen}" alt="${cleanTitle}" loading="lazy" onclick="openLightbox('${m.id}')" />
          <div class="model-body">
            <span class="model-id">${m.id}</span>
            <h3 class="model-title">${cleanTitle}</h3>
            <p class="model-meta">${m.medidas_ref || "100% a la medida de tu espacio"}</p>
            <div class="model-actions">
              <button type="button" class="btn btn-outline btn-sm" onclick="selectForQuote('${m.id}')">Calcular medida</button>
              <a class="btn btn-wa btn-sm" target="_blank" rel="noopener" href="${waUrl(quoteMsg)}">Cotizar</a>
            </div>
          </div>
        </article>`;
    })
    .join("");

  const moreBtn = document.getElementById("showMoreBtn");
  if (filtered.length > 12 && !showAllModels) {
    moreBtn.hidden = false;
    moreBtn.textContent = `Ver todos los diseños (${filtered.length})`;
  } else {
    moreBtn.hidden = true;
  }
}

function renderColors() {
  const wrap = document.getElementById("swatchGrid");
  const selColor = document.getElementById("qColor");
  wrap.innerHTML = CATALOG.colores
    .map((c) => `
      <button type="button" class="swatch" onclick="pickColor('${c.nombre.replace(/'/g, "\\'")}')">
        <img src="./assets/${c.imagen}" alt="${c.nombre}" loading="lazy" />
        <span>${c.nombre}</span>
      </button>`)
    .join("");

  selColor.innerHTML = CATALOG.colores
    .map((c) => `<option value="${c.nombre}">${c.nombre}</option>`)
    .join("");
}

function renderIgPosts() {
  const wrap = document.getElementById("igGrid");
  wrap.innerHTML = IG_POSTS.map((p) => `
    <a class="ig-card" href="${p.url}" target="_blank" rel="noopener">
      <span class="ig-badge">${p.tipo} · @mobelvzl</span>
      <strong>${p.tema}</strong>
      <span style="font-size:13px;color:var(--accent)">Ver en Instagram →</span>
    </a>`).join("");
}

window.selectForQuote = (id) => {
  document.getElementById("qModel").value = id;
  updateQuote();
  document.getElementById("cotizador").scrollIntoView({ behavior: "smooth" });
};

window.pickColor = (name) => {
  document.getElementById("qColor").value = name;
  updateQuote();
  document.getElementById("cotizador").scrollIntoView({ behavior: "smooth" });
};

window.openLightbox = (id) => {
  const m = CATALOG.modelos.find((x) => x.id === id);
  if (!m) return;
  const cleanTitle = (m.nombre || m.id).replace(/\s*\(Referencia\)\s*/i, "");
  document.getElementById("modalImg").src = `./assets/catalogo/${m.imagen}`;
  document.getElementById("modalTitle").textContent = `${m.id} · ${cleanTitle}`;
  document.getElementById("modalDesc").textContent = m.descripcion || "";
  document.getElementById("modalCalc").onclick = () => {
    closeLightbox();
    window.selectForQuote(m.id);
  };
  document.getElementById("imgModal").classList.add("open");
};

function closeLightbox() {
  document.getElementById("imgModal").classList.remove("open");
}

async function init() {
  renderIgPosts();
  try {
    const res = await fetch("./data/catalogo.json");
    CATALOG = await res.json();
    const selModel = document.getElementById("qModel");
    selModel.innerHTML = CATALOG.modelos
      .map((m) => `<option value="${m.id}">${m.id} — ${m.nombre.replace(/\s*\(Referencia\)\s*/i, "")}</option>`)
      .join("");
    renderColors();
    renderCatalog();
    updateQuote();
  } catch (e) {
    console.error("Error cargando catálogo:", e);
  }

  document.querySelectorAll(".chip-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".chip-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      showAllModels = false;
      renderCatalog();
    });
  });

  document.getElementById("showMoreBtn").addEventListener("click", () => {
    showAllModels = true;
    renderCatalog();
  });

  ["qModel", "qColor", "qWidth", "qCity"].forEach((id) => {
    document.getElementById(id).addEventListener("input", updateQuote);
    document.getElementById(id).addEventListener("change", updateQuote);
  });

  document.getElementById("modalClose").addEventListener("click", closeLightbox);
  document.getElementById("imgModal").addEventListener("click", (e) => {
    if (e.target.id === "imgModal") closeLightbox();
  });
}

document.addEventListener("DOMContentLoaded", init);
