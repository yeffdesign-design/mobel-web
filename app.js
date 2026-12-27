const WHATSAPP_NUM = "584220117738";
const ASSET_BASE = window.MOBEL_ASSET_BASE || ".";
const IG_POSTS = [
  { tipo: "Proyecto real", tema: "Diseño de mobiliario instalado a medida en Valencia", url: "https://www.instagram.com/p/Dg01oqnFtsr/" },
  { tipo: "Reel", tema: "Crea tu centro de entretenimiento 100% a tu gusto", url: "https://www.instagram.com/reel/DffvknjKgWZ/" },
  { tipo: "Carrusel", tema: "Modelo Essenzza: wallpanel gris claro + mueble flotante gris oscuro", url: "https://www.instagram.com/p/DeXhlkzlufT/" },
  { tipo: "Reel", tema: "Cocinas modernas de alta gama a la medida", url: "https://www.instagram.com/reel/DdXg__aKO5K/" },
  { tipo: "Reel", tema: "Detalles de fabricación y acabados möbel", url: "https://www.instagram.com/reel/Dc62pBJq0bs/" }
];

const STAGE_DETAILS = {
  "MOD-02": {
    badge: "MOD-02 · Línea principal",
    chip: "Carpintería + LED",
    title: "Centros de entretenimiento a medida",
    cat: "Flotantes, paneles y pared completa",
    mat: "Melamina arquitectónica + LED",
    dims: "240 cm ancho × a medida",
    sub: "Referencia estimada (espacio 2.40 m)"
  },
  "MOD-37": {
    badge: "MOD-37 · Cocinas y clósets",
    chip: "Diseño modular",
    title: "Cocinas integrales y clósets a medida",
    cat: "Alacenas, islas, torres y vestidores",
    mat: "Herrajes de cierre suave + melamina",
    dims: "Distribución 100% personalizada",
    sub: "Referencia estimada (módulo base 2.40 m)"
  },
  "MOD-32": {
    badge: "MOD-32 · Proyectos integrales",
    chip: "Carpintería + Herrería",
    title: "Stands para eventos y herrería",
    cat: "Stands, locales y estructuras metálicas",
    mat: "Madera, melamina y hierro soldado",
    dims: "Proyecto llave en mano a medida",
    sub: "Referencia estimada (módulo 2.40 m)"
  }
};

let CATALOG = { modelos: [], colores: [] };
let activeCategory = "todos";
let showAllModels = false;

function asset(path) {
  return `${ASSET_BASE.replace(/\/$/, "")}/${path.replace(/^\.?\//, "")}`;
}

function classifyModel(m) {
  const txt = `${m.nombre || ""} ${m.descripcion || ""}`.toLowerCase();
  if (txt.includes("cocina") || txt.includes("alacena") || txt.includes("barra") || txt.includes("closet")) return "cocina";
  if (txt.includes("pared completa") || txt.includes("modular") || txt.includes("torre")) return "pared";
  if (txt.includes("led") || txt.includes("alistonado") || txt.includes("panel")) return "led";
  return "flotante";
}

function waUrl(message) {
  return `https://wa.me/${WHATSAPP_NUM}?text=${encodeURIComponent(message)}`;
}

function setupStatementWords() {
  const el = document.getElementById("statementWords");
  if (!el) return;
  const words = ["Centros", "de", "TV,", "cocinas,", "clósets,", "stands", "y", "herrería", "a", "la", "medida."];
  el.innerHTML = words
    .map((w, i) => `<span class="w">${w}</span>${i < words.length - 1 ? '<span class="w sep">·</span>' : ""}`)
    .join("");

  const spans = Array.from(el.querySelectorAll(".w"));
  const updateLit = () => {
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || 800;
    const progress = Math.max(0, Math.min(1, (vh * 0.82 - rect.top) / (rect.height + vh * 0.35)));
    const activeCount = Math.ceil(progress * spans.length);
    spans.forEach((sp, idx) => sp.classList.toggle("lit", idx < activeCount));
  };
  window.addEventListener("scroll", updateLit, { passive: true });
  updateLit();
}

function setupHeroStage() {
  const tabs = document.querySelectorAll("#stageTabs .stage-tab");
  const renderStage = (id) => {
    const m = CATALOG.modelos.find((x) => x.id === id) || CATALOG.modelos[0];
    if (!m) return;
    const info = STAGE_DETAILS[id] || STAGE_DETAILS["MOD-02"];
    const price = Math.round(2.4 * Number(m.precio_por_metro || 250));
    document.getElementById("stageImg").src = asset(`assets/catalogo/${m.imagen}`);
    document.getElementById("stageBadge").textContent = info.badge;
    document.getElementById("stageChip").textContent = info.chip;
    document.getElementById("stageTitle").textContent = info.title;
    document.getElementById("stageCat").textContent = info.cat;
    document.getElementById("stageMat").textContent = info.mat;
    document.getElementById("stageDims").textContent = info.dims;
    document.getElementById("stageSub").textContent = info.sub;
    document.getElementById("stagePrice").textContent = `$${price} USD`;
    const frame = document.getElementById("stageCadFrame");
    frame.style.transform = "scale(0.97)";
    requestAnimationFrame(() => { frame.style.transform = "scale(1)"; });
  };

  tabs.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabs.forEach((t) => t.classList.remove("active"));
      btn.classList.add("active");
      renderStage(btn.dataset.stage);
    });
  });
  renderStage("MOD-02");
}

