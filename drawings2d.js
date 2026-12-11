(function () {
  "use strict";

  const state = {
    view: "plans",
    sketch: false,
    dims: true
  };

  function init() {
    const host = document.getElementById("svg-2d-host");
    const legend = document.getElementById("legend-2d");
    if (!host) return;

    document.querySelectorAll("[data-view2d]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.view = btn.dataset.view2d;
        document.querySelectorAll("[data-view2d]").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        render(host, legend);
      });
    });

    const toggleSketch = document.getElementById("toggle-2d-sketch");
    const toggleDims = document.getElementById("toggle-2d-dims");
    if (toggleSketch) {
      toggleSketch.addEventListener("change", function (e) {
        state.sketch = e.target.checked;
        render(host, legend);
      });
    }
    if (toggleDims) {
      toggleDims.addEventListener("change", function (e) {
        state.dims = e.target.checked;
        render(host, legend);
      });
    }

    render(host, legend);
  }

  function dimH(x1, x2, y, label) {
    const mid = (x1 + x2) / 2;
    return (
      '<g class="dim">' +
      '<line x1="' + x1 + '" y1="' + y + '" x2="' + x2 + '" y2="' + y + '" stroke="#93c5fd" stroke-width="1.2"/>' +
      '<line x1="' + x1 + '" y1="' + (y - 5) + '" x2="' + x1 + '" y2="' + (y + 5) + '" stroke="#93c5fd" stroke-width="1.4"/>' +
      '<line x1="' + x2 + '" y1="' + (y - 5) + '" x2="' + x2 + '" y2="' + (y + 5) + '" stroke="#93c5fd" stroke-width="1.4"/>' +
      '<rect x="' + (mid - 28) + '" y="' + (y - 9) + '" width="56" height="16" rx="3" fill="#141a24"/>' +
      '<text x="' + mid + '" y="' + (y + 3) + '" fill="#dbeafe" font-size="10.5" font-weight="600" text-anchor="middle">' + label + '</text>' +
      '</g>'
    );
  }

  function dimV(x, y1, y2, label, side) {
    const mid = (y1 + y2) / 2;
    const tx = side === "left" ? x - 9 : x + 9;
    const anchor = side === "left" ? "end" : "start";
    return (
      '<g class="dim">' +
      '<line x1="' + x + '" y1="' + y1 + '" x2="' + x + '" y2="' + y2 + '" stroke="#93c5fd" stroke-width="1.2"/>' +
      '<line x1="' + (x - 5) + '" y1="' + y1 + '" x2="' + (x + 5) + '" y2="' + y1 + '" stroke="#93c5fd" stroke-width="1.4"/>' +
      '<line x1="' + (x - 5) + '" y1="' + y2 + '" x2="' + (x + 5) + '" y2="' + y2 + '" stroke="#93c5fd" stroke-width="1.4"/>' +
      '<text x="' + tx + '" y="' + (mid + 4) + '" fill="#dbeafe" font-size="10.5" font-weight="600" text-anchor="' + anchor + '">' + label + '</text>' +
      '</g>'
    );
  }

  function levelTag(x, y, label, accent) {
    return (
      '<g>' +
      '<line x1="' + x + '" y1="' + y + '" x2="' + (x + 26) + '" y2="' + y + '" stroke="' + accent + '" stroke-width="1.4" stroke-dasharray="4 3"/>' +
      '<text x="' + (x - 6) + '" y="' + (y + 4) + '" fill="' + accent + '" font-size="10.5" font-weight="700" text-anchor="end">' + label + '</text>' +
      '</g>'
    );
  }

  function svgDefs() {
    return (
      '<defs>' +
      '<linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="#1e3a5f"/><stop offset="100%" stop-color="#2c537a"/>' +
      '</linearGradient>' +
      '<linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#7dd3fc" stop-opacity="0.58"/>' +
      '<stop offset="50%" stop-color="#bae6fd" stop-opacity="0.32"/>' +
      '<stop offset="100%" stop-color="#38bdf8" stop-opacity="0.52"/>' +
      '</linearGradient>' +
      '<pattern id="earthHatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">' +
      '<line x1="0" y1="0" x2="0" y2="12" stroke="#5c4a38" stroke-width="2" stroke-opacity="0.45"/>' +
      '</pattern>' +
      '<pattern id="voidHatch" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">' +
      '<line x1="0" y1="0" x2="0" y2="10" stroke="#334155" stroke-width="1.2" stroke-opacity="0.5"/>' +
      '</pattern>' +
      '</defs>'
    );
  }

  // ===========================================================================
  // VIEW 1 (NEW IN v2.0): PLANTAS BAIXAS DOS 3 NÍVEIS LADO A LADO (10m x 20m)
  // ===========================================================================
  function buildPlans() {
    const sk = state.sketch;
    const s = 27; // 10m = 270px wide, 20m = 540px tall!
    const topY = 76; // Z=0 (Rear/Fundo) at top, Z=20 (Rua/Frente) at bottom -> intuitive: looking up from street!
    const origins = [55, 395, 735];

    function spiralIcon(cx, cy, r) {
      let g = '<g>';
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="#1e293b" stroke="#f59e0b" stroke-width="2"/>';
      g += '<circle cx="' + cx + '" cy="' + cy + '" r="3.5" fill="#f59e0b"/>';
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI * 2) / 12;
        g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + (cx + Math.cos(a) * r) + '" y2="' + (cy + Math.sin(a) * r) + '" stroke="#fbbf24" stroke-width="1"/>';
      }
      g += '</g>';
      return g;
    }

    function roomRect(ox, x1, x2, z1, z2, fill, stroke, label1, label2, textColor) {
      // Note: z=0 is rear (top), z=20 is street (bottom)
      const rx = ox + x1 * s;
      const ry = topY + z1 * s;
      const rw = (x2 - x1) * s;
      const rh = (z2 - z1) * s;
      const cx = rx + rw / 2;
      const cy = ry + rh / 2;
      let res = '<rect x="' + rx + '" y="' + ry + '" width="' + rw + '" height="' + rh + '" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"/>';
      if (label1) {
        res += '<text x="' + cx + '" y="' + (label2 ? cy - 4 : cy + 4) + '" fill="' + (textColor || '#f8fafc') + '" font-size="9.8" font-weight="700" text-anchor="middle">' + label1 + '</text>';
      }
      if (label2) {
        res += '<text x="' + cx + '" y="' + (cy + 10) + '" fill="#cbd5e1" font-size="8.6" text-anchor="middle">' + label2 + '</text>';
      }
      return res;
    }

    let out = '<svg viewBox="0 0 1070 675" role="img" aria-label="Plantas Baixas dos 3 Níveis da Casa v2.0">' + svgDefs();
    out += '<rect x="0" y="0" width="1070" height="675" fill="#141a24"/>';
    out += '<text x="535" y="28" fill="#f8fafc" font-size="16" font-weight="700" text-anchor="middle">PLANTAS BAIXAS v2.0 — OS 3 NÍVEIS LADO A LADO (FUNDO ↑ · RUA ↓)</text>';

    // ---------------- FLOOR 1: SUBSOLO (-3,0 m) ----------------
    const o1 = origins[0];
    out += '<text x="' + (o1 + 5 * s) + '" y="56" fill="#fca5a5" font-size="13" font-weight="700" text-anchor="middle">1. SUBSOLO (-3,0 m)</text>';
    out += '<rect x="' + o1 + '" y="' + topY + '" width="' + (10 * s) + '" height="' + (20 * s) + '" fill="#0c111a" stroke="#475569" stroke-width="2"/>';

    // Backyard & Pool (Z = 0..4)
    out += roomRect(o1, 0, 10, 0, 4.0, '#12262f', '#38bdf8', '', '');
    out += roomRect(o1, 0.9, 5.4, 0.7, 3.6, '#0891b2', '#67e8f9', 'PISCINA', '4,5 × 2,9 m', '#ecfeff');
    out += roomRect(o1, 9.0, 10.0, 0.9, 4.0, '#1e3a5f', '#38bdf8', 'Esc.', 'Ext.', '#bae6fd');

    // Left void Garage + Ramp
    out += roomRect(o1, 0, 5.0, 4.0, 12.6, '#131924', '#475569', 'GARAGEM VAZADA', '(sob pilares 6 m)', '#cbd5e1');
    out += roomRect(o1, 0, 5.0, 12.6, 20.0, '#2a3342', '#94a3b8', 'RAMPA CARROS', '0,0 m → -3,0 m', '#e2e8f0');

    // Right Red Block: Gourmet (4..7.95), BWC Subsolo (7.95..9.45), Open Garage Bay (9.45..15), Laundry+Tools under social entry (15..18.6)!
    out += roomRect(o1, 5.0, 9.0, 4.0, 7.95, sk ? 'rgba(220,38,38,0.38)' : '#2d2125', '#ef4444', 'COZ. GOURMET', '4,0 × 4,0 m', '#fecaca');
    out += roomRect(o1, 7.45, 9.0, 7.95, 9.45, '#134e4a', '#2dd4bf', 'BWC', 'Subsolo', '#ccfbf1');
    out += roomRect(o1, 5.0, 9.0, 9.45, 15.0, sk ? 'rgba(220,38,38,0.22)' : '#1c2330', '#ef4444', 'GARAGEM LIVRE', '(zero conflito!)', '#e2e8f0');
    out += roomRect(o1, 5.0, 8.7, 15.0, 16.85, '#3b2429', '#f87171', 'LAVANDERIA', '(sob entrada)', '#fecaca');
    out += roomRect(o1, 5.0, 8.7, 16.85, 18.65, '#3b2429', '#f87171', 'FERRAMENTARIA', '(lado rampa)', '#fecaca');
    out += roomRect(o1, 9.0, 10.0, 4.0, 20.0, 'url(#earthHatch)', '#64748b', '', '');
    out += roomRect(o1, 8.7, 9.0, 15.0, 20.0, 'url(#earthHatch)', '#64748b', '', '');
    out += roomRect(o1, 5.0, 8.7, 18.65, 20.0, 'url(#earthHatch)', '#64748b', '', '');

    // 2 Parked Cars outlines
    out += roomRect(o1, 1.5, 3.3, 7.8, 12.0, 'rgba(148,163,184,0.22)', '#94a3b8', 'Carro 1', '', '#e2e8f0');
    out += roomRect(o1, 6.1, 7.9, 10.3, 14.5, 'rgba(148,163,184,0.22)', '#94a3b8', 'Carro 2', '', '#e2e8f0');

    // Spiral stair (X=5.8, Z=8.7)
    out += spiralIcon(o1 + 5.8 * s, topY + 8.7 * s, 0.7 * s);
    // 4 Left 6m Pillars against wall
    [4.22, 7.6, 11.2, 14.78].forEach(function (pz) {
      out += '<rect x="' + (o1 + 2) + '" y="' + (topY + pz * s - 4) + '" width="8" height="8" fill="#cbd5e1"/>';
    });

    // ---------------- FLOOR 2: TÉRREO (0,0 m) ----------------
    const o2 = origins[1];
    out += '<text x="' + (o2 + 5 * s) + '" y="56" fill="#fde047" font-size="13" font-weight="700" text-anchor="middle">2. TÉRREO (0,0 m — NÍVEL DA RUA)</text>';
    out += '<rect x="' + o2 + '" y="' + topY + '" width="' + (10 * s) + '" height="' + (20 * s) + '" fill="#0c111a" stroke="#475569" stroke-width="2"/>';

    // Open voids (Backyard below & Left pilotis below)
    out += roomRect(o2, 0, 10.0, 0, 4.0, 'url(#voidHatch)', '#334155', 'QUINTAL / PISCINA', '(nível -3,0 m abaixo)', '#64748b');
    out += roomRect(o2, 0, 5.0, 4.0, 15.0, 'url(#voidHatch)', '#334155', 'VÃO ABERTO', '(garagem abaixo)', '#64748b');
    out += roomRect(o2, 0, 5.0, 15.0, 20.0, '#1e2532', '#64748b', 'RAMPA DESCENDO', '(0 → -3 m)', '#94a3b8');

    // Cozinha, Lavabo Térreo, Sala Pé-Direito Duplo, Entrada Plana, Mini Jardim, Corredor Direito!
    out += roomRect(o2, 5.0, 9.0, 4.0, 7.95, sk ? 'rgba(234,179,8,0.34)' : '#2c291f', '#eab308', 'COZINHA', '4,0 × 4,0 m (h=3m)', '#fef08a');
    out += roomRect(o2, 7.45, 9.0, 7.95, 9.45, '#134e4a', '#2dd4bf', 'LAVABO', 'Prumada dir.', '#ccfbf1');
    out += roomRect(o2, 5.0, 9.0, 9.45, 15.0, sk ? 'rgba(234,179,8,0.24)' : '#25241e', '#eab308', 'SALA ESTAR / JANTAR', 'Pé-direito duplo (6 m)', '#fef08a');
    out += roomRect(o2, 5.0, 8.65, 15.0, 20.0, '#1e2c3a', '#38bdf8', 'ENTRADA SOCIAL', '100% plana (0 m)', '#bae6fd');
    out += roomRect(o2, 8.65, 10.0, 15.0, 20.0, '#173b27', '#22c55e', 'MINI', 'JARDIM', '#bbf7d0');
    out += roomRect(o2, 9.0, 10.0, 4.0, 15.0, '#172e45', '#38bdf8', '', '');
    out += '<text x="' + (o2 + 9.5 * s) + '" y="' + (topY + 9.5 * s) + '" fill="#7dd3fc" font-size="9" font-weight="700" text-anchor="middle" transform="rotate(-90 ' + (o2 + 9.5 * s) + ' ' + (topY + 9.5 * s) + ')">CORREDOR DIR. 1 m</text>';
    out += roomRect(o2, 9.0, 10.0, 0.9, 4.0, '#1e3a5f', '#38bdf8', 'Esc.', '↓-3m', '#bae6fd');

    out += spiralIcon(o2 + 5.8 * s, topY + 8.7 * s, 0.7 * s);

    // ---------------- FLOOR 3: ANDAR SUPERIOR (+3,0 a +6,0 m) ----------------
    const o3 = origins[2];
    out += '<text x="' + (o3 + 5 * s) + '" y="56" fill="#86efac" font-size="13" font-weight="700" text-anchor="middle">3. SUPERIOR (+3,0 a +6,0 m)</text>';
    out += '<rect x="' + o3 + '" y="' + topY + '" width="' + (10 * s) + '" height="' + (20 * s) + '" fill="#0c111a" stroke="#475569" stroke-width="2"/>';

    // Voids around upper block
    out += roomRect(o3, 0, 10.0, 0, 4.0, 'url(#voidHatch)', '#334155', 'QUINTAL / PISCINA', '(abaixo)', '#64748b');
    out += roomRect(o3, 0, 1.6, 4.0, 15.0, 'url(#voidHatch)', '#334155', '', '');
    out += roomRect(o3, 9.0, 10.0, 4.0, 15.0, 'url(#voidHatch)', '#334155', '', '');
    out += roomRect(o3, 0, 10.0, 15.0, 20.0, 'url(#voidHatch)', '#334155', 'RECUO FRONTAL', '(rampa + entrada)', '#64748b');

    // 5m Structural Beams dashed across X=0..5
    [4.22, 7.6, 11.2, 14.78].forEach(function (pz) {
      out += '<line x1="' + o3 + '" y1="' + (topY + pz * s) + '" x2="' + (o3 + 5 * s) + '" y2="' + (topY + pz * s) + '" stroke="#94a3b8" stroke-width="2.2" stroke-dasharray="5 3"/>';
    });

    // Left Optimized Block (X = 1.6..5.0 -> 3.4m wide!): Suíte, BWC Suíte, Q2, BWC Social, Q1!
    out += roomRect(o3, 1.6, 5.0, 4.0, 6.5, sk ? 'rgba(34,197,94,0.34)' : '#1c3127', '#22c55e', 'SUÍTE MASTER', '3,4 × 2,5 m', '#bbf7d0');
    out += roomRect(o3, 1.6, 5.0, 6.5, 7.8, '#134e4a', '#2dd4bf', 'BWC SUÍTE', '3,4 × 1,3 m', '#ccfbf1');
    out += roomRect(o3, 1.6, 5.0, 7.8, 10.6, sk ? 'rgba(34,197,94,0.3)' : '#1d2d25', '#22c55e', 'QUARTO 2', '3,4 × 2,8 m', '#bbf7d0');
    out += roomRect(o3, 1.6, 5.0, 10.6, 12.1, '#134e4a', '#2dd4bf', 'BWC SOCIAL', '3,4 × 1,5 m', '#ccfbf1');
    out += roomRect(o3, 1.6, 5.0, 12.1, 15.0, sk ? 'rgba(34,197,94,0.34)' : '#1d2d25', '#22c55e', 'QUARTO 1', '3,4 × 2,9 m', '#bbf7d0');

    // Right side: Escritório Aberto (Z=4..7.95), Passarela em L (X=5..6.15), Vazio Pé-Direito Duplo da Sala!
    out += roomRect(o3, 5.0, 9.0, 4.0, 7.95, sk ? 'rgba(74,222,128,0.26)' : '#1c2b35', '#38bdf8', 'ESCRITÓRIO ABERTO', '(sobre a cozinha)', '#bae6fd');
    out += roomRect(o3, 6.15, 9.0, 9.45, 15.0, 'url(#voidHatch)', '#eab308', 'VAZIO DA SALA', '(pé-direito duplo)', '#fde047');
    out += roomRect(o3, 5.0, 6.15, 9.45, 15.0, 'rgba(34,197,94,0.28)', '#22c55e', '', '');
    out += '<text x="' + (o3 + 5.58 * s) + '" y="' + (topY + 12.2 * s) + '" fill="#86efac" font-size="9" font-weight="700" text-anchor="middle" transform="rotate(-90 ' + (o3 + 5.58 * s) + ' ' + (topY + 12.2 * s) + ')">PASSARELA EM L</text>';
    out += roomRect(o3, 6.5, 9.0, 7.95, 9.45, 'rgba(34,197,94,0.22)', '#22c55e', 'Virada L', '', '#86efac');

    out += spiralIcon(o3 + 5.8 * s, topY + 8.7 * s, 0.7 * s);

    if (state.dims) {
      out += dimH(o1, o1 + 10 * s, topY + 20 * s + 24, "10,0 m");
      out += dimH(o2, o2 + 10 * s, topY + 20 * s + 24, "10,0 m");
      out += dimH(o3 + 1.6 * s, o3 + 5.0 * s, topY + 20 * s + 24, "3,4 m");
      out += dimH(o3 + 5.0 * s, o3 + 9.0 * s, topY + 20 * s + 24, "4,0 m");
      out += dimV(o1 - 14, topY, topY + 20 * s, "20,0 m", "left");
    }

    out += '<text x="535" y="662" fill="#94a3b8" font-size="11" text-anchor="middle">Prumadas hidráulicas alinhadas: (1) BWC Subsolo + Lavabo Térreo à direita · (2) BWC Social + BWC Suíte à esquerda (todos com ventilação natural)</text>';
    out += '</svg>';
    return out;
  }

  // Shared 10m Cross-Section Helper
  function crossMap() {
    const scale = 56;
    const ox = 180;
    const y0 = 440;
    return {
      s: scale,
      x: function (m) { return ox + m * scale; },
      y: function (m) { return y0 - m * scale; }
    };
  }

  function renderCrossRoof(M) {
    const xL = M.x(1.0), xR = M.x(9.6), xMid = M.x(5.3);
    const yEave = M.y(6.0), yRidge = M.y(7.35);
    return (
      '<g>' +
      '<polygon points="' + M.x(1.6) + ',' + M.y(6) + ' ' + M.x(9) + ',' + M.y(6) + ' ' + xMid + ',' + M.y(7.2) + '" fill="#e5e0d6" stroke="#334155" stroke-width="1.5"/>' +
      '<polyline points="' + xL + ',' + yEave + ' ' + xMid + ',' + yRidge + ' ' + xR + ',' + yEave + '" fill="none" stroke="#334155" stroke-width="11"/>' +
      '<polyline points="' + xL + ',' + yEave + ' ' + xMid + ',' + yRidge + ' ' + xR + ',' + yEave + '" fill="none" stroke="#64748b" stroke-width="4"/>' +
      '<rect x="' + (xL - 7) + '" y="' + (yEave - 2) + '" width="12" height="9" rx="2" fill="#0f172a" stroke="#94a3b8" stroke-width="1"/>' +
      '<rect x="' + (xR - 5) + '" y="' + (yEave - 2) + '" width="12" height="9" rx="2" fill="#0f172a" stroke="#94a3b8" stroke-width="1"/>' +
      '<line x1="' + M.x(0.38) + '" y1="' + (yEave + 6) + '" x2="' + M.x(0.38) + '" y2="' + M.y(-3) + '" stroke="#475569" stroke-width="3.5" stroke-dasharray="8 2"/>' +
      '<line x1="' + M.x(9.08) + '" y1="' + (yEave + 6) + '" x2="' + M.x(9.08) + '" y2="' + M.y(0) + '" stroke="#475569" stroke-width="3.5" stroke-dasharray="8 2"/>' +
      '</g>'
    );
  }

  // VIEW 2: FACHADA FRONTAL v2.0
  function buildFacade() {
    const M = crossMap();
    const sk = state.sketch;
    let out = '<svg viewBox="0 0 960 695" role="img" aria-label="Fachada Frontal v2.0">' + svgDefs();
    out += '<rect x="0" y="0" width="960" height="695" fill="#141a24"/>';
    out += '<rect x="' + M.x(-0.8) + '" y="' + M.y(8.1) + '" width="' + (11.6 * M.s) + '" height="' + (8.1 * M.s) + '" fill="url(#skyGrad)" opacity="0.65"/>';
    out += '<text x="480" y="30" fill="#f8fafc" font-size="16" font-weight="700" text-anchor="middle">FACHADA FRONTAL v2.0 — QUARTOS 3,4 m + MINI JARDIM + LAVANDERIA SOB ENTRADA</text>';

    out += '<rect x="' + M.x(-0.8) + '" y="' + M.y(0) + '" width="' + (0.8 * M.s) + '" height="' + (3.6 * M.s) + '" fill="url(#earthHatch)" stroke="#64748b"/>';
    out += '<rect x="' + M.x(10) + '" y="' + M.y(0) + '" width="' + (0.8 * M.s) + '" height="' + (3.6 * M.s) + '" fill="url(#earthHatch)" stroke="#64748b"/>';
    out += '<rect x="' + M.x(0) + '" y="' + M.y(-3) + '" width="' + (10 * M.s) + '" height="' + (0.6 * M.s) + '" fill="url(#earthHatch)"/>';

    // Left Void & Ramp
    out += '<rect x="' + M.x(0) + '" y="' + M.y(3) + '" width="' + (5 * M.s) + '" height="' + (6 * M.s) + '" fill="#0b0f17" opacity="0.88"/>';
    out += '<polygon points="' + M.x(0.35) + ',' + M.y(0) + ' ' + M.x(4.9) + ',' + M.y(0) + ' ' + M.x(4.65) + ',' + M.y(-3) + ' ' + M.x(0.55) + ',' + M.y(-3) + '" fill="#475569" opacity="0.52" stroke="#94a3b8" stroke-dasharray="5 4"/>';
    out += '<text x="' + M.x(2.6) + '" y="' + M.y(-1.4) + '" fill="#cbd5e1" font-size="11.5" font-weight="600" text-anchor="middle">RAMPA DESCENDO (-3,0 m)</text>';

    // Buried Lavanderia + Ferramentaria under flat social entrance (X = 5..8.7)
    out += '<rect x="' + M.x(5) + '" y="' + M.y(0) + '" width="' + (3.7 * M.s) + '" height="' + (3 * M.s) + '" fill="' + (sk ? 'rgba(220,38,38,0.34)' : 'rgba(148,163,184,0.18)') + '" stroke="' + (sk ? '#ef4444' : '#64748b') + '" stroke-width="2" stroke-dasharray="6 4"/>';
    out += '<text x="' + M.x(6.85) + '" y="' + M.y(-1.25) + '" fill="#fca5a5" font-size="11" font-weight="600" text-anchor="middle">FERRAMENTARIA + LAVANDERIA</text>';
    out += '<text x="' + M.x(6.85) + '" y="' + M.y(-1.72) + '" fill="#cbd5e1" font-size="9.8" text-anchor="middle">(Sob a entrada social · ao lado da rampa)</text>';

    // 6m Pillar + 5m Beam
    out += '<rect x="' + M.x(0.05) + '" y="' + M.y(3.0) + '" width="' + (0.38 * M.s) + '" height="' + (6.0 * M.s) + '" fill="#94a3b8" stroke="#1e293b" stroke-width="1.5"/>';
    out += '<rect x="' + M.x(0.05) + '" y="' + M.y(3.0) + '" width="' + (4.95 * M.s) + '" height="' + (0.45 * M.s) + '" fill="#7c8591" stroke="#1e293b" stroke-width="1.5"/>';
    out += '<text x="' + M.x(2.6) + '" y="' + M.y(2.71) + '" fill="#f8fafc" font-size="10" font-weight="700" text-anchor="middle">VIGA 5,0 m (Muro → Parede Central)</text>';

    // Upper Bedrooms Block (Optimized 3.4m wide: X = 1.6..5.0!)
    out += '<rect x="' + M.x(1.6) + '" y="' + M.y(6.0) + '" width="' + (3.4 * M.s) + '" height="' + (3.0 * M.s) + '" fill="' + (sk ? 'rgba(34,197,94,0.42)' : '#eae5dc') + '" stroke="' + (sk ? '#22c55e' : '#334155') + '" stroke-width="2.2"/>';
    for (let bx = 1.72; bx <= 2.24; bx += 0.13) {
      out += '<rect x="' + M.x(bx) + '" y="' + M.y(5.8) + '" width="4" height="' + (2.6 * M.s) + '" fill="#9a6437"/>';
    }
    out += '<rect x="' + M.x(2.35) + '" y="' + M.y(5.4) + '" width="' + (1.95 * M.s) + '" height="' + (1.45 * M.s) + '" fill="url(#glassGrad)" stroke="#1e293b" stroke-width="2"/>';
    out += '<text x="' + M.x(3.3) + '" y="' + M.y(3.38) + '" fill="' + (sk ? '#dcfce7' : '#334155') + '" font-size="11" font-weight="700" text-anchor="middle">QUARTOS (3,4 m)</text>';

    // Sala Double-Height Block (X = 5..9, Y = 0..6)
    out += '<rect x="' + M.x(5.0) + '" y="' + M.y(6.0) + '" width="' + (4.0 * M.s) + '" height="' + (6.0 * M.s) + '" fill="' + (sk ? 'rgba(234,179,8,0.34)' : '#f5f2ec') + '" stroke="' + (sk ? '#eab308' : '#334155') + '" stroke-width="2.2"/>';
    out += '<rect x="' + M.x(5.45) + '" y="' + M.y(2.7) + '" width="' + (1.2 * M.s) + '" height="' + (2.7 * M.s) + '" fill="#a46d3d" stroke="#3b2310" stroke-width="2"/>';
    out += '<rect x="' + M.x(6.95) + '" y="' + M.y(5.65) + '" width="' + (1.77 * M.s) + '" height="' + (5.37 * M.s) + '" fill="url(#glassGrad)" stroke="#1e293b" stroke-width="2.4"/>';
    out += '<line x1="' + M.x(7.83) + '" y1="' + M.y(5.65) + '" x2="' + M.x(7.83) + '" y2="' + M.y(0.28) + '" stroke="#1e293b" stroke-width="2"/>';
    [2.05, 3.85].forEach(function (my) {
      out += '<line x1="' + M.x(6.95) + '" y1="' + M.y(my) + '" x2="' + M.x(8.72) + '" y2="' + M.y(my) + '" stroke="#1e293b" stroke-width="2"/>';
    });

    // Mini Jardim + Right Corridor (X = 8.7..10.0)
    out += '<rect x="' + M.x(9.0) + '" y="' + M.y(2.2) + '" width="' + (1.0 * M.s) + '" height="' + (2.2 * M.s) + '" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="1.8"/>';
    out += '<text x="' + M.x(9.5) + '" y="' + M.y(1.1) + '" fill="#86efac" font-size="9.5" font-weight="700" text-anchor="middle" transform="rotate(-90 ' + M.x(9.5) + ' ' + M.y(1.1) + ')">JARDIM + CORREDOR</text>';

    out += renderCrossRoof(M);
    out += '<line x1="' + M.x(-0.8) + '" y1="' + M.y(0) + '" x2="' + M.x(10.8) + '" y2="' + M.y(0) + '" stroke="#38bdf8" stroke-width="2.2"/>';

    if (state.dims) {
      out += levelTag(M.x(-0.9), M.y(7.35), "+7,35 m", "#cbd5e1");
      out += levelTag(M.x(-0.9), M.y(6.0), "+6,00 m", "#93c5fd");
      out += levelTag(M.x(-0.9), M.y(3.0), "+3,00 m", "#86efac");
      out += levelTag(M.x(-0.9), M.y(0.0), "0,00 m (Rua)", "#38bdf8");
      out += levelTag(M.x(-0.9), M.y(-3.0), "-3,00 m", "#fca5a5");

      out += dimH(M.x(0), M.x(1.6), M.y(-3.55), "1,6 m");
      out += dimH(M.x(1.6), M.x(5), M.y(-3.55), "3,4 m (Quartos)");
      out += dimH(M.x(5), M.x(9), M.y(-3.55), "4,0 m (Sala)");
      out += dimH(M.x(9), M.x(10), M.y(-3.55), "1,0 m");
      out += dimV(M.x(10.55), M.y(6.0), M.y(0.0), "6,0 m", "right");
      out += dimV(M.x(10.55), M.y(0.0), M.y(-3.0), "3,0 m", "right");
      out += dimV(M.x(11.35), M.y(6.0), M.y(-3.0), "9,0 m total", "right");
    }

    out += '</svg>';
    return out;
  }

  // VIEW 3: CORTE A (SALA + PASSARELA + ESCADA CARACOL + BWC SOCIAL)
  function buildSectionA() {
    const M = crossMap();
    const sk = state.sketch;
    let out = '<svg viewBox="0 0 960 695" role="img" aria-label="Corte A Seção da Sala v2.0">' + svgDefs();
    out += '<rect x="0" y="0" width="960" height="695" fill="#141a24"/>';
    out += '<text x="480" y="30" fill="#f8fafc" font-size="16" font-weight="700" text-anchor="middle">CORTE A (v2.0) — SALA, PASSARELA EM L, ESCADA CARACOL &amp; BWC SOCIAL</text>';

    out += '<rect x="' + M.x(-0.8) + '" y="' + M.y(0) + '" width="' + (0.8 * M.s) + '" height="' + (3.6 * M.s) + '" fill="url(#earthHatch)" stroke="#64748b"/>';
    out += '<rect x="' + M.x(9) + '" y="' + M.y(0) + '" width="' + (1.8 * M.s) + '" height="' + (3.6 * M.s) + '" fill="url(#earthHatch)" stroke="#64748b"/>';
    out += '<rect x="' + M.x(0) + '" y="' + M.y(-3) + '" width="' + (10 * M.s) + '" height="' + (0.6 * M.s) + '" fill="url(#earthHatch)"/>';

    // Left Void
    out += '<rect x="' + M.x(0) + '" y="' + M.y(3) + '" width="' + (5 * M.s) + '" height="' + (6 * M.s) + '" fill="#0b0f17" stroke="#334155" stroke-width="1.5"/>';
    out += '<text x="' + M.x(2.6) + '" y="' + M.y(0.4) + '" fill="#94a3b8" font-size="12.5" font-weight="700" text-anchor="middle">GARAGEM VAZADA (PILOTIS)</text>';
    out += '<text x="' + M.x(2.6) + '" y="' + M.y(-0.15) + '" fill="#64748b" font-size="10.5" text-anchor="middle">6,0 m livres · Sem interferência de escadas</text>';

    // Red Subsolo (Open Garage + BWC Subsolo at rear)
    out += '<rect x="' + M.x(5) + '" y="' + M.y(0) + '" width="' + (4 * M.s) + '" height="' + (3 * M.s) + '" fill="' + (sk ? 'rgba(220,38,38,0.38)' : '#252c38') + '" stroke="#ef4444" stroke-width="2.5"/>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(-1.25) + '" fill="#fecaca" font-size="12.5" font-weight="700" text-anchor="middle">GARAGEM AMPLA (2 CARROS)</text>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(-1.75) + '" fill="#e2e8f0" font-size="10.5" text-anchor="middle">Ao fundo: BWC Subsolo + Escada Caracol</text>';

    // Yellow Double-Height Living Room
    out += '<rect x="' + M.x(5) + '" y="' + M.y(6) + '" width="' + (4 * M.s) + '" height="' + (6 * M.s) + '" fill="' + (sk ? 'rgba(234,179,8,0.3)' : '#232b38') + '" stroke="#eab308" stroke-width="2.5"/>';
    out += '<text x="' + M.x(7.4) + '" y="' + M.y(2.2) + '" fill="#fef08a" font-size="12.5" font-weight="700" text-anchor="middle">SALA ESTAR / JANTAR</text>';
    out += '<text x="' + M.x(7.4) + '" y="' + M.y(1.7) + '" fill="#e2e8f0" font-size="10.5" text-anchor="middle">Pé-direito duplo (6,0 m)</text>';

    // Spiral stair silhouette in background of living room (X = 5.1..6.5, Y = -3..+3)
    out += '<rect x="' + M.x(5.1) + '" y="' + M.y(3) + '" width="' + (1.4 * M.s) + '" height="' + (6 * M.s) + '" fill="rgba(245,158,11,0.12)" stroke="#f59e0b" stroke-width="1.6" stroke-dasharray="4 3"/>';
    out += '<line x1="' + M.x(5.8) + '" y1="' + M.y(-3) + '" x2="' + M.x(5.8) + '" y2="' + M.y(3.9) + '" stroke="#f59e0b" stroke-width="3"/>';
    out += '<text x="' + M.x(5.8) + '" y="' + M.y(0.6) + '" fill="#fcd34d" font-size="9.5" font-weight="700" text-anchor="middle">Caracol</text>';

    // 6m Pillar + 5m Beam
    out += '<rect x="' + M.x(0.05) + '" y="' + M.y(3.0) + '" width="' + (0.38 * M.s) + '" height="' + (6.0 * M.s) + '" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>';
    out += '<rect x="' + M.x(0.05) + '" y="' + M.y(3.0) + '" width="' + (4.95 * M.s) + '" height="' + (0.45 * M.s) + '" fill="#64748b" stroke="#0f172a" stroke-width="1.5"/>';

    // Green Bedrooms (Optimized 3.4m wide: X=1.6..5.0) + Passarela
    out += '<rect x="' + M.x(1.6) + '" y="' + M.y(6) + '" width="' + (3.4 * M.s) + '" height="' + (3 * M.s) + '" fill="' + (sk ? 'rgba(34,197,94,0.36)' : '#1e2f28') + '" stroke="#22c55e" stroke-width="2.5"/>';
    out += '<text x="' + M.x(3.3) + '" y="' + M.y(4.65) + '" fill="#bbf7d0" font-size="12" font-weight="700" text-anchor="middle">Q1 / BWC SOCIAL / Q2</text>';
    out += '<text x="' + M.x(3.3) + '" y="' + M.y(4.15) + '" fill="#dcfce7" font-size="10.5" text-anchor="middle">Largura otimizada: 3,4 m</text>';

    // Passarela
    out += '<rect x="' + M.x(5) + '" y="' + M.y(6) + '" width="' + (1.15 * M.s) + '" height="' + (3 * M.s) + '" fill="rgba(34,197,94,0.22)" stroke="#22c55e" stroke-width="2" stroke-dasharray="5 3"/>';
    out += '<rect x="' + M.x(5) + '" y="' + M.y(3.15) + '" width="' + (1.18 * M.s) + '" height="' + (0.22 * M.s) + '" fill="#22c55e"/>';
    out += '<text x="' + M.x(5.58) + '" y="' + M.y(4.6) + '" fill="#86efac" font-size="10" font-weight="700" text-anchor="middle">Passarela</text>';

    // Right Corridor
    out += '<rect x="' + M.x(9) + '" y="' + M.y(2.2) + '" width="' + (1 * M.s) + '" height="' + (2.2 * M.s) + '" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>';
    out += '<text x="' + M.x(9.5) + '" y="' + M.y(1.1) + '" fill="#7dd3fc" font-size="10" font-weight="700" text-anchor="middle" transform="rotate(-90 ' + M.x(9.5) + ' ' + M.y(1.1) + ')">CORREDOR 1 m</text>';

    out += renderCrossRoof(M);
    out += '<line x1="' + M.x(-0.8) + '" y1="' + M.y(0) + '" x2="' + M.x(10.8) + '" y2="' + M.y(0) + '" stroke="#38bdf8" stroke-width="2"/>';

    if (state.dims) {
      out += levelTag(M.x(-0.9), M.y(6.0), "+6,00 m", "#93c5fd");
      out += levelTag(M.x(-0.9), M.y(3.0), "+3,00 m", "#86efac");
      out += levelTag(M.x(-0.9), M.y(0.0), "0,00 m", "#38bdf8");
      out += levelTag(M.x(-0.9), M.y(-3.0), "-3,00 m", "#fca5a5");
      out += dimH(M.x(0), M.x(1.6), M.y(-3.55), "1,6 m");
      out += dimH(M.x(1.6), M.x(5), M.y(-3.55), "3,4 m");
      out += dimH(M.x(5), M.x(9), M.y(-3.55), "4,0 m");
      out += dimH(M.x(9), M.x(10), M.y(-3.55), "1,0 m");
    }

    out += '</svg>';
    return out;
  }

  // VIEW 4: CORTE B (COZINHA, SUÍTE + ESCRITÓRIO + PRUMADA BANHEIROS)
  function buildSectionB() {
    const M = crossMap();
    const sk = state.sketch;
    let out = '<svg viewBox="0 0 960 695" role="img" aria-label="Corte B Seção da Cozinha, Suíte e Escritório v2.0">' + svgDefs();
    out += '<rect x="0" y="0" width="960" height="695" fill="#141a24"/>';
    out += '<text x="480" y="30" fill="#f8fafc" font-size="16" font-weight="700" text-anchor="middle">CORTE B (v2.0) — COZINHA, GOURMET, SUÍTE &amp; ESCRITÓRIO</text>';

    out += '<rect x="' + M.x(-0.8) + '" y="' + M.y(0) + '" width="' + (0.8 * M.s) + '" height="' + (3.6 * M.s) + '" fill="url(#earthHatch)" stroke="#64748b"/>';
    out += '<rect x="' + M.x(9) + '" y="' + M.y(0) + '" width="' + (1.8 * M.s) + '" height="' + (3.6 * M.s) + '" fill="url(#earthHatch)" stroke="#64748b"/>';
    out += '<rect x="' + M.x(0) + '" y="' + M.y(-3) + '" width="' + (10 * M.s) + '" height="' + (0.6 * M.s) + '" fill="url(#earthHatch)"/>';

    out += '<rect x="' + M.x(0) + '" y="' + M.y(3) + '" width="' + (5 * M.s) + '" height="' + (6 * M.s) + '" fill="#0b0f17" stroke="#334155" stroke-width="1.5"/>';
    out += '<text x="' + M.x(2.6) + '" y="' + M.y(-0.8) + '" fill="#38bdf8" font-size="12.5" font-weight="700" text-anchor="middle">VÃO ABERTO → PISCINA &amp; QUINTAL</text>';

    // Red Gourmet + BWC Subsolo prumada cue
    out += '<rect x="' + M.x(5) + '" y="' + M.y(0) + '" width="' + (4 * M.s) + '" height="' + (3 * M.s) + '" fill="' + (sk ? 'rgba(220,38,38,0.4)' : '#252c38') + '" stroke="#ef4444" stroke-width="2.5"/>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(-1.25) + '" fill="#fecaca" font-size="12.5" font-weight="700" text-anchor="middle">COZINHA GOURMET</text>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(-1.75) + '" fill="#99f6e4" font-size="10" text-anchor="middle">(Com BWC Subsolo na divisão p/ garagem)</text>';

    // Yellow Kitchen + Lavabo prumada cue
    out += '<rect x="' + M.x(5) + '" y="' + M.y(3) + '" width="' + (4 * M.s) + '" height="' + (3 * M.s) + '" fill="' + (sk ? 'rgba(234,179,8,0.34)' : '#232b38') + '" stroke="#eab308" stroke-width="2.5"/>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(1.6) + '" fill="#fef08a" font-size="12.5" font-weight="700" text-anchor="middle">COZINHA (3,0 m)</text>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(1.1) + '" fill="#99f6e4" font-size="10" text-anchor="middle">(Lavabo Térreo alinhado acima do BWC Subsolo)</text>';

    // 6m Pillar + 5m Beam
    out += '<rect x="' + M.x(0.05) + '" y="' + M.y(3.0) + '" width="' + (0.38 * M.s) + '" height="' + (6.0 * M.s) + '" fill="#94a3b8" stroke="#0f172a" stroke-width="1.5"/>';
    out += '<rect x="' + M.x(0.05) + '" y="' + M.y(3.0) + '" width="' + (4.95 * M.s) + '" height="' + (0.45 * M.s) + '" fill="#64748b" stroke="#0f172a" stroke-width="1.5"/>';

    // Upper: Left SUÍTE (3.4m wide!) + Right Escritório Aberto
    out += '<rect x="' + M.x(1.6) + '" y="' + M.y(6) + '" width="' + (3.4 * M.s) + '" height="' + (3 * M.s) + '" fill="' + (sk ? 'rgba(34,197,94,0.36)' : '#1e2f28') + '" stroke="#22c55e" stroke-width="2.5"/>';
    out += '<text x="' + M.x(3.3) + '" y="' + M.y(4.65) + '" fill="#bbf7d0" font-size="12.5" font-weight="700" text-anchor="middle">SUÍTE MASTER</text>';
    out += '<text x="' + M.x(3.3) + '" y="' + M.y(4.15) + '" fill="#99f6e4" font-size="10.5" text-anchor="middle">c/ BWC privativo · Vista Piscina</text>';

    out += '<rect x="' + M.x(5) + '" y="' + M.y(6) + '" width="' + (4 * M.s) + '" height="' + (3 * M.s) + '" fill="' + (sk ? 'rgba(74,222,128,0.28)' : '#1d2d35') + '" stroke="#38bdf8" stroke-width="2.2"/>';
    out += '<line x1="' + M.x(1.6) + '" y1="' + M.y(3) + '" x2="' + M.x(9) + '" y2="' + M.y(3) + '" stroke="#22c55e" stroke-width="3"/>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(4.65) + '" fill="#bae6fd" font-size="12.5" font-weight="700" text-anchor="middle">ESCRITÓRIO ABERTO</text>';
    out += '<text x="' + M.x(7) + '" y="' + M.y(4.15) + '" fill="#e2e8f0" font-size="10.5" text-anchor="middle">Na mesma reta da Suíte</text>';

    out += '<rect x="' + M.x(9) + '" y="' + M.y(2.2) + '" width="' + (1 * M.s) + '" height="' + (2.2 * M.s) + '" fill="rgba(56,189,248,0.22)" stroke="#38bdf8" stroke-width="2"/>';
    out += '<text x="' + M.x(9.5) + '" y="' + M.y(1.1) + '" fill="#7dd3fc" font-size="10" font-weight="700" text-anchor="middle" transform="rotate(-90 ' + M.x(9.5) + ' ' + M.y(1.1) + ')">CORREDOR 1 m</text>';

    out += renderCrossRoof(M);
    out += '<line x1="' + M.x(-0.8) + '" y1="' + M.y(0) + '" x2="' + M.x(10.8) + '" y2="' + M.y(0) + '" stroke="#38bdf8" stroke-width="2"/>';

    if (state.dims) {
      out += levelTag(M.x(-0.9), M.y(6.0), "+6,00 m", "#93c5fd");
      out += levelTag(M.x(-0.9), M.y(3.0), "+3,00 m", "#86efac");
      out += levelTag(M.x(-0.9), M.y(0.0), "0,00 m", "#38bdf8");
      out += levelTag(M.x(-0.9), M.y(-3.0), "-3,00 m", "#fca5a5");
      out += dimH(M.x(1.6), M.x(5), M.y(-3.55), "3,4 m (Suíte)");
      out += dimH(M.x(5), M.x(9), M.y(-3.55), "4,0 m (Coz./Escr.)");
      out += dimV(M.x(10.55), M.y(6.0), M.y(3.0), "3,0 m", "right");
      out += dimV(M.x(10.55), M.y(3.0), M.y(0.0), "3,0 m", "right");
      out += dimV(M.x(10.55), M.y(0.0), M.y(-3.0), "3,0 m", "right");
    }

    out += '</svg>';
    return out;
  }

  // VIEW 5: CORTE LONGITUDINAL v2.0 (20m: Rua -> Ferram/Lavand sob entrada -> Garagem -> Prumada Banheiros/Caracol -> Gourmet/Cozinha/Escritório -> Piscina)
  function buildLongitudinal() {
    const s = 38;
    const ox = 110;
    const y0 = 420;
    const x = function (m) { return ox + m * s; }; // m = 0 (Rua) -> 20 (Fundo)
    const y = function (m) { return y0 - m * s; };
    const sk = state.sketch;

    let out = '<svg viewBox="0 0 960 640" role="img" aria-label="Corte Longitudinal v2.0 de 20 metros">' + svgDefs();
    out += '<rect x="0" y="0" width="960" height="640" fill="#141a24"/>';
    out += '<text x="480" y="30" fill="#f8fafc" font-size="16" font-weight="700" text-anchor="middle">CORTE LONGITUDINAL v2.0 — PRUMADA ÚNICA + LAVANDERIA SOB ENTRADA (20 m)</text>';

    out += '<rect x="' + x(-1) + '" y="' + y(-3) + '" width="' + (22 * s) + '" height="' + (1 * s) + '" fill="url(#earthHatch)"/>';

    // Ramp dotted on left (0..7.4m)
    out += '<line x1="' + x(0) + '" y1="' + y(0) + '" x2="' + x(7.4) + '" y2="' + y(-3) + '" stroke="#cbd5e1" stroke-width="2.2" stroke-dasharray="6 4"/>';

    // Flat Social Entry + Mini Jardim (0..5m at Y=0)
    out += '<line x1="' + x(-1) + '" y1="' + y(0) + '" x2="' + x(5) + '" y2="' + y(0) + '" stroke="#38bdf8" stroke-width="4"/>';
    out += '<text x="' + x(2.5) + '" y="' + y(0.45) + '" fill="#7dd3fc" font-size="10.5" font-weight="700" text-anchor="middle">Entrada Plana + Mini Jardim</text>';

    // UNDER ENTRY: Ferramentaria (1.3..3.15m) + Lavanderia (3.15..5.0m)
    out += '<rect x="' + x(1.3) + '" y="' + y(0) + '" width="' + (1.85 * s) + '" height="' + (3 * s) + '" fill="#3b2429" stroke="#f87171" stroke-width="1.8"/>';
    out += '<text x="' + x(2.22) + '" y="' + y(-1.45) + '" fill="#fecaca" font-size="9.2" font-weight="700" text-anchor="middle">Ferram.</text>';
    out += '<rect x="' + x(3.15) + '" y="' + y(0) + '" width="' + (1.85 * s) + '" height="' + (3 * s) + '" fill="#3b2429" stroke="#f87171" stroke-width="1.8"/>';
    out += '<text x="' + x(4.08) + '" y="' + y(-1.45) + '" fill="#fecaca" font-size="9.2" font-weight="700" text-anchor="middle">Lavand.</text>';

    // GARAGEM AMPLA (5.0..10.55m, Y=-3..0)
    out += '<rect x="' + x(5.0) + '" y="' + y(0) + '" width="' + (5.55 * s) + '" height="' + (3 * s) + '" fill="' + (sk ? 'rgba(220,38,38,0.28)' : '#1c222e') + '" stroke="#ef4444" stroke-width="2"/>';
    out += '<text x="' + x(7.78) + '" y="' + y(-1.45) + '" fill="#f8fafc" font-size="11.5" font-weight="700" text-anchor="middle">GARAGEM AMPLA (LIVRE)</text>';

    // PRUMADA BANHEIROS + ESCADA CARACOL (10.55..12.05m): Subsolo BWC + Térreo Lavabo + Caracol 3 Níveis!
    out += '<rect x="' + x(10.55) + '" y="' + y(0) + '" width="' + (1.5 * s) + '" height="' + (3 * s) + '" fill="#134e4a" stroke="#2dd4bf" stroke-width="2"/>';
    out += '<text x="' + x(11.3) + '" y="' + y(-1.35) + '" fill="#ccfbf1" font-size="9.5" font-weight="700" text-anchor="middle">BWC</text>';
    out += '<text x="' + x(11.3) + '" y="' + y(-1.8) + '" fill="#99f6e4" font-size="8.5" text-anchor="middle">Subsolo</text>';

    out += '<rect x="' + x(10.55) + '" y="' + y(3) + '" width="' + (1.5 * s) + '" height="' + (3 * s) + '" fill="#134e4a" stroke="#2dd4bf" stroke-width="2"/>';
    out += '<text x="' + x(11.3) + '" y="' + y(1.6) + '" fill="#ccfbf1" font-size="9.5" font-weight="700" text-anchor="middle">LAVABO</text>';
    out += '<text x="' + x(11.3) + '" y="' + y(1.15) + '" fill="#99f6e4" font-size="8.5" text-anchor="middle">Térreo</text>';

    // Spiral axis overlay
    out += '<line x1="' + x(11.3) + '" y1="' + y(-3) + '" x2="' + x(11.3) + '" y2="' + y(3.6) + '" stroke="#f59e0b" stroke-width="2.5" stroke-dasharray="4 3"/>';

    // Cozinha Gourmet (12.05..16.0m)
    out += '<rect x="' + x(12.05) + '" y="' + y(0) + '" width="' + (3.95 * s) + '" height="' + (3 * s) + '" fill="' + (sk ? 'rgba(220,38,38,0.4)' : '#2a2224') + '" stroke="#ef4444" stroke-width="2"/>';
    out += '<text x="' + x(14.0) + '" y="' + y(-1.45) + '" fill="#fecaca" font-size="11.5" font-weight="700" text-anchor="middle">COZINHA GOURMET</text>';

    // Sala Pé-Direito Duplo (5.0..10.55m, Y=0..6)
    out += '<rect x="' + x(5.0) + '" y="' + y(6) + '" width="' + (5.55 * s) + '" height="' + (6 * s) + '" fill="' + (sk ? 'rgba(234,179,8,0.28)' : '#232b38') + '" stroke="#eab308" stroke-width="2.4"/>';
    out += '<text x="' + x(7.78) + '" y="' + y(1.55) + '" fill="#fef08a" font-size="12" font-weight="700" text-anchor="middle">SALA PÉ-DIREITO DUPLO</text>';

    // Passarela em L (5.0..12.05m at Y=3)
    out += '<rect x="' + x(5.05) + '" y="' + y(4.05) + '" width="' + (7.0 * s) + '" height="' + (1.05 * s) + '" fill="rgba(34,197,94,0.2)" stroke="#22c55e" stroke-width="2" stroke-dasharray="6 3"/>';
    out += '<line x1="' + x(5.05) + '" y1="' + y(3.0) + '" x2="' + x(12.05) + '" y2="' + y(3.0) + '" stroke="#22c55e" stroke-width="4"/>';
    out += '<text x="' + x(8.5) + '" y="' + y(3.55) + '" fill="#bbf7d0" font-size="10" font-weight="700" text-anchor="middle">PASSARELA EM L (Q1 · BWC Soc · Q2 · Suíte)</text>';

    // Cozinha (12.05..16.0m, Y=0..3) + Escritório (Y=3..6)
    out += '<rect x="' + x(12.05) + '" y="' + y(3) + '" width="' + (3.95 * s) + '" height="' + (3 * s) + '" fill="' + (sk ? 'rgba(234,179,8,0.36)' : '#28303e') + '" stroke="#eab308" stroke-width="2.2"/>';
    out += '<text x="' + x(14.0) + '" y="' + y(1.5) + '" fill="#fef08a" font-size="11.5" font-weight="700" text-anchor="middle">COZINHA (3 m)</text>';

    out += '<rect x="' + x(12.05) + '" y="' + y(6) + '" width="' + (3.95 * s) + '" height="' + (3 * s) + '" fill="' + (sk ? 'rgba(34,197,94,0.32)' : '#1d2d35') + '" stroke="#22c55e" stroke-width="2.2"/>';
    out += '<text x="' + x(14.0) + '" y="' + y(4.55) + '" fill="#bbf7d0" font-size="11.5" font-weight="700" text-anchor="middle">ESCRITÓRIO ABERTO</text>';

    // Roof
    out += '<rect x="' + x(4.5) + '" y="' + y(7.35) + '" width="' + (12.0 * s) + '" height="' + (1.35 * s) + '" fill="#334155" stroke="#64748b" stroke-width="2"/>';
    out += '<text x="' + x(10.5) + '" y="' + y(6.6) + '" fill="#cbd5e1" font-size="11" font-weight="600" text-anchor="middle">TELHADO APARENTE + CALHAS</text>';

    // Pool & Rear Stair (16.0..20.0m)
    out += '<rect x="' + x(16.2) + '" y="' + y(-2.7) + '" width="' + (3.2 * s) + '" height="' + (0.3 * s) + '" fill="#06b6d4" rx="3"/>';
    out += '<text x="' + x(17.9) + '" y="' + y(-2.0) + '" fill="#67e8f9" font-size="11" font-weight="700" text-anchor="middle">PISCINA</text>';
    out += '<line x1="' + x(16.0) + '" y1="' + y(0) + '" x2="' + x(19.1) + '" y2="' + y(-3) + '" stroke="#38bdf8" stroke-width="3" stroke-dasharray="5 3"/>';

    out += '<rect x="' + x(0) + '" y="' + y(2.3) + '" width="7" height="' + (2.3 * s) + '" fill="#94a3b8"/>';
    out += '<rect x="' + x(20) + '" y="' + y(2.2) + '" width="7" height="' + (5.2 * s) + '" fill="#94a3b8"/>';

    if (state.dims) {
      out += levelTag(x(-0.2), y(6.0), "+6,0 m", "#93c5fd");
      out += levelTag(x(-0.2), y(3.0), "+3,0 m", "#86efac");
      out += levelTag(x(-0.2), y(0.0), "0,0 m", "#38bdf8");
      out += levelTag(x(-0.2), y(-3.0), "-3,0 m", "#fca5a5");
      out += dimH(x(0), x(5), y(-3.8), "5,0 m");
      out += dimH(x(5), x(10.55), y(-3.8), "5,55 m (Sala/Gar.)");
      out += dimH(x(10.55), x(12.05), y(-3.8), "1,5 m");
      out += dimH(x(12.05), x(16), y(-3.8), "3,95 m (Coz.)");
      out += dimH(x(16), x(20), y(-3.8), "4,0 m");
      out += dimH(x(0), x(20), y(-4.45), "20,0 m (Comprimento Total)");
    }

    out += '</svg>';
    return out;
  }

  function render(host, legend) {
    let svg = "";
    if (state.view === "plans") svg = buildPlans();
    else if (state.view === "facade") svg = buildFacade();
    else if (state.view === "sectionA") svg = buildSectionA();
    else if (state.view === "sectionB") svg = buildSectionB();
    else svg = buildLongitudinal();

    host.innerHTML = svg;

    if (legend) {
      legend.innerHTML =
        '<span class="legend-item"><span class="swatch" style="background:#ef4444"></span>Subsolo (-3 m): Garagem Livre, Gourmet, Lavanderia &amp; Ferramentaria sob entrada</span>' +
        '<span class="legend-item"><span class="swatch" style="background:#eab308"></span>Térreo (0 m): Sala Pé-Direito Duplo, Cozinha &amp; Escada Caracol</span>' +
        '<span class="legend-item"><span class="swatch" style="background:#22c55e"></span>Superior (+3 a +6 m): Q1, Q2, Suíte (3,4 m), Passarela em L &amp; Escritório</span>' +
        '<span class="legend-item"><span class="swatch" style="background:#2dd4bf"></span>Banheiros (4 total): BWC Subsolo, Lavabo Térreo, BWC Social Sup. &amp; BWC Suíte</span>';
    }
  }

  window.House2D = { init: init };
})();
