/**
 * Actimbar · sitio estático (GitHub Pages).
 * Servicios y repuestos con contacto directo por WhatsApp.
 *
 * Paso 2: cuando exista la API, definir la URL base aquí, por ejemplo
 *   window.ACTIMBAR_API_BASE = "https://api.actimbar.deosorno.cl";
 * Mientras esté vacía, no se muestra carrito ni pago: cada repuesto
 * se consulta o reserva por WhatsApp.
 */
window.ACTIMBAR_API_BASE = "https://api.actimbar.deosorno.cl";
window.ACTIMBAR_CHECKOUT_ENABLED = false;

(function () {
  const API_BASE = String(window.ACTIMBAR_API_BASE || "").replace(/\/$/, "");
  const cartEnabled = Boolean(window.ACTIMBAR_CHECKOUT_ENABLED) && API_BASE.length > 0;
  const CLP = new Intl.NumberFormat("es-CL", { style: "currency", currency: "CLP", maximumFractionDigits: 0 });
  const WA = "https://wa.me/56940358649";

  /* Catálogo público: solo repuestos vendibles. Sin artículos internos de bodega. */
  const CATALOG = [
    {
      sku: "565646484515623",
      name: "pantalla iphone 11 incell",
      price_clp: 2500,
      stock: 1,
      track_stock: 1,
      category: "producto",
      image_url: "static/img/repuesto-pantalla-nueva.jpg",
      badge: "En stock",
      description: "Repuesto disponible en nuestro taller en Osorno. Te confirmamos compatibilidad antes de la compra.",
    },
  ];

  const SERVICES = [
    {
      id: "srv-diagnostico",
      name: "Diagnóstico honesto",
      text: "Revisamos tu celular, notebook o PC y te explicamos la falla, las opciones y el precio antes de reparar.",
      image: "static/img/trabajo-placa-micro.jpg",
      badge: "Sin compromiso",
    },
    {
      id: "srv-pantalla",
      name: "Cambio de pantalla",
      text: "Cambiamos pantallas de celulares con prueba de imagen y táctil, cuidando tus datos y el resto del equipo.",
      image: "static/img/trabajo-celular-pantalla.jpg",
      badge: "Celulares",
    },
    {
      id: "srv-bateria",
      name: "Cambio de batería",
      text: "Si tu equipo se descarga rápido o se apaga solo, revisamos la batería y te proponemos el cambio si corresponde.",
      image: "static/img/trabajo-bateria-taller.jpg",
      badge: "Baterías",
    },
    {
      id: "srv-notebook",
      name: "Mantención de notebook y PC",
      text: "Limpieza interna, revisión de temperatura y puesta a punto para que tu equipo vuelva a trabajar sin trabarse.",
      image: "static/img/trabajo-notebook-lenovo.jpg",
      badge: "Notebook y PC",
    },
  ];

  let catalog = CATALOG.slice();
  let currentFilter = "publico";
  let currentSearch = "";

  const els = {
    grid: document.getElementById("products-grid"),
    services: document.getElementById("services-grid"),
    searchInput: document.getElementById("store-search"),
    openCart: document.getElementById("open-cart"),
    cartDrawer: document.getElementById("cart-drawer"),
    backdrop: document.getElementById("drawer-backdrop"),
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isInternalItem(item) {
    const name = String(item.name || "").trim().toLowerCase();
    const badge = String(item.badge || "").toLowerCase();
    if (/^(caja|prueba)\b/.test(name)) return true;
    if (name === "prueba" || badge.includes("prueba")) return true;
    return false;
  }

  function isPublicProduct(item) {
    return Number(item.price_clp) > 0 && !isInternalItem(item) && item.category !== "servicio";
  }

  function publicBadge(item) {
    const badge = String(item.badge || "");
    if (!badge || /ot real|prueba|sincronizado/i.test(badge)) return "";
    return badge;
  }

  function serviceCard(svc) {
    const wa = encodeURIComponent("Hola Actimbar, quiero consultar por: " + svc.name);
    return `
      <article class="product-card service-card">
        <div>
          <div class="product-thumb">
            <img src="${escapeHtml(svc.image)}" alt="${escapeHtml(svc.name)}" loading="lazy" />
          </div>
          <div class="card-top">
            <span class="sku-tag">Servicio técnico</span>
            <span class="badge-tag">${escapeHtml(svc.badge)}</span>
          </div>
          <h3 style="margin-top:8px">${escapeHtml(svc.name)}</h3>
          <p class="product-desc" style="margin-top:6px">${escapeHtml(svc.text)}</p>
        </div>
        <div class="product-buy">
          <div class="price-row" style="margin-bottom:12px">
            <span class="price price-quote">Cotiza por WhatsApp</span>
          </div>
          <a class="btn btn-primary" style="width:100%" href="${WA}?text=${wa}" target="_blank" rel="noopener">Consultar este servicio</a>
        </div>
      </article>
    `;
  }

  function productCard(item) {
    const out = item.track_stock && item.stock <= 0;
    const low = item.track_stock && item.stock > 0 && item.stock <= 3;
    const stockClass = out ? "stock-out" : (low ? "stock-low" : "stock-ok");
    const stockLabel = out ? "Agotado" : (low ? "Quedan " + item.stock : "Disponible: " + item.stock);
    const imgUrl = item.image_url || "static/img/trabajo-celular-pantalla.jpg";
    const rawDesc = String(item.description || "").trim();
    const desc = (!rawDesc || /fixell/i.test(rawDesc))
      ? "Repuesto disponible en nuestro taller en Osorno. Te confirmamos compatibilidad antes de la compra."
      : rawDesc;
    const hasPrice = Number(item.price_clp) > 0;
    const priceText = hasPrice ? CLP.format(item.price_clp) : "A cotizar";
    const badge = publicBadge(item);
    const waMsg = hasPrice
      ? "Hola Actimbar, quiero consultar / reservar: " + item.name + " (" + priceText + ")"
      : "Hola Actimbar, consulto por: " + item.name;
    const waText = encodeURIComponent(waMsg);

    let action;
    if (cartEnabled && hasPrice) {
      action = `<button class="btn btn-primary" style="width:100%" data-add-sku="${escapeHtml(item.sku)}" ${out ? "disabled" : ""}>
                ${out ? "Sin stock disponible" : "Agregar al carrito"}
              </button>`;
    } else {
      action = `<a class="btn btn-primary" style="width:100%" href="${WA}?text=${waText}" target="_blank" rel="noopener">
                ${out ? "Consultar por WhatsApp" : "Consultar / reservar por WhatsApp"}
              </a>`;
    }

    return `
      <article class="product-card">
        <div class="product-main">
          <div class="product-thumb">
            <img src="${escapeHtml(imgUrl)}" alt="${escapeHtml(item.name)}" loading="lazy" />
          </div>
          <div class="card-top">
            <span class="sku-tag">Repuesto</span>
            ${badge ? '<span class="badge-tag">' + escapeHtml(badge) + '</span>' : ''}
          </div>
          <h3 style="margin-top:8px">${escapeHtml(item.name)}</h3>
          <p class="product-desc" style="margin-top:6px">${escapeHtml(desc.slice(0, 150))}</p>
        </div>
        <div class="product-buy">
          <div class="price-row" style="margin-bottom:12px">
            <span class="price">${priceText}</span>
            <span class="stock-pill ${stockClass}">${stockLabel}</span>
          </div>
          ${action}
        </div>
      </article>
    `;
  }

  function renderProducts() {
    if (!els.grid) return;
    const term = currentSearch.trim().toLowerCase();
    const matches = (text) => !term || String(text || "").toLowerCase().includes(term);

    const showServices = currentFilter === "publico" || currentFilter === "servicio";
    const services = showServices ? SERVICES.filter((s) => matches(s.name + " " + s.text)) : [];
    if (els.services) {
      els.services.innerHTML = services.map(serviceCard).join("");
      els.services.style.display = services.length ? "" : "none";
    }

    let items = [];
    if (currentFilter === "repuesto" || currentFilter === "publico") {
      items = catalog.filter(isPublicProduct);
    }
    items = items.filter((item) => matches(item.name + " " + (item.description || "")));

    if (!items.length) {
      els.grid.classList.remove("parts-featured");
      els.grid.innerHTML = currentFilter === "servicio" || services.length
        ? ""
        : '<p style="color:var(--muted)">No encontramos coincidencias. Escríbenos por WhatsApp y te orientamos.</p>';
      return;
    }

    const featured = (currentFilter === "publico" || currentFilter === "repuesto") && items.length <= 2;
    els.grid.classList.toggle("parts-featured", featured);
    els.grid.innerHTML = items.map(productCard).join("");
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentFilter = btn.getAttribute("data-filter") || "publico";
      renderProducts();
    });
  });

  els.searchInput?.addEventListener("input", () => {
    currentSearch = els.searchInput.value;
    renderProducts();
  });

  function setupCartVisibility() {
    if (cartEnabled) {
      if (els.openCart) els.openCart.hidden = false;
      if (els.cartDrawer) els.cartDrawer.hidden = false;
      if (els.backdrop) els.backdrop.hidden = false;
    } else {
      if (els.openCart) els.openCart.hidden = true;
      if (els.cartDrawer) els.cartDrawer.hidden = true;
      if (els.backdrop) els.backdrop.hidden = true;
    }
  }

  async function refreshCatalog() {
    if (!API_BASE) return;
    try {
      const r = await fetch(API_BASE + "/api/catalog");
      const d = await r.json();
      if (d.ok && Array.isArray(d.items)) {
        catalog = d.items;
        renderProducts();
      }
    } catch { /* si la API no responde, se mantiene el catálogo publicado */ }
  }

  setupCartVisibility();
  renderProducts();
  refreshCatalog();
})();