function renderMarquee() {
  const track = document.getElementById("marqueeTrack");
  if (!track || !CATALOG.modelos.length) return;
  const sample = [
    ...CATALOG.modelos.slice(0, 11),
    ...CATALOG.modelos.filter((m) => ["MOD-32", "MOD-36", "MOD-37"].includes(m.id))
  ];
  const cardsHtml = [...sample, ...sample]
    .map((m) => {
      const title = (m.nombre || m.id).replace(/\s*\(Referencia\)\s*/i, "");
      return `
        <div class="marquee-card" onclick="openLightbox('${m.id}')">
          <img src="${asset(`assets/catalogo/${m.imagen}`)}" alt="${title}" loading="lazy" />
          <div class="marquee-meta">
            <span>${m.id}</span>
            <span>A medida →</span>
          </div>
        </div>`;
    })
    .join("");
  track.innerHTML = cardsHtml;
}

function updateQuote() {
  const selModel = document.getElementById("qModel");
  const selColor = document.getElementById("qColor");
  const widthInput = document.getElementById("qWidth");
  const cityInput = document.getElementById("qCity");

  const model = CATALOG.modelos.find((x) => x.id === selModel.value) || CATALOG.modelos[0];
  if (!model) return;

  const width = Math.max(1.0, Math.min(8.0, parseFloat(widthInput.value) || 2.4));
  const rate = Number(model.precio_por_metro || 250);
  const total = Math.round(width * rate);

  document.getElementById("qImg").src = asset(`assets/catalogo/${model.imagen}`);
  document.getElementById("qImg").alt = model.nombre;
  document.getElementById("qName").textContent = `${model.id} · ${model.nombre.replace(/\s*\(Referencia\)\s*/i, "")}`;
  document.getElementById("qDesc").textContent = model.descripcion || "";
  document.getElementById("qTotal").textContent = `$${total} USD (ref.)`;

  const colorName = selColor.value || "Por definir";
  const city = cityInput.value || "Valencia";
  const msg = `Hola möbel, me interesa el diseño ${model.id} para un espacio de ${width.toFixed(2)} m de ancho, acabado ${colorName}, proyecto en ${city}. ¿Podemos confirmar detalles y medidas?`;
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
          <img src="${asset(`assets/catalogo/${m.imagen}`)}" alt="${cleanTitle}" loading="lazy" onclick="openLightbox('${m.id}')" />
          <div class="model-body">
            <span class="model-id">${m.id}</span>
            <h3 class="model-title">${cleanTitle}</h3>
            <p class="model-meta">${m.medidas_ref || "100% a la medida de tu espacio"}</p>
            <div class="model-actions">
              <button type="button" class="pill-btn pill-light pill-sm" onclick="selectForQuote('${m.id}')">Calcular</button>
              <a class="pill-btn pill-wa pill-sm" target="_blank" rel="noopener" href="${waUrl(quoteMsg)}">Cotizar</a>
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
        <img src="${asset(`assets/${c.imagen}`)}" alt="${c.nombre}" loading="lazy" />
        <span>${c.nombre}</span>
      </button>`)
    .join("");

  selColor.innerHTML = CATALOG.colores.map((c) => `<option value="${c.nombre}">${c.nombre}</option>`).join("");
}

function renderIgPosts() {
  const wrap = document.getElementById("igGrid");
  wrap.innerHTML = IG_POSTS.map((p) => `
    <a class="ig-card" href="${p.url}" target="_blank" rel="noopener">
      <span class="ig-badge">${p.tipo} · @mobelvzl</span>
      <strong style="font-size:15px">${p.tema}</strong>
      <span style="font-size:13px;color:var(--violet);font-weight:600;margin-top:auto">Ver en Instagram →</span>
    </a>`).join("");
}

function setupScrollReveal() {
  const navPill = document.getElementById("navPill");
  window.addEventListener("scroll", () => {
    if (navPill) navPill.classList.toggle("scrolled", window.scrollY > 24);
  }, { passive: true });

  const obs = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        obs.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach((el) => obs.observe(el));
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
  document.getElementById("modalImg").src = asset(`assets/catalogo/${m.imagen}`);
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
  setupStatementWords();
  setupScrollReveal();
  renderIgPosts();
  try {
    const res = await fetch(asset("data/catalogo.json"));
    CATALOG = await res.json();
    const selModel = document.getElementById("qModel");
    selModel.innerHTML = CATALOG.modelos
      .map((m) => `<option value="${m.id}">${m.id} — ${m.nombre.replace(/\s*\(Referencia\)\s*/i, "")}</option>`)
      .join("");
    setupHeroStage();
    renderMarquee();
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
