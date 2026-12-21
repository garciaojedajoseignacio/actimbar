(() => {
  "use strict";

  const state = {
    missionId: "inspiration4",
    payload: null,
    axisFilter: "all",
    sortBy: "default",
    dirtyParams: false,
    vista3dActive: false,
    scripts3dLoaded: false,
    vista3dData: {},
    spaceInited: false,
    genomeInited: false,
    playTimer: null,
    playIdx: 0,
  };

  const $ = (sel) => document.querySelector(sel);

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function fmtPct(v) {
    if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
    const n = Number(v);
    return (n > 0 ? "+" : "") + n.toFixed(2) + "%";
  }

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("No se pudo cargar " + src));
      document.head.appendChild(s);
    });
  }

  async function ensure3DScripts() {
    if (state.scripts3dLoaded) return;
    await loadScript("./static/vendor/three.min.js");
    await loadScript("./static/vendor/OrbitControls.js");
    await loadScript("./static/js/glpolicy.js");
    await loadScript("./static/js/space3d.js");
    await loadScript("./static/js/genome3d.js");
    state.scripts3dLoaded = true;
  }

  async function loadMission(missionId) {
    state.missionId = missionId;
    state.dirtyParams = false;
    stopPlay();
    document.querySelectorAll(".segmented__btn").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mission === missionId);
    });
    const res = await fetch("./api/perfil_" + encodeURIComponent(missionId) + ".json");
    if (!res.ok) throw new Error("HTTP " + res.status);
    state.payload = await res.json();
    syncParamsToUI(state.payload.baseline_params);
    setParamBadge("Linea base verificada", "badge--info");
    $("#sim-status-msg").textContent = "Modo publico estatico (GitHub Pages): perfiles de linea base verificados.";
    renderAll();
    if (state.vista3dActive) {
      await renderVista3DForMission(missionId);
    }
  }

  function syncParamsToUI(bp) {
    if (!bp) return;
    const map = [
      ["phi", bp.phi_mv, 0],
      ["scale", bp.dose_scale, 2],
      ["alpha", bp.alpha_complex, 2],
      ["mug", bp.mu_g, 2],
      ["g0", bp.g0_g1, 2],
      ["shield", bp.shielding_factor, 2],
    ];
    map.forEach(([k, val, dec]) => {
      const r = $("#p-" + k), n = $("#n-" + k), v = $("#v-" + k);
      if (r) r.value = val;
      if (n) n.value = val;
      if (v) v.textContent = Number(val).toFixed(dec);
    });
  }

  function setParamBadge(text, cls) {
    const b = $("#params-state-badge");
    b.className = "badge " + cls;
    b.textContent = text;
  }

  function readParamsFromUI() {
    return {
      mission_id: state.missionId,
      phi_mv: Number($("#n-phi").value),
      dose_scale: Number($("#n-scale").value),
      alpha_complex: Number($("#n-alpha").value),
      mu_g: Number($("#n-mug").value),
      g0_g1: Number($("#n-g0").value),
      shielding_factor: Number($("#n-shield").value),
    };
  }

  async function runCustomScenario() {
    const msg = $("#sim-status-msg");
    if (msg) {
      msg.textContent = "Modo publico estatico (GitHub Pages): el recalculo con sliders requiere el servidor Python local/VPN.";
    }
  }

  function renderAll() {
    const d = state.payload;
    if (!d) return;
    renderStatusAndEpistemic(d);
    renderKpis(d);
    renderTimeSeriesCharts(d);
    renderModulesChart(d);
    renderNfkbPanel(d);
    renderModulesCards(d);
    renderMarkersSection(d);
    renderCytokines(d);
  }

  function renderStatusAndEpistemic(d) {
    const pill = $("#mission-status-pill");
    const scenTag = d.is_custom_scenario ? ' <span class="badge badge--warn">ESCENARIO HIPOTETICO</span>' : "";
    if (d.epistemic.observed_data_available) {
      pill.innerHTML =
        '<span class="badge badge--ok">Validacion direccional: ' +
        d.validation_summary.n_direction_matches +
        "/" +
        d.validation_summary.n_markers_total +
        " marcadores · 4/4 citocinas OSD-575</span>" + scenTag;
    } else {
      pill.innerHTML =
        '<span class="badge badge--warn">Exploratorio forward-only · Sin datos observados (chip AVATAR no disponible)</span>' + scenTag;
    }

    const box = $("#epistemic-details");
    const warns = (d.epistemic.warnings || []).map((w) => "<li>" + esc(w) + "</li>").join("");
    box.innerHTML =
      '<div class="epistemic-box__head">' +
        '<div><strong>Estado epistemico del perfil:</strong> ' + esc(d.epistemic.observed_data_source) + "</div>" +
        "<code>" + esc(d.epistemic.label) + "</code>" +
      "</div>" +
      '<ul class="epistemic-list">' + warns + "</ul>";
  }

  function renderKpis(d) {
    const m = d.mission;
    const items = [
      {
        label: "Dosis total (Capa 1)",
        val: m.dose_total_mgy.toFixed(4) + " mGy",
        sub: m.mean_dose_rate_mgy_day.toFixed(4) + " mGy/dia · " + m.duration_hours + " h (" + m.n_points + " pts)",
      },
      {
        label: "Desglose GCR / SAA / SPE",
        val: m.dose_gcr_mgy.toFixed(3) + " / " + m.dose_trapped_mgy.toFixed(3) + " / " + m.dose_spe_mgy.toFixed(1),
        sub: "mGy · pasos SAA: " + m.saa_active_points + " · SPE: " + m.spe_active_points,
      },
      {
        label: "Nave y blindaje",
        val: m.shielding_al_g_cm2 + " g/cm2 Al",
        sub: m.spacecraft + " (" + m.orbit_type + ")",
      },
      {
        label: "Modulacion solar (Phi)",
        val: m.phi_mv !== null ? m.phi_mv.toFixed(1) + " MV" : "Default config",
        sub: m.phi_note,
      },
      {
        label: "Microgravedad (mu_g)",
        val: String(m.microgravity_factor),
        sub: "Rango exploratorio [0.70, 1.00]",
      },
      {
        label: "Procedencia de entradas",
        val: m.ephemeris_provenance,
        sub: "Solar: " + m.solar_provenance + " · " + m.date_start + " a " + m.date_end,
      },
    ];
    $("#kpi-grid").innerHTML = items
      .map(
        (it) =>
          '<div class="kpi">' +
            '<div class="kpi__label">' + esc(it.label) + "</div>" +
            '<div class="kpi__val">' + esc(it.val) + "</div>" +
            '<div class="kpi__sub">' + esc(it.sub) + "</div>" +
          "</div>"
      )
      .join("");
  }

  // ---------- FASE 1: 5 GRAFICOS DE SERIES TEMPORALES (charts.js) ----------
  function renderTimeSeriesCharts(d) {
    if (!window.Charts || !d.time_series) return;
    const ts = d.time_series;
    const x = ts.t_hours || [];
    const isLeo = d.mission.orbit_type === "LEO";

    // Build sparse UTC x-axis labels
    const nTicks = 5;
    const xLabels = [];
    if (x.length > 1) {
      for (let i = 0; i <= nTicks; i++) {
        const idx = Math.min(x.length - 1, Math.round((i / nTicks) * (x.length - 1)));
        const iso = (ts.timestamps[idx] || "").slice(5, 16).replace("T", " ");
        xLabels.push({ x: x[idx], text: x[idx].toFixed(0) + "h (" + iso + ")" });
      }
    }

    // 1. Distancia / altitud
    $("#title-chartDist").textContent = isLeo
      ? "Altitud orbital LEO (km) y radio geocentrico"
      : "Distancia a la Tierra y altitud lunar (km)";
    Charts.draw($("#chartDist"), {
      series: isLeo
        ? [
            { x, y: ts.alt_km, color: "#38bdf8", label: "Altitud LEO (km)", width: 2 },
            { x, y: ts.r_geo_km, color: "#a78bfa", label: "Radio geocentrico (km)", axis: "right", dash: [4, 3] },
          ]
        : [
            { x, y: ts.r_geo_km, color: "#38bdf8", label: "Distancia Tierra (km)", width: 2 },
            { x, y: ts.lunar_alt_km, color: "#f59e0b", label: "Altitud lunar (km)", width: 1.8 },
          ],
      xLabels,
      yLabel: isLeo ? "Alt. (km)" : "km",
      yRightLabel: isLeo ? "r_geo (km)" : "",
      xTitle: "Tiempo de vuelo (h UTC)",
    });

    // 2. Tasa de dosis + transmision geomagnetica / SAA
    const saaBands = [];
    if (isLeo && ts.saa_active) {
      let start = null;
      for (let i = 0; i < ts.saa_active.length; i++) {
        if (ts.saa_active[i] && start === null) start = x[i];
        if ((!ts.saa_active[i] || i === ts.saa_active.length - 1) && start !== null) {
          saaBands.push({ x0: start, x1: x[i], color: "rgba(239,68,68,0.16)" });
          start = null;
        }
      }
    }
    Charts.draw($("#chartDose"), {
      series: [
        { x, y: ts.dose_rate_mgy_h, color: "#fb7185", label: "Tasa dosis (mGy/h)", width: 2 },
        { x, y: ts.geomag_trans, color: "#22d3ee", label: "Transm. geomag.", axis: "right", dash: [3, 3] },
      ],
      bands: saaBands,
      xLabels,
      yLabel: "mGy/h",
      yRightLabel: "Transm.",
      xTitle: isLeo ? "Tiempo de vuelo (h) · franjas rojas = pasos SAA" : "Tiempo de vuelo (h UTC)",
    });

    // 3. Flujo solar GOES >10 MeV
    const sol = ts.solar_goes || {};
    $("#title-chartSolar").textContent = "Flujo solar " + (sol.source || "GOES") + " >10 MeV (pfu)";
    Charts.draw($("#chartSolar"), {
      series: [
        { x: sol.t_hours || [0], y: sol.flux_pfu || [0], color: "#facc15", label: "Flujo max diario (pfu)", width: 2, step: true },
        ...(sol.flux_mean_pfu && sol.flux_mean_pfu.some((v) => v !== null)
          ? [{ x: sol.t_hours, y: sol.flux_mean_pfu, color: "#34d399", label: "Media diaria (pfu)", dash: [4, 3] }]
          : []),
      ],
      hlines: [{ y: 10, color: "#ef4444", label: "Umbral SPE NOAA S1 (10 pfu)" }],
      yLabel: "pfu",
      xTitle: "Horas relativas al inicio de mision",
    });

    // 4. Cinetica temporal DSB
    Charts.draw($("#chartN"), {
      series: [
        { x, y: ts.N_total, color: "#38bdf8", label: "N_total (DSB/cel)", width: 2 },
        { x, y: ts.N_simple, color: "#34d399", label: "N_simple", width: 1.4, dash: [4, 3] },
        { x, y: ts.N_complex, color: "#f59e0b", label: "N_complex", width: 1.4 },
      ],
      xLabels,
      yLabel: "DSB / cel",
      xTitle: "Tiempo de vuelo (h UTC)",
    });

    // 5. Dano acumulado y apoptosis A(t)
    Charts.draw($("#chartA"), {
      series: [
        { x, y: ts.cum_damage, color: "#a78bfa", label: "Dano acumulado ∫N_total dt (DSB·h)", width: 2 },
        { x, y: ts.A_apoptosis, color: "#f87171", label: "Apoptosis A(t)", axis: "right", width: 2 },
      ],
      hlines: [{ y: 0.005, color: "#f59e0b", label: "A_tol = 0.005", axis: "right" }],
      xLabels,
      yLabel: "DSB·h",
      yRightLabel: "A(t)",
      xTitle: "Tiempo de vuelo (h UTC)",
    });
  }

  // ---------- FASE 2: VISTA 3D LAZY-LOAD (Espacio + Genoma) ----------
  async function toggleVista3D(forceState) {
    const want = forceState !== undefined ? forceState : !state.vista3dActive;
    const sec = $("#vista3d-section");
    const btn = $("#btn-toggle-3d");
    if (!want) {
      stopPlay();
      state.vista3dActive = false;
      sec.classList.add("hidden");
      btn.textContent = "Activar Vista 3D (Espacio + Genoma)";
      if (window.GLPolicy) {
        GLPolicy.setForced2D(true);
      }
      return;
    }

    btn.disabled = true;
    btn.textContent = "Cargando modulos 3D...";
    try {
      await ensure3DScripts();
      if (window.GLPolicy) GLPolicy.setForced2D(false);
      state.vista3dActive = true;
      sec.classList.remove("hidden");
      btn.textContent = "Modo ligero 2D (desactivar 3D)";
      await renderVista3DForMission(state.missionId);
      sec.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) {
      alert("No se pudo inicializar la Vista 3D: " + err.message);
      btn.textContent = "Activar Vista 3D (Espacio + Genoma)";
    } finally {
      btn.disabled = false;
    }
  }

  async function renderVista3DForMission(missionId) {
    if (!state.vista3dData[missionId]) {
      const res = await fetch("./api/vista3d_" + encodeURIComponent(missionId) + ".json");
      if (!res.ok) throw new Error("HTTP " + res.status);
      state.vista3dData[missionId] = await res.json();
    }
    const v3 = state.vista3dData[missionId];
    const isLeo = v3.orbit_type === "LEO";

    $("#space3d-title").textContent = isLeo
      ? "Espacio 3D · Inspiration4 LEO (~585 km, i=51.6°, zona SAA en rojo)"
      : "Espacio 3D · Artemis II cislunar (Tierra · escudo · Luna)";
    $("#btn-cam-moon").classList.toggle("hidden", isLeo);

    if (!state.spaceInited) {
      Space3D.init($("#space3d-viewport"), (idx) => setSpaceIndex(idx));
      state.spaceInited = true;
    }
    Space3D.setData(v3.trajectory);
    Space3D.addMilestones(v3.milestones || []);
    if (Space3D.setOrbitMode) Space3D.setOrbitMode(v3.orbit_type);

    const slider = $("#s3d-slider");
    slider.max = String(Math.max(0, v3.trajectory.length - 1));
    setSpaceIndex(0);

    // Genome 3D (init once)
    if (!state.genomeInited && v3.genome) {
      const famSel = $("#g3d-family");
      (v3.genome.families || []).forEach((f) => {
        const opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = f.label;
        famSel.appendChild(opt);
      });
      Genome3D.init($("#genome3d-viewport"), (item) => renderGeneDetail(item, v3.genome.linc03112));
      Genome3D.setItems(v3.genome.genes || []);
      state.genomeInited = true;
    }
  }

  function setSpaceIndex(idx) {
    const v3 = state.vista3dData[state.missionId];
    if (!v3 || !v3.trajectory.length) return;
    state.playIdx = Math.max(0, Math.min(v3.trajectory.length - 1, idx));
    const p = v3.trajectory[state.playIdx];
    $("#s3d-slider").value = String(state.playIdx);
    const alt = Math.max(0, p.r_km - 6371).toFixed(0);
    $("#s3d-readout").textContent =
      p.t.slice(5, 16).replace("T", " ") + " UTC · alt " + alt + " km · " + p.dose_rate.toFixed(4) + " mGy/h" + (p.saa ? " [SAA]" : "");
    if (window.Space3D) Space3D.setIndex(state.playIdx);
  }

  function stopPlay() {
    if (state.playTimer) {
      clearInterval(state.playTimer);
      state.playTimer = null;
    }
    const b = $("#s3d-play");
    if (b) b.textContent = "▶ Play";
  }

  function togglePlay() {
    if (state.playTimer) {
      stopPlay();
      return;
    }
    const v3 = state.vista3dData[state.missionId];
    if (!v3 || !v3.trajectory.length) return;
    $("#s3d-play").textContent = "⏸ Pausa";
    state.playTimer = setInterval(() => {
      const step = Number($("#s3d-speed").value) || 3;
      const next = (state.playIdx + step) % v3.trajectory.length;
      setSpaceIndex(next);
    }, 90);
  }

  function renderGeneDetail(item, linc) {
    const box = $("#g3d-detail");
    if (!item) return;
    const snps = (item.snps || [])
      .map((s) => "<code>" + esc(s.rsid || s.snp || JSON.stringify(s)) + "</code>")
      .join(", ");
    box.innerHTML =
      "<strong>" + esc(item.gen) + "</strong> · <span style='color:" + esc(item.color) + "'>" + esc(item.familia_label) + "</span><br/>" +
      esc(item.funcion || "") +
      "<br/><small class='muted'>SNPs asociados (" + (item.snps ? item.snps.length : 0) + "): " + (snps || "Ninguno en el panel de 50 SNPs") + "</small>" +
      (linc ? "<br/><small class='muted'>Ref. LINC03112 (" + esc(linc.locus) + "): " + linc.length_nt + " nt, " + linc.sites.length + " sitios RNase L (no acoplado a medula).</small>" : "");
  }

  // ---------- MODULOS, NF-kB, 17 MARCADORES Y CITOCINAS ----------
  function renderModulesChart(d) {
    const mods = d.modules || [];
    const maxVal = Math.max(50, ...mods.map((m) => Number(m.bar_value) || 0));
    const rowH = 30, padL = 132, padR = 95, barArea = 330;
    const w = padL + barArea + padR, h = mods.length * rowH + 14;
    const bars = mods
      .map((m, idx) => {
        const y = 8 + idx * rowH;
        const val = Number(m.bar_value) || 0;
        const bw = Math.max(val > 0 ? 2 : 0, (val / maxVal) * barArea);
        const fill = m.id === "nfkb_nodo_comun" ? "#818cf8" : m.id === "dsb_apoptosis" ? "#64748b" : "#38bdf8";
        return (
          "<g>" +
            '<text x="' + (padL - 8) + '" y="' + (y + 15) + '" text-anchor="end" fill="#cbd5e1" font-size="11.5">' + esc(m.short_name) + "</text>" +
            '<rect x="' + padL + '" y="' + (y + 4) + '" width="' + barArea + '" height="14" rx="3" fill="#0f172a" />' +
            '<rect x="' + padL + '" y="' + (y + 4) + '" width="' + bw.toFixed(1) + '" height="14" rx="3" fill="' + fill + '" />' +
            '<text x="' + (padL + barArea + 6) + '" y="' + (y + 15) + '" fill="#98a9c4" font-size="11" font-family="monospace">' +
              val.toFixed(val < 1 ? 3 : 2) + " " + esc(m.bar_unit) + "</text></g>"
        );
      })
      .join("");
    $("#modules-chart").innerHTML = '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" role="img" aria-label="Magnitud por modulo">' + bars + "</svg>";
  }

  function renderNfkbPanel(d) {
    const nl = d.nfkb_nonlinearity || {};
    const nfkbMod = (d.modules || []).find((m) => m.id === "nfkb_nodo_comun");
    $("#nfkb-panel").innerHTML =
      '<h3 class="panel-title">Acoplamiento no lineal en nodo NF-kB</h3>' +
      '<p class="muted">Integracion Hill/saturacion de ROS + dsRNA + ATM-NEMO con transrepresion por receptor GR.</p>' +
      '<div class="nfkb-kv">' +
        '<span>IKK solo ROS</span><span class="v">' + (nl.ikk_ros_only ?? "—") + "</span>" +
        '<span>IKK solo dsRNA</span><span class="v">' + (nl.ikk_dsrna_only ?? "—") + "</span>" +
        '<span>IKK ROS + dsRNA (no lineal)</span><span class="v">' + (nl.ikk_ros_plus_dsrna ?? "—") + "</span>" +
        '<span>Suma lineal hipotetica</span><span class="v">' + (nl.linear_sum_would_be ?? "—") + "</span>" +
        '<span>IKK con transrepresion GR</span><span class="v">' + (nl.ikk_with_gr_transrepression ?? "—") + "</span>" +
        '<span>No lineal / GR atenua</span><span class="v">' + (nl.is_strictly_nonlinear ? "Si" : "No") + " / " + (nl.gr_attenuates_ikk ? "Si" : "No") + "</span>" +
      "</div>" +
      (nfkbMod ? '<p class="muted" style="margin-top:10px"><strong>Salida en este perfil:</strong> ' + nfkbMod.metrics.map((x) => esc(x.label) + ": " + esc(x.value)).join(" · ") + "</p>" : "");
  }

  function renderModulesCards(d) {
    $("#modules-grid").innerHTML = (d.modules || [])
      .map((m) => {
        const rows = m.metrics.map((x) => '<span class="k">' + esc(x.label) + '</span><span class="v">' + esc(x.value) + "</span>").join("");
        const dois = (m.dois || []).slice(0, 4).join(" · ");
        return (
          '<article class="mod-card ' + (m.id === "nfkb_nodo_comun" ? "mod-card--nfkb" : "") + '">' +
            '<div class="mod-card__cat">' + esc(m.category) + "</div>" +
            '<h4 class="mod-card__title">' + esc(m.name) + "</h4>" +
            '<div class="mod-metrics">' + rows + "</div>" +
            '<p class="mod-card__note">' + esc(m.note) + "</p>" +
            (dois ? '<div class="mod-card__dois">DOIs: ' + esc(dois) + "</div>" : "") +
          "</article>"
        );
      })
      .join("");
  }

  function getFilteredMarkers(d) {
    let rows = [...(d.markers_17 || [])];
    if (state.axisFilter !== "all") rows = rows.filter((r) => r.axis.includes(state.axisFilter));
    if (state.sortBy === "sim_abs") rows.sort((a, b) => Math.abs(b.simulated_pct) - Math.abs(a.simulated_pct));
    else if (state.sortBy === "err_abs") rows.sort((a, b) => (b.abs_error_pp ?? -1) - (a.abs_error_pp ?? -1));
    return rows;
  }

  function renderMarkersSection(d) {
    const hasObs = Boolean(d.epistemic.observed_data_available);
    $("#artemis-no-obs-alert").classList.toggle("hidden", hasObs);
    $("#markers-subtitle").textContent = hasObs
      ? "Contraste de la cadena 3 capas + 6 modulos contra la media real C001-C004 (Inspiration4 OSD-569, R+1 vs prevuelo) y rango interindividual."
      : "Salida exploratoria forward-only de Capa 3 para Artemis II. Sin datos observados del chip AVATAR.";
    $("#markers-legend").innerHTML = hasObs
      ? '<span class="legend-item"><span class="swatch swatch--sim"></span>Simulado (%)</span>' +
        '<span class="legend-item"><span class="swatch swatch--obs"></span>Observado medio C001-C004 (%)</span>' +
        '<span class="legend-item"><span class="swatch swatch--range"></span>Rango interindividual [min, max]</span>'
      : '<span class="legend-item"><span class="swatch swatch--sim"></span>Simulado exploratorio (%) — sin datos observados de Artemis II</span>';
    const rows = getFilteredMarkers(d);
    renderMarkersChart(rows, hasObs);
    renderMarkersTable(rows, hasObs);
  }

  function renderMarkersChart(rows, hasObs) {
    const vals = [];
    rows.forEach((r) => {
      vals.push(r.simulated_pct);
      if (hasObs && r.observed_mean_pct !== null) {
        vals.push(r.observed_mean_pct);
        if (r.observed_min_pct !== null) vals.push(r.observed_min_pct);
        if (r.observed_max_pct !== null) vals.push(r.observed_max_pct);
      }
    });
    const maxAbs = Math.max(30, ...vals.map((v) => Math.abs(Number(v) || 0)));
    const domain = Math.ceil(maxAbs / 10) * 10;
    const padL = 136, padR = 64, plotW = 680, w = padL + plotW + padR;
    const rowH = hasObs ? 28 : 22, topPad = 22, h = topPad + rows.length * rowH + 14;
    const xOf = (v) => padL + ((v + domain) / (2 * domain)) * plotW;
    const x0 = xOf(0);
    const gridSvg = [-domain, -domain / 2, 0, domain / 2, domain]
      .map((t) => {
        const x = xOf(t).toFixed(1);
        return '<line x1="' + x + '" y1="' + topPad + '" x2="' + x + '" y2="' + (h - 10) + '" stroke="' + (t === 0 ? "#64748b" : "#1e293b") + '" stroke-width="' + (t === 0 ? 1.5 : 1) + '" />' +
          '<text x="' + x + '" y="14" text-anchor="middle" fill="#94a3b8" font-size="10.5" font-family="monospace">' + (t > 0 ? "+" : "") + t + "%</text>";
      })
      .join("");
    const rowsSvg = rows
      .map((r, i) => {
        const y = topPad + i * rowH;
        const xs = xOf(r.simulated_pct);
        let obsSvg = "";
        if (hasObs && r.observed_mean_pct !== null) {
          const xo = xOf(r.observed_mean_pct);
          obsSvg += '<rect x="' + Math.min(x0, xo).toFixed(1) + '" y="' + (y + 13) + '" width="' + Math.max(1.5, Math.abs(xo - x0)).toFixed(1) + '" height="7" rx="2" fill="#34d399" />';
          if (r.observed_min_pct !== null && r.observed_max_pct !== null) {
            const xmin = xOf(r.observed_min_pct), xmax = xOf(r.observed_max_pct);
            obsSvg += '<line x1="' + xmin.toFixed(1) + '" y1="' + (y + 16.5) + '" x2="' + xmax.toFixed(1) + '" y2="' + (y + 16.5) + '" stroke="#cbd5e1" stroke-width="1.3" opacity="0.7" />';
          }
        }
        return "<g>" +
          '<text x="' + (padL - 8) + '" y="' + (y + (hasObs ? 15 : 13)) + '" text-anchor="end" fill="#e2e8f0" font-size="11" font-family="monospace">' + esc(r.name) + "</text>" +
          '<rect x="' + Math.min(x0, xs).toFixed(1) + '" y="' + (y + 4) + '" width="' + Math.max(1.5, Math.abs(xs - x0)).toFixed(1) + '" height="7" rx="2" fill="#38bdf8" />' +
          obsSvg +
          '<text x="' + (padL + plotW + 6) + '" y="' + (y + (hasObs ? 15 : 13)) + '" fill="#94a3b8" font-size="10.5" font-family="monospace">' + fmtPct(r.simulated_pct) + "</text></g>";
      })
      .join("");
    $("#markers-chart").innerHTML = '<svg viewBox="0 0 ' + w + " " + h + '" width="100%" style="min-width:680px">' + gridSvg + rowsSvg + "</svg>";
  }

  function renderMarkersTable(rows, hasObs) {
    $("#markers-tbody").innerHTML = rows
      .map((r) => {
        const obsCell = hasObs
          ? '<span class="' + (r.observed_mean_pct >= 0 ? "pos" : "neg") + '">' + fmtPct(r.observed_mean_pct) + "</span>"
          : '<span class="muted">Sin datos observados</span>';
        const rangeCell = hasObs && r.observed_min_pct !== null ? "[" + r.observed_min_pct.toFixed(2) + ", " + r.observed_max_pct.toFixed(2) + "]" : "—";
        const signCell = hasObs && r.observed_up_of_4 !== null ? r.observed_up_of_4 + "↑ / " + r.observed_down_of_4 + "↓" : "—";
        const dirBadge = !hasObs
          ? '<span class="badge badge--na">N/A — sin observados</span>'
          : r.direction_match ? '<span class="badge badge--ok">Coincide</span>' : '<span class="badge badge--warn">Difiere</span>';
        return "<tr>" +
          "<td><strong>" + esc(r.name) + "</strong></td>" +
          '<td class="muted">' + esc(r.axis) + "</td>" +
          '<td class="num ' + (r.simulated_pct >= 0 ? "pos" : "neg") + '">' + fmtPct(r.simulated_pct) + "</td>" +
          '<td class="num">' + obsCell + "</td>" +
          '<td class="num">' + esc(rangeCell) + "</td>" +
          '<td class="center">' + esc(signCell) + "</td>" +
          '<td class="num">' + (hasObs && r.abs_error_pp !== null ? r.abs_error_pp.toFixed(2) : "—") + "</td>" +
          '<td class="num">' + (hasObs && r.rel_error_pct !== null ? r.rel_error_pct.toFixed(1) + "%" : "—") + "</td>" +
          '<td class="center">' + dirBadge + "</td></tr>";
      })
      .join("");
  }

  function renderCytokines(d) {
    const hasObs = Boolean(d.epistemic.observed_data_available);
    $("#cytokines-badge").textContent = hasObs ? "4/4 direccion (OSD-575)" : "Exploratorio · sin observados";
    $("#cytokines-grid").innerHTML = (d.cytokines_osd575 || [])
      .map(
        (c) =>
          '<div class="cyto-card"><div class="cyto-card__name">' + esc(c.name) + "</div>" +
          '<div class="cyto-card__row"><span>Simulado</span><span>' + fmtPct(c.simulated_pct) + "</span></div>" +
          '<div class="cyto-card__row"><span>Observado OSD-575</span><span>' + (hasObs ? fmtPct(c.observed_mean_pct) : "Sin observados") + "</span></div></div>"
      )
      .join("");
  }

  async function openDoc(key) {
    const modal = $("#doc-modal");
    $("#doc-modal-title").textContent = "Cargando...";
    $("#doc-modal-path").textContent = "";
    $("#doc-modal-body").innerHTML = "<p class='muted'>Cargando documento...</p>";
    modal.classList.remove("hidden");
    try {
      const res = await fetch("./api/docs_" + encodeURIComponent(key) + ".json");
      const data = await res.json();
      $("#doc-modal-title").textContent = data.title || key;
      $("#doc-modal-path").textContent = data.filename || "";
      $("#doc-modal-body").innerHTML = "<pre>" + esc(data.markdown || "") + "</pre>";
    } catch (err) {
      $("#doc-modal-body").innerHTML = "<p class='muted'>Error: " + esc(err.message) + "</p>";
    }
  }

  function bindParamPair(key, decimals) {
    const r = $("#p-" + key), n = $("#n-" + key), v = $("#v-" + key);
    const markDirty = (val) => {
      const num = Number(val);
      if (!Number.isFinite(num)) return;
      v.textContent = num.toFixed(decimals);
      state.dirtyParams = true;
      setParamBadge("Cambios pendientes — presiona Simular", "badge--warn");
    };
    r.addEventListener("input", () => { n.value = r.value; markDirty(r.value); });
    n.addEventListener("input", () => { r.value = n.value; markDirty(n.value); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".segmented__btn").forEach((btn) => {
      btn.addEventListener("click", () => loadMission(btn.dataset.mission));
    });

    [["phi", 0], ["scale", 2], ["alpha", 2], ["mug", 2], ["g0", 2], ["shield", 2]].forEach(([k, dec]) => bindParamPair(k, dec));
    $("#btn-run-sim").addEventListener("click", runCustomScenario);
    $("#btn-reset-sim").addEventListener("click", () => loadMission(state.missionId));

    $("#btn-toggle-3d").addEventListener("click", () => toggleVista3D());
    $("#btn-close-3d").addEventListener("click", () => toggleVista3D(false));

    $("#s3d-play").addEventListener("click", togglePlay);
    $("#s3d-slider").addEventListener("input", (e) => { stopPlay(); setSpaceIndex(Number(e.target.value)); });
    $("#s3d-color").addEventListener("change", (e) => { if (window.Space3D) Space3D.setColorMode(e.target.value); });
    document.querySelectorAll("[data-cam]").forEach((b) => {
      b.addEventListener("click", () => { if (window.Space3D) Space3D.cameraPreset(b.dataset.cam); });
    });

    $("#g3d-search").addEventListener("input", (e) => { if (window.Genome3D) Genome3D.setSearch(e.target.value); });
    $("#g3d-family").addEventListener("change", (e) => { if (window.Genome3D) Genome3D.setFamilyFilter(e.target.value); });
    $("#g3d-labels").addEventListener("change", (e) => { if (window.Genome3D) Genome3D.setLabels(e.target.checked); });
    $("#g3d-spin").addEventListener("change", (e) => { if (window.Genome3D) Genome3D.setSpin(e.target.checked); });

    $("#filter-axis").addEventListener("change", (e) => { state.axisFilter = e.target.value; if (state.payload) renderMarkersSection(state.payload); });
    $("#sort-markers").addEventListener("change", (e) => { state.sortBy = e.target.value; if (state.payload) renderMarkersSection(state.payload); });

    document.querySelectorAll("[data-doc]").forEach((btn) => btn.addEventListener("click", () => openDoc(btn.dataset.doc)));
    $("#doc-modal-close").addEventListener("click", () => $("#doc-modal").classList.add("hidden"));
    $("#doc-modal-backdrop").addEventListener("click", () => $("#doc-modal").classList.add("hidden"));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") $("#doc-modal").classList.add("hidden"); });

    window.addEventListener("resize", () => { if (state.payload) renderTimeSeriesCharts(state.payload); });

    loadMission("inspiration4").catch((err) => {
      $("#epistemic-details").innerHTML = "<p>Error al inicializar interfaz: " + esc(err.message) + "</p>";
    });
  });
})();
