(function () {
  "use strict";

  window.addEventListener("DOMContentLoaded", initApp);

  function initApp() {
    initTabs();
    if (window.House2D && typeof window.House2D.init === "function") {
      window.House2D.init();
    }
    init3DScene();
  }

  function initTabs() {
    const tab3d = document.getElementById("tab-3d");
    const tab2d = document.getElementById("tab-2d");
    const panel3d = document.getElementById("panel-3d");
    const panel2d = document.getElementById("panel-2d");
    const btnGo2d = document.getElementById("btn-go-2d");

    function activate(mode) {
      const is3d = mode === "3d";
      tab3d.classList.toggle("is-active", is3d);
      tab3d.setAttribute("aria-selected", String(is3d));
      tab2d.classList.toggle("is-active", !is3d);
      tab2d.setAttribute("aria-selected", String(!is3d));
      panel3d.hidden = !is3d;
      panel2d.hidden = is3d;
      if (is3d && window._house3dResize) window._house3dResize();
    }

    tab3d.addEventListener("click", function () { activate("3d"); });
    tab2d.addEventListener("click", function () { activate("2d"); });
    if (btnGo2d) btnGo2d.addEventListener("click", function () { activate("2d"); });
  }

  function showFallback(msg) {
    const box = document.getElementById("webgl-fallback");
    const txt = document.getElementById("webgl-fallback-msg");
    if (txt && msg) txt.textContent = msg;
    if (box) box.hidden = false;
  }

  function makeCanvasTexture(width, height, drawFn, repeatX, repeatY) {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const ctx = c.getContext("2d");
    drawFn(ctx, width, height);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repeatX && repeatY) tex.repeat.set(repeatX, repeatY);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createTextures() {
    const stucco = makeCanvasTexture(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#f2f0eb";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 3000; i++) {
        const v = 228 + Math.floor(Math.random() * 24);
        ctx.fillStyle = "rgb(" + v + "," + (v - 2) + "," + (v - 5) + ")";
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }, 3, 3);

    const concrete = makeCanvasTexture(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#9aa0a6";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(60,65,72,0.22)";
      ctx.lineWidth = 2;
      for (let y = 0; y < h; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      for (let i = 0; i < 2400; i++) {
        const v = 135 + Math.floor(Math.random() * 35);
        ctx.fillStyle = "rgba(" + v + "," + v + "," + (v + 3) + ",0.45)";
        ctx.fillRect(Math.random() * w, Math.random() * h, 2, 2);
      }
    }, 2, 2);

    const brick = makeCanvasTexture(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#cfc7bc";
      ctx.fillRect(0, 0, w, h);
      const rows = 8, cols = 4, rh = h / rows, cw = w / cols;
      for (let r = 0; r < rows; r++) {
        const offset = (r % 2) * (cw / 2);
        for (let c = -1; c <= cols; c++) {
          const shade = Math.floor(Math.random() * 24) - 12;
          const R = Math.min(255, Math.max(0, 168 + shade));
          const G = Math.min(255, Math.max(0, 88 + Math.floor(shade * 0.7)));
          const B = Math.min(255, Math.max(0, 62 + Math.floor(shade * 0.5)));
          ctx.fillStyle = "rgb(" + R + "," + G + "," + B + ")";
          ctx.fillRect(c * cw + offset + 3, r * rh + 3, cw - 6, rh - 6);
        }
      }
    }, 3, 3);

    const roof = makeCanvasTexture(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#3f4650";
      ctx.fillRect(0, 0, w, h);
      const cols = 8, cw = w / cols;
      for (let c = 0; c < cols; c++) {
        const grad = ctx.createLinearGradient(c * cw, 0, (c + 1) * cw, 0);
        grad.addColorStop(0, "rgba(0,0,0,0.28)");
        grad.addColorStop(0.45, "rgba(255,255,255,0.09)");
        grad.addColorStop(1, "rgba(0,0,0,0.3)");
        ctx.fillStyle = grad;
        ctx.fillRect(c * cw, 0, cw, h);
      }
      ctx.strokeStyle = "rgba(0,0,0,0.25)";
      ctx.lineWidth = 2;
      for (let y = 0; y < h; y += 32) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    }, 6, 4);

    const wood = makeCanvasTexture(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#9b6b43";
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = y % 32 === 0 ? "rgba(65,36,15,0.18)" : "rgba(255,220,180,0.08)";
        ctx.fillRect(0, y, w, 14);
        ctx.fillStyle = "rgba(40,22,10,0.35)";
        ctx.fillRect(0, y + 14, w, 2);
      }
    }, 2, 2);

    const rampTex = makeCanvasTexture(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#7c838d";
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = "rgba(35,40,48,0.28)";
      for (let y = 0; y < h; y += 16) ctx.fillRect(0, y, w, 4);
    }, 2, 6);

    const tile = makeCanvasTexture(256, 256, function (ctx, w, h) {
      ctx.fillStyle = "#d9d4cb";
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(120,115,105,0.26)";
      ctx.lineWidth = 2;
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y <= h; y += 64) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
    }, 4, 4);

    return { stucco, concrete, brick, roof, wood, rampTex, tile };
  }

  function init3DScene() {
    if (typeof THREE === "undefined") {
      showFallback("A biblioteca Three.js não pôde ser carregada (verifique a internet). Use a aba Plantas, Fachada & Cortes 2D, que funciona 100% offline.");
      return;
    }

    const host = document.getElementById("canvas-3d-host");
    const labelsLayer = document.getElementById("labels-layer");

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "default" });
    } catch (err) {
      showFallback("WebGL não disponível neste navegador: " + err.message);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(host.clientWidth, host.clientHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.outputEncoding = THREE.sRGBEncoding;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xcfe4f8);
    scene.fog = new THREE.Fog(0xcfe4f8, 44, 115);

    const camera = new THREE.PerspectiveCamera(40, host.clientWidth / host.clientHeight, 0.2, 200);

    // Lights
    const hemiLight = new THREE.HemisphereLight(0xeef6ff, 0x6b7280, 0.72);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfff7e8, 1.15);
    sunLight.position.set(16, 24, 26);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.set(2048, 2048);
    sunLight.shadow.camera.near = 2;
    sunLight.shadow.camera.far = 80;
    sunLight.shadow.camera.left = -20;
    sunLight.shadow.camera.right = 20;
    sunLight.shadow.camera.top = 20;
    sunLight.shadow.camera.bottom = -20;
    sunLight.shadow.bias = -0.0005;
    scene.add(sunLight);

    const nightLightsGroup = new THREE.Group();
    nightLightsGroup.visible = false;
    [
      { pos: [7.0, 5.2, 12.2], color: 0xffd194, intensity: 1.4, dist: 12 }, // Sala
      { pos: [7.0, 2.5, 6.0],  color: 0xffe0b2, intensity: 1.0, dist: 9 },  // Cozinha
      { pos: [7.0, -0.5, 5.8], color: 0xffc987, intensity: 1.1, dist: 10 }, // Gourmet
      { pos: [3.2, -2.4, 2.2], color: 0x22d3ee, intensity: 1.3, dist: 9 },  // Piscina
      { pos: [3.2, 2.4, 11.2], color: 0xfff0d4, intensity: 0.9, dist: 10 }, // Garagem
      { pos: [7.0, 4.8, 6.0],  color: 0xffe6ba, intensity: 0.9, dist: 8 },  // Escritório
      { pos: [9.1, 0.8, 17.5], color: 0xffe4a0, intensity: 0.8, dist: 6 }   // Mini Jardim
    ].forEach(function (cfg) {
      const pt = new THREE.PointLight(cfg.color, cfg.intensity, cfg.dist, 1.6);
      pt.position.set(cfg.pos[0], cfg.pos[1], cfg.pos[2]);
      nightLightsGroup.add(pt);
    });
    scene.add(nightLightsGroup);

    const tex = createTextures();

    const PALETTES = {
      modern: { wallMain: 0xf4f2ed, wallUpper: 0xeae6de, wallSub: 0xd8dce2, pillar: 0x8f969e, roof: 0x3b424c, accentWood: 0xa46d3d, metal: 0x242a33, useBrick: false },
      brick:  { wallMain: 0xdfe3e8, wallUpper: 0xd4d9df, wallSub: 0x8e959e, pillar: 0x5c636d, roof: 0x272c34, accentWood: 0x8f5930, metal: 0x1b2028, useBrick: true },
      warm:   { wallMain: 0xf0e4d2, wallUpper: 0xe6d3b8, wallSub: 0xd5c4ae, pillar: 0x9c8e7d, roof: 0x9c4a32, accentWood: 0x8a542d, metal: 0x2f2925, useBrick: false }
    };

    const mats = {
      wallSala: new THREE.MeshStandardMaterial({ color: 0xf4f2ed, map: tex.stucco, roughness: 0.85 }),
      wallKitchen: new THREE.MeshStandardMaterial({ color: 0xf0eee8, map: tex.stucco, roughness: 0.85 }),
      wallSub: new THREE.MeshStandardMaterial({ color: 0xd8dce2, map: tex.concrete, roughness: 0.88 }),
      wallBedrooms: new THREE.MeshStandardMaterial({ color: 0xeae6de, map: tex.stucco, roughness: 0.84 }),
      wallOffice: new THREE.MeshStandardMaterial({ color: 0xece8e0, map: tex.stucco, roughness: 0.84 }),
      wallBath: new THREE.MeshStandardMaterial({ color: 0xd9edf0, map: tex.tile, roughness: 0.65 }),
      passarela: new THREE.MeshStandardMaterial({ color: 0xd9d4cb, map: tex.tile, roughness: 0.72 }),
      pillar: new THREE.MeshStandardMaterial({ color: 0x8f969e, map: tex.concrete, roughness: 0.8 }),
      beam: new THREE.MeshStandardMaterial({ color: 0x858c94, map: tex.concrete, roughness: 0.8 }),
      concrete: new THREE.MeshStandardMaterial({ color: 0x9aa0a6, map: tex.concrete, roughness: 0.85 }),
      corridor: new THREE.MeshStandardMaterial({ color: 0xd6d2c8, map: tex.tile, roughness: 0.82 }),
      lotWall: new THREE.MeshStandardMaterial({ color: 0xdad7d0, map: tex.stucco, roughness: 0.9 }),
      roofTile: new THREE.MeshStandardMaterial({ color: 0x3b424c, map: tex.roof, roughness: 0.72 }),
      gutter: new THREE.MeshStandardMaterial({ color: 0x2b313a, metalness: 0.55, roughness: 0.4 }),
      wood: new THREE.MeshStandardMaterial({ color: 0xa46d3d, map: tex.wood, roughness: 0.65 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x242a33, metalness: 0.5, roughness: 0.45 }),
      glass: new THREE.MeshPhysicalMaterial({ color: 0xaad8f5, transparent: true, opacity: 0.36, roughness: 0.08, metalness: 0.1, side: THREE.DoubleSide }),
      guardGlass: new THREE.MeshPhysicalMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.32, roughness: 0.1, side: THREE.DoubleSide }),
      floorSub: new THREE.MeshStandardMaterial({ color: 0x8e959e, map: tex.tile, roughness: 0.85 }),
      ramp: new THREE.MeshStandardMaterial({ color: 0x7b828c, map: tex.rampTex, roughness: 0.9 }),
      grass: new THREE.MeshStandardMaterial({ color: 0x4d8b46, roughness: 0.95 }),
      shrub: new THREE.MeshStandardMaterial({ color: 0x2f6f3b, roughness: 0.9 }),
      gravel: new THREE.MeshStandardMaterial({ color: 0xe2dfd7, roughness: 0.95 }),
      street: new THREE.MeshStandardMaterial({ color: 0x333942, roughness: 0.92 }),
      sidewalk: new THREE.MeshStandardMaterial({ color: 0xc2c6cc, roughness: 0.88 }),
      earthCut: new THREE.MeshStandardMaterial({ color: 0x5d4b3c, roughness: 0.98 }),
      water: new THREE.MeshStandardMaterial({ color: 0x16b8d8, emissive: 0x064d63, emissiveIntensity: 0.25, roughness: 0.12, metalness: 0.15, transparent: true, opacity: 0.88 }),
      poolTile: new THREE.MeshStandardMaterial({ color: 0x0c7489, roughness: 0.5 }),
      furnitureLight: new THREE.MeshStandardMaterial({ color: 0xe6dfd5, roughness: 0.85 }),
      furnitureDark: new THREE.MeshStandardMaterial({ color: 0x3b4252, roughness: 0.75 }),
      appliance: new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.3, roughness: 0.35 }),
      porcelain: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 })
    };

    const xrayMaterials = [
      mats.wallSala,
      mats.wallKitchen,
      mats.wallSub,
      mats.wallBedrooms,
      mats.wallOffice,
      mats.wallBath,
      mats.lotWall
    ];

    function addBox(parent, w, h, d, x, y, z, mat, castShadow, receiveShadow) {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(x, y, z);
      mesh.castShadow = castShadow !== false;
      mesh.receiveShadow = receiveShadow !== false;
      parent.add(mesh);
      return mesh;
    }

    function addSpan(parent, x1, x2, y1, y2, z1, z2, mat, castShadow, receiveShadow) {
      return addBox(parent, Math.abs(x2 - x1), Math.abs(y2 - y1), Math.abs(z2 - z1), (x1 + x2) / 2, (y1 + y2) / 2, (z1 + z2) / 2, mat, castShadow, receiveShadow);
    }

    function addBathFixtures(parent, x, y, z) {
      // Compact vanity + toilet + glass shower screen for clear visual identification in X-Ray
      addBox(parent, 0.52, 0.82, 0.42, x + 0.35, y + 0.41, z - 0.35, mats.porcelain);
      addBox(parent, 0.38, 0.42, 0.52, x - 0.25, y + 0.21, z - 0.35, mats.porcelain);
      addBox(parent, 0.04, 1.95, 0.9, x - 0.05, y + 0.98, z + 0.2, mats.guardGlass, false, false);
    }

    const root = new THREE.Group();
    scene.add(root);

    // =========================================================================
    // 1. STREET, SURROUNDING GROUND & EXCAVATED LOT (10m x 20m)
    // =========================================================================
    const siteGroup = new THREE.Group();
    root.add(siteGroup);

    addSpan(siteGroup, -8, 18, -0.35, -0.04, 21.8, 27.5, mats.street, false, true);
    addSpan(siteGroup, -8, 18, -0.35, 0.0, 20.0, 21.8, mats.sidewalk, false, true);
    addSpan(siteGroup, -8, 18, -0.08, 0.02, 21.75, 21.95, mats.concrete, false, true);

    // Surrounding earth blocks
    addSpan(siteGroup, -6, 0, -3.4, 0.0, -3, 20.0, mats.earthCut, false, true);
    addSpan(siteGroup, -6, 0, -0.02, 0.02, -3, 20.0, mats.grass, false, true);
    addSpan(siteGroup, 10, 16, -3.4, 0.0, -3, 20.0, mats.earthCut, false, true);
    addSpan(siteGroup, 10, 16, -0.02, 0.02, -3, 20.0, mats.grass, false, true);
    addSpan(siteGroup, -6, 16, -3.4, 0.0, -5, 0.0, mats.earthCut, false, true);
    addSpan(siteGroup, -6, 16, -0.02, 0.02, -5, 0.0, mats.grass, false, true);

    // Excavated base slab (-3.0 m) extending up to Z = 18.8 under the social entrance (for Laundry & Tools!)
    addSpan(siteGroup, 0, 10, -3.35, -3.0, 0, 15.2, mats.floorSub, false, true);
    addSpan(siteGroup, 5.0, 8.75, -3.35, -3.0, 15.0, 18.8, mats.floorSub, false, true);

    // Boundary retaining walls
    addSpan(siteGroup, -0.18, 0.04, -3.0, 2.2, 0, 20.0, mats.lotWall);
    addSpan(siteGroup, -0.18, 10.18, -3.0, 2.2, -0.18, 0.04, mats.lotWall);
    addSpan(siteGroup, 9.96, 10.18, -3.0, 2.2, 0, 4.1, mats.lotWall);
    addSpan(siteGroup, 9.96, 10.18, 0.0, 2.2, 4.1, 20.0, mats.lotWall);

    // Earth under right corridor (X=9..10, Z=4.1..20) + retaining wall under mini-garden (X=8.75..10, Z=15..20)
    addSpan(siteGroup, 9.0, 10.0, -3.0, -0.15, 4.1, 20.0, mats.earthCut, false, true);
    addSpan(siteGroup, 8.98, 10.0, -3.0, 0.0, 3.98, 4.15, mats.lotWall);
    addSpan(siteGroup, 8.75, 10.0, -3.0, -0.15, 15.0, 20.0, mats.earthCut, false, true);
    addSpan(siteGroup, 5.0, 8.75, -3.0, -0.15, 18.7, 20.0, mats.earthCut, false, true);

    // Flat Social Entry Slab (Y = 0.0) roofing the underground Laundry + Tools room (X = 5.0..8.75, Z = 15.0..20.0)
    addSpan(siteGroup, 5.0, 8.75, -0.2, 0.03, 15.0, 20.0, mats.corridor, true, true);
    // Retaining wall & guardrail along ramp drop (X = 4.95, Z = 15..19.8)
    addSpan(siteGroup, 4.92, 4.98, 0.03, 1.02, 15.1, 19.8, mats.guardGlass, false, false);
    addSpan(siteGroup, 4.90, 5.00, 1.0, 1.06, 15.05, 19.85, mats.metal);
    for (let gz = 15.1; gz <= 19.8; gz += 1.55) {
      addBox(siteGroup, 0.05, 1.02, 0.05, 4.95, 0.52, gz, mats.metal);
    }

    // --- MINI JARDIM AO LADO DO CORREDOR NA ENTRADA (X = 8.65..9.95, Z = 15.0..19.7, Y = 0.0) ---
    addSpan(siteGroup, 8.65, 9.95, -0.15, 0.04, 15.0, 19.7, mats.grass, false, true);
    // White gravel strip + stepping stones leading neatly into the right corridor
    addSpan(siteGroup, 8.8, 9.8, 0.04, 0.06, 15.15, 19.5, mats.gravel, false, true);
    [15.6, 16.4, 17.2, 18.0, 18.8].forEach(function (sz) {
      addBox(siteGroup, 0.65, 0.05, 0.42, 9.3, 0.075, sz, mats.corridor, false, true);
    });
    // Ornamental plants & mini palm/tree along the corridor wall
    [15.4, 16.8, 18.3, 19.3].forEach(function (pz, idx) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(idx === 1 ? 0.38 : 0.28, 1), mats.shrub);
      bush.position.set(9.72, 0.28, pz);
      bush.castShadow = true;
      siteGroup.add(bush);
    });
    // Small architectural tree in mini-garden
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.4, 8), mats.wood);
    trunk.position.set(8.85, 0.72, 18.9);
    trunk.castShadow = true;
    siteGroup.add(trunk);
    const canopy = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 1), mats.grass);
    canopy.position.set(8.85, 1.55, 18.9);
    canopy.castShadow = true;
    siteGroup.add(canopy);

    // Right Lateral Corridor slab (X = 9..10, Z = 4.0..15.0, Y = 0.0)
    addSpan(siteGroup, 9.0, 10.0, -0.18, 0.04, 4.0, 15.0, mats.corridor, true, true);

    // =========================================================================
    // 2. GARAGE RAMP (X = 0.05..4.9, Z = 20 Y=0 -> Z = 12.6 Y=-3.0)
    // =========================================================================
    const rampLen = Math.hypot(7.4, 3.0);
    const rampAngle = Math.atan2(3.0, 7.4);
    const rampMesh = new THREE.Mesh(new THREE.BoxGeometry(4.82, 0.28, rampLen), mats.ramp);
    rampMesh.position.set(2.46, -1.62, 16.3);
    rampMesh.rotation.x = -rampAngle;
    rampMesh.receiveShadow = true;
    rampMesh.castShadow = true;
    siteGroup.add(rampMesh);

    // =========================================================================
    // 3. FRONT BOUNDARY WALL & GATES (Toggleable)
    // =========================================================================
    const frontWallGroup = new THREE.Group();
    root.add(frontWallGroup);
    addSpan(frontWallGroup, 0.0, 0.35, 0.0, 2.35, 19.85, 20.12, mats.lotWall);
    addSpan(frontWallGroup, 4.65, 6.05, 0.0, 2.35, 19.85, 20.12, mats.lotWall);
    addSpan(frontWallGroup, 7.45, 10.12, 0.0, 2.35, 19.85, 20.12, mats.lotWall);
    addSpan(frontWallGroup, 0.0, 10.12, 2.2, 2.48, 19.82, 20.16, mats.metal);
    for (let gy = 0.18; gy <= 2.08; gy += 0.16) {
      addSpan(frontWallGroup, 0.38, 4.62, gy, gy + 0.08, 19.95, 20.03, mats.metal);
    }
    addSpan(frontWallGroup, 6.1, 7.4, 0.05, 2.15, 19.94, 20.04, mats.wood);
    addBox(frontWallGroup, 0.04, 0.55, 0.08, 6.26, 1.1, 20.07, mats.metal);

    // =========================================================================
    // 4. STRUCTURAL PORTALS ON LEFT (6m tall pillars against wall + 5m beams!)
    // =========================================================================
    const structureGroup = new THREE.Group();
    root.add(structureGroup);
    [14.78, 11.2, 7.6, 4.22].forEach(function (pz) {
      addSpan(structureGroup, 0.06, 0.44, -3.0, 3.0, pz - 0.2, pz + 0.2, mats.pillar);
      addSpan(structureGroup, 0.06, 5.08, 2.58, 3.02, pz - 0.18, pz + 0.18, mats.beam);
    });
    addSpan(structureGroup, 0.08, 0.42, 2.68, 3.02, 4.04, 14.96, mats.beam);

    // =========================================================================
    // 5. SUBSOLO (NIVEL -1: Y = -3.0..0.0)
    //    - Lavanderia & Ferramentaria EMBAIXO da entrada social (Z = 15.0..18.6)
    //    - Garagem 100% LIVRE (Z = 9.45..15.0)
    //    - Banheiro Subsolo (Z = 7.95..9.45, X = 7.45..8.9) dividindo Garagem e Gourmet
    //    - Cozinha Gourmet (Z = 4.0..7.95)
    // =========================================================================
    const subGroup = new THREE.Group();
    root.add(subGroup);

    // Right wall of subsolo (X = 8.85..9.0, Z = 4.0..15.0)
    addSpan(subGroup, 8.85, 9.0, -3.0, 0.0, 4.0, 15.0, mats.wallSub);

    // --- LAVANDERIA & FERRAMENTARIA EMBAIXO DA ENTRADA SOCIAL (X = 5.0..8.75, Z = 15.0..18.7) ---
    addSpan(subGroup, 8.6, 8.75, -3.0, 0.0, 15.0, 18.7, mats.wallSub); // right retaining wall under mini-garden
    addSpan(subGroup, 5.0, 8.75, -3.0, 0.0, 18.55, 18.7, mats.wallSub); // front retaining wall
    addSpan(subGroup, 5.0, 5.15, -3.0, 0.0, 15.0, 18.7, mats.wallSub); // left wall along ramp
    // Divider between Ferramentaria (front Z=16.85..18.55) and Lavanderia (Z=15.0..16.85)
    addSpan(subGroup, 5.15, 8.6, -3.0, 0.0, 16.8, 16.94, mats.wallSub);
    // Wall facing garage at Z = 15.0 with door opening into Laundry & corridor to Tools
    addSpan(subGroup, 5.0, 6.2, -3.0, 0.0, 14.92, 15.08, mats.wallSub);
    addSpan(subGroup, 7.2, 9.0, -3.0, 0.0, 14.92, 15.08, mats.wallSub);
    addSpan(subGroup, 6.2, 7.2, -0.85, 0.0, 14.92, 15.08, mats.wallSub);
    // Inside Tools & Laundry fixtures
    addBox(subGroup, 2.2, 0.88, 0.55, 6.8, -2.56, 18.1, mats.wood);       // Workbench (Ferramentaria)
    addBox(subGroup, 0.68, 0.88, 0.68, 5.65, -2.56, 15.9, mats.appliance); // Washer (Lavanderia)
    addBox(subGroup, 0.9, 0.85, 0.55, 7.9, -2.57, 15.9, mats.porcelain);   // Tanque (Lavanderia)

    // Support columns along central line X = 5.0 for open garage bay
    addSpan(subGroup, 4.92, 5.22, -3.0, 0.0, 11.05, 11.35, mats.pillar);
    addSpan(subGroup, 4.92, 5.22, -3.0, 0.0, 7.75, 8.05, mats.pillar);
    addSpan(subGroup, 4.92, 5.22, -3.0, 0.0, 4.0, 4.35, mats.pillar);

    // --- BANHEIRO DO SUBSOLO (Entre Garagem e Cozinha Gourmet: X = 7.45..8.85, Z = 7.95..9.45) ---
    addSpan(subGroup, 7.45, 8.85, -3.0, 0.0, 9.35, 9.48, mats.wallBath); // north/front wall (toward garage)
    addSpan(subGroup, 7.45, 8.85, -3.0, 0.0, 7.92, 8.05, mats.wallBath); // south/rear wall (toward gourmet)
    addSpan(subGroup, 7.42, 7.55, -3.0, 0.0, 8.85, 9.48, mats.wallBath); // west wall w/ door opening (Z=8.05..8.85)
    addSpan(subGroup, 7.42, 7.55, -0.85, 0.0, 8.05, 8.85, mats.wallBath);
    addBathFixtures(subGroup, 8.15, -3.0, 8.7);

    // --- COZINHA GOURMET (X = 5.0..9.0, Z = 4.0..7.95) ---
    addBox(subGroup, 0.7, 0.92, 3.2, 8.45, -2.54, 5.9, mats.furnitureDark);
    addBox(subGroup, 2.0, 0.92, 0.65, 7.4, -2.54, 7.45, mats.furnitureDark);
    const bbqMat = new THREE.MeshStandardMaterial({ color: 0xb86646, map: tex.brick, roughness: 0.85 });
    addBox(subGroup, 0.8, 2.95, 1.0, 8.4, -1.52, 4.8, bbqMat);
    addBox(subGroup, 1.1, 0.78, 2.0, 6.45, -2.61, 5.7, mats.wood);

    // =========================================================================
    // 6. ESCADA CARACOL ÚNICA DE 3 NÍVEIS (-3.0m -> 0.0m -> +3.0m)
    //    Posição: Centro (X = 5.80, Z = 8.70), Diâmetro = 1,40 m (Raio = 0,70 m)
    //    ZERO conflito com carros na garagem e libera a Sala!
    // =========================================================================
    const stairsGroup = new THREE.Group();
    root.add(stairsGroup);

    const spiralCX = 5.80;
    const spiralCZ = 8.70;
    const spiralR = 0.68;
    // Central steel column spanning all 3 floors (-3.0 to +4.05)
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 7.1, 16), mats.metal);
    pole.position.set(spiralCX, 0.55, spiralCZ);
    pole.castShadow = true;
    stairsGroup.add(pole);

    const totalSpiralSteps = 32; // 16 steps per 3.0m floor (18.75cm riser)
    for (let s = 0; s < totalSpiralSteps; s++) {
      const sy = -2.9 + s * (6.0 / totalSpiralSteps);
      const ang = s * (Math.PI * 2 / 14); // ~1.14 turns per floor
      const stepPivot = new THREE.Group();
      stepPivot.position.set(spiralCX, sy, spiralCZ);
      stepPivot.rotation.y = ang;

      const tread = new THREE.Mesh(new THREE.BoxGeometry(spiralR, 0.06, 0.28), mats.wood);
      tread.position.set(spiralR / 2, 0, 0);
      tread.castShadow = true;
      tread.receiveShadow = true;
      stepPivot.add(tread);

      // Baluster post at outer tip of each tread
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.95, 6), mats.metal);
      post.position.set(spiralR - 0.03, 0.48, 0);
      stepPivot.add(post);

      stairsGroup.add(stepPivot);
    }

    // External Rear Stair (End of right corridor X = 9.05..9.95, Z = 0.9..4.0, Y = 0 -> -3.0)
    for (let i = 0; i < 15; i++) {
      const sy = -i * (3.0 / 15);
      const sz = 3.95 - i * (3.0 / 15);
      addBox(stairsGroup, 0.88, 0.16, 0.24, 9.5, sy - 0.08, sz, mats.corridor);
    }

    // =========================================================================
    // 7. TÉRREO (NIVEL 0: Y = 0.0, BLOCO AMARELO: SALA 6m + LAVABO + COZINHA 3m)
    // =========================================================================
    const terreoGroup = new THREE.Group();
    root.add(terreoGroup);

    // Floor slab of Sala & Cozinha with square cutout around spiral stair (X=5.0..6.55, Z=7.95..9.45)
    addSpan(terreoGroup, 5.0, 9.0, -0.22, 0.0, 9.45, 15.0, mats.corridor); // Sala
    addSpan(terreoGroup, 6.55, 9.0, -0.22, 0.0, 7.95, 9.45, mats.corridor); // Passage + Lavabo
    addSpan(terreoGroup, 5.0, 9.0, -0.22, 0.0, 4.0, 7.95, mats.corridor);  // Cozinha

    // --- SALA DE ESTAR E JANTAR (X = 5..9, Z = 9.45..15.0, Y = 0.0..6.0 — PE-DIREITO DUPLO!) ---
    // Central spine wall (X = 5.0..5.18, Y = 0..3.0) with horizontal light window to left void
    addSpan(terreoGroup, 5.0, 5.18, 0.0, 0.95, 7.95, 15.0, mats.wallSala);
    addSpan(terreoGroup, 5.0, 5.18, 2.55, 3.0, 7.95, 15.0, mats.wallSala);
    addSpan(terreoGroup, 5.0, 5.18, 0.95, 2.55, 13.8, 15.0, mats.wallSala);
    addSpan(terreoGroup, 5.0, 5.18, 0.95, 2.55, 7.95, 10.6, mats.wallSala);
    addSpan(terreoGroup, 5.05, 5.12, 0.95, 2.55, 10.6, 13.8, mats.glass, false, false);

    // Right wall of Sala (X = 8.82..9.0, Z = 9.45..15.0, Y = 0..6.0)
    addSpan(terreoGroup, 8.82, 9.0, 0.0, 1.0, 9.45, 15.0, mats.wallSala);
    addSpan(terreoGroup, 8.82, 9.0, 5.3, 6.0, 9.45, 15.0, mats.wallSala);
    addSpan(terreoGroup, 8.82, 9.0, 1.0, 5.3, 13.7, 15.0, mats.wallSala);
    addSpan(terreoGroup, 8.82, 9.0, 1.0, 5.3, 9.45, 11.2, mats.wallSala);
    addSpan(terreoGroup, 8.88, 8.95, 1.0, 5.3, 11.2, 13.7, mats.glass, false, false);
    addSpan(terreoGroup, 8.85, 8.98, 3.05, 3.16, 11.2, 13.7, mats.metal);

    // FRONT FACADE OF SALA (Z = 14.82..15.0, X = 5..9, Y = 0..6.0)
    addSpan(terreoGroup, 5.0, 5.45, 0.0, 6.0, 14.82, 15.0, mats.wallSala);
    addSpan(terreoGroup, 6.65, 6.95, 0.0, 6.0, 14.82, 15.0, mats.wallSala);
    addSpan(terreoGroup, 8.72, 9.0, 0.0, 6.0, 14.82, 15.0, mats.wallSala);
    addSpan(terreoGroup, 5.45, 6.65, 2.7, 6.0, 14.82, 15.0, mats.wallSala);
    addSpan(terreoGroup, 6.95, 8.72, 0.0, 0.28, 14.82, 15.0, mats.wallSala);
    addSpan(terreoGroup, 6.95, 8.72, 5.65, 6.0, 14.82, 15.0, mats.wallSala);

    // Pivot Door + Double-Height Glass Window
    addSpan(terreoGroup, 5.48, 6.62, 0.02, 2.68, 14.86, 14.96, mats.wood);
    addBox(terreoGroup, 0.05, 1.25, 0.14, 6.42, 1.28, 14.98, mats.metal);
    addSpan(terreoGroup, 6.96, 8.71, 0.28, 5.65, 14.88, 14.94, mats.glass, false, false);
    [0.28, 2.05, 3.85, 5.6].forEach(function (my) {
      addSpan(terreoGroup, 6.95, 8.72, my - 0.03, my + 0.05, 14.84, 15.0, mats.metal);
    });
    addSpan(terreoGroup, 7.80, 7.88, 0.28, 5.65, 14.84, 15.0, mats.metal);

    // Living/dining furniture
    addBox(terreoGroup, 2.1, 0.42, 0.85, 7.55, 0.21, 13.3, mats.furnitureLight);
    addBox(terreoGroup, 2.1, 0.75, 0.22, 7.55, 0.38, 13.65, mats.furnitureLight);
    addBox(terreoGroup, 1.0, 0.35, 0.6, 7.55, 0.18, 12.2, mats.wood);
    addBox(terreoGroup, 1.45, 0.76, 0.9, 7.55, 0.38, 10.5, mats.wood);

    // --- BANHEIRO / LAVABO DO TÉRREO (Alinhado acima do BWC Subsolo: X = 7.45..8.90, Z = 7.95..9.45, Y = 0..2.9) ---
    addSpan(terreoGroup, 7.45, 8.9, 0.0, 2.95, 9.35, 9.48, mats.wallBath); // front wall facing Sala
    addSpan(terreoGroup, 7.45, 8.9, 0.0, 2.95, 7.92, 8.05, mats.wallBath); // rear wall facing Cozinha
    addSpan(terreoGroup, 7.42, 7.55, 0.0, 2.95, 8.85, 9.48, mats.wallBath); // side wall w/ door opening (Z=8.05..8.85)
    addSpan(terreoGroup, 7.42, 7.55, 2.15, 2.95, 8.05, 8.85, mats.wallBath);
    // Exterior right wall of Lavabo with natural ventilation window facing right corridor!
    addSpan(terreoGroup, 8.82, 9.0, 0.0, 1.7, 7.95, 9.45, mats.wallSala);
    addSpan(terreoGroup, 8.82, 9.0, 2.4, 6.0, 7.95, 9.45, mats.wallSala);
    addSpan(terreoGroup, 8.88, 8.95, 1.7, 2.4, 8.2, 9.2, mats.glass, false, false);
    addSpan(terreoGroup, 7.45, 8.9, 2.86, 3.04, 7.95, 9.45, mats.passarela); // top ceiling slab
    addBathFixtures(terreoGroup, 8.15, 0.0, 8.7);

    // --- COZINHA (X = 5..9, Z = 4.0..7.95, Y = 0.0..3.0 — PE-DIREITO SIMPLES) ---
    addSpan(terreoGroup, 5.0, 5.18, 0.0, 1.1, 4.0, 7.95, mats.wallKitchen);
    addSpan(terreoGroup, 5.0, 5.18, 2.5, 3.0, 4.0, 7.95, mats.wallKitchen);
    addSpan(terreoGroup, 5.0, 5.18, 1.1, 2.5, 4.0, 4.9, mats.wallKitchen);
    addSpan(terreoGroup, 5.0, 5.18, 1.1, 2.5, 7.1, 7.95, mats.wallKitchen);
    addSpan(terreoGroup, 5.05, 5.12, 1.1, 2.5, 4.9, 7.1, mats.glass, false, false);

    // Right wall of Cozinha w/ door to right corridor
    addSpan(terreoGroup, 8.82, 9.0, 0.0, 3.0, 4.0, 5.4, mats.wallKitchen);
    addSpan(terreoGroup, 8.82, 9.0, 0.0, 3.0, 6.35, 7.95, mats.wallKitchen);
    addSpan(terreoGroup, 8.82, 9.0, 2.2, 3.0, 5.4, 6.35, mats.wallKitchen);
    addSpan(terreoGroup, 8.86, 8.95, 0.02, 2.18, 5.42, 6.33, mats.glass, false, false);

    // Rear wall of Cozinha overlooking pool
    addSpan(terreoGroup, 5.0, 9.0, 0.0, 1.1, 4.0, 4.18, mats.wallKitchen);
    addSpan(terreoGroup, 5.0, 9.0, 2.45, 3.0, 4.0, 4.18, mats.wallKitchen);
    addSpan(terreoGroup, 5.0, 5.6, 1.1, 2.45, 4.0, 4.18, mats.wallKitchen);
    addSpan(terreoGroup, 8.3, 9.0, 1.1, 2.45, 4.0, 4.18, mats.wallKitchen);
    addSpan(terreoGroup, 5.6, 8.3, 1.1, 2.45, 4.05, 4.13, mats.glass, false, false);

    addBox(terreoGroup, 3.1, 0.9, 0.65, 6.9, 0.45, 4.55, mats.furnitureLight);
    addBox(terreoGroup, 0.72, 1.85, 0.72, 8.35, 0.92, 7.35, mats.appliance);

    // =========================================================================
    // 8. ANDAR SUPERIOR (NIVEL +1: Y = 3.0..6.0)
    //    - Bloco Verde OTIMIZADO: X = 1.6..5.0 (3,4 m larg.!), Z = 4.0..15.0 (11,0 m)
    //      · Quarto 1 (frente): Z = 12.1..15.0
    //      · Banheiro Social Superior (entre Q1 e Q2!): Z = 10.6..12.1
    //      · Quarto 2 (meio): Z = 7.8..10.6
    //      · Banheiro Suíte (privativo): Z = 6.5..7.8
    //      · Suíte Master (fundo, na reta do Escritório!): Z = 4.0..6.5
    //    - Passarela em L (X = 5.0..6.15) + Escritório Aberto (Z = 4.0..7.95)
    // =========================================================================
    const upperGroup = new THREE.Group();
    root.add(upperGroup);

    // Slab of optimized left bedroom block (X = 1.6..5.0, Z = 4.0..15.0)
    addSpan(upperGroup, 1.6, 5.0, 2.86, 3.04, 4.0, 15.0, mats.wallBedrooms);

    // Left exterior wall (X = 1.6..1.78, Z = 4.0..15.0) with windows for Q1, BWC Social, Q2, BWC Suíte
    addSpan(upperGroup, 1.6, 1.78, 3.0, 4.05, 4.0, 15.0, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 1.78, 5.4, 6.0, 4.0, 15.0, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 1.78, 4.05, 5.4, 4.0, 6.75, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 1.78, 4.05, 5.4, 7.55, 8.5, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 1.78, 4.05, 5.4, 10.0, 10.9, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 1.78, 4.05, 5.4, 11.75, 12.6, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 1.78, 4.05, 5.4, 14.1, 15.0, mats.wallBedrooms);
    // Natural windows: BWC Suíte (high), Q2, BWC Social (high), Q1
    [[6.75, 7.55, 4.75, 5.4], [8.5, 10.0, 4.05, 5.4], [10.9, 11.75, 4.75, 5.4], [12.6, 14.1, 4.05, 5.4]].forEach(function (w) {
      if (w[2] > 4.1) addSpan(upperGroup, 1.6, 1.78, 4.05, w[2], w[0], w[1], mats.wallBedrooms);
      addSpan(upperGroup, 1.65, 1.73, w[2], w[3], w[0], w[1], mats.glass, false, false);
    });

    // Front facade of Quarto 1 (Z = 14.82..15.0, X = 1.6..5.0) + wood brise
    addSpan(upperGroup, 1.6, 5.0, 3.0, 3.95, 14.82, 15.0, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 5.0, 5.45, 6.0, 14.82, 15.0, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 2.35, 3.95, 5.45, 14.82, 15.0, mats.wallBedrooms);
    addSpan(upperGroup, 4.3, 5.0, 3.95, 5.45, 14.82, 15.0, mats.wallBedrooms);
    addSpan(upperGroup, 2.35, 4.3, 3.95, 5.45, 14.88, 14.94, mats.glass, false, false);
    addSpan(upperGroup, 2.33, 4.32, 3.92, 3.98, 14.84, 15.02, mats.metal);
    addSpan(upperGroup, 2.33, 4.32, 5.42, 5.48, 14.84, 15.02, mats.metal);
    for (let bx = 1.72; bx <= 2.26; bx += 0.13) {
      addSpan(upperGroup, bx, bx + 0.05, 3.15, 5.85, 14.98, 15.08, mats.wood);
    }

    // Rear facade of Suíte (Z = 4.0..4.18, X = 1.6..5.0) w/ panoramic pool window
    addSpan(upperGroup, 1.6, 5.0, 3.0, 3.95, 4.0, 4.18, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 5.0, 5.45, 6.0, 4.0, 4.18, mats.wallBedrooms);
    addSpan(upperGroup, 1.6, 2.25, 3.95, 5.45, 4.0, 4.18, mats.wallBedrooms);
    addSpan(upperGroup, 4.35, 5.0, 3.95, 5.45, 4.0, 4.18, mats.wallBedrooms);
    addSpan(upperGroup, 2.25, 4.35, 3.95, 5.45, 4.05, 4.13, mats.glass, false, false);

    // Internal partition walls: Q1 / BWC Social / Q2 / BWC Suíte / Suíte
    addSpan(upperGroup, 1.78, 5.0, 3.04, 5.95, 12.04, 12.16, mats.wallBath); // Q1 | BWC Social
    addSpan(upperGroup, 1.78, 5.0, 3.04, 5.95, 10.54, 10.66, mats.wallBath); // BWC Social | Q2
    addSpan(upperGroup, 1.78, 5.0, 3.04, 5.95, 7.74, 7.86, mats.wallBath);   // Q2 | BWC Suíte
    // Partition between BWC Suíte & Suíte bedroom with internal private door near X = 4.1..4.9
    addSpan(upperGroup, 1.78, 4.05, 3.04, 5.95, 6.44, 6.56, mats.wallBath);
    addSpan(upperGroup, 4.05, 5.0, 5.15, 5.95, 6.44, 6.56, mats.wallBath);

    // Central spine wall upper (X = 4.92..5.08) with doors to Passarela: Suíte (5.2), Q2 (9.2), BWC Social (11.35), Q1 (13.4)
    addSpan(upperGroup, 4.92, 5.08, 5.15, 6.0, 4.0, 15.0, mats.wallBedrooms);
    addSpan(upperGroup, 4.92, 5.08, 3.0, 5.15, 4.0, 4.8, mats.wallBedrooms);
    addSpan(upperGroup, 4.92, 5.08, 3.0, 5.15, 5.6, 8.8, mats.wallBedrooms);
    addSpan(upperGroup, 4.92, 5.08, 3.0, 5.15, 9.6, 10.95, mats.wallBedrooms);
    addSpan(upperGroup, 4.92, 5.08, 3.0, 5.15, 11.75, 13.0, mats.wallBedrooms);
    addSpan(upperGroup, 4.92, 5.08, 3.0, 5.15, 13.8, 15.0, mats.wallBedrooms);
    [5.2, 9.2, 11.35, 13.4].forEach(function (dz) {
      addSpan(upperGroup, 4.96, 5.04, 3.04, 5.12, dz - 0.38, dz + 0.38, mats.wood);
    });

    // Beds & Bathroom fixtures inside upper block
    [5.2, 9.2, 13.5].forEach(function (bz) {
      addBox(upperGroup, 1.85, 0.48, 1.45, 2.75, 3.28, bz, mats.furnitureLight);
      addBox(upperGroup, 0.38, 0.16, 1.25, 2.08, 3.58, bz, mats.furnitureDark);
    });
    addBathFixtures(upperGroup, 3.1, 3.04, 11.35); // BWC Social
    addBathFixtures(upperGroup, 3.0, 3.04, 7.15);  // BWC Suíte

    // --- PASSARELA / PLATAFORMA EM L (Y = 3.0) + CONEXÃO COM ESCADA CARACOL ---
    // Front catwalk along Sala (X = 5.0..6.15, Z = 9.45..14.82)
    addSpan(upperGroup, 5.0, 6.18, 2.86, 3.04, 9.45, 14.82, mats.passarela);
    // Landing bridge around spiral stair (X = 6.50..7.45, Z = 7.95..9.45) connecting to L-turn & Office
    addSpan(upperGroup, 6.48, 7.45, 2.86, 3.04, 7.95, 9.45, mats.passarela);
    // Glass guardrail along Passarela (X = 6.15, Z = 9.45..14.82)
    addSpan(upperGroup, 6.12, 6.17, 3.04, 4.06, 9.45, 14.8, mats.guardGlass, false, false);
    addSpan(upperGroup, 6.10, 6.20, 4.04, 4.10, 9.45, 14.82, mats.metal);
    for (let pz = 9.5; pz <= 14.8; pz += 1.75) {
      addBox(upperGroup, 0.05, 1.06, 0.05, 6.15, 3.56, pz, mats.metal);
    }

    // --- ESCRITÓRIO ABERTO SOBRE A COZINHA (X = 5.0..9.0, Z = 4.0..7.95, Y = 3.0..6.0) ---
    addSpan(upperGroup, 5.0, 9.0, 2.86, 3.04, 4.0, 7.95, mats.passarela);
    // Guardrail along L-turn facing Sala (Z = 9.45, X = 6.15..8.85)
    addSpan(upperGroup, 6.15, 8.85, 3.04, 4.06, 9.42, 9.47, mats.guardGlass, false, false);
    addSpan(upperGroup, 6.12, 8.88, 4.04, 4.10, 9.40, 9.49, mats.metal);
    // Right wall & rear panoramic window of Office
    addSpan(upperGroup, 8.82, 9.0, 3.0, 6.0, 4.0, 7.95, mats.wallOffice);
    addSpan(upperGroup, 5.0, 9.0, 3.0, 4.0, 4.0, 4.18, mats.wallOffice);
    addSpan(upperGroup, 5.0, 9.0, 5.4, 6.0, 4.0, 4.18, mats.wallOffice);
    addSpan(upperGroup, 5.0, 5.6, 4.0, 5.4, 4.0, 4.18, mats.wallOffice);
    addSpan(upperGroup, 8.3, 9.0, 4.0, 5.4, 4.0, 4.18, mats.wallOffice);
    addSpan(upperGroup, 5.6, 8.3, 4.0, 5.4, 4.05, 4.13, mats.glass, false, false);
    addBox(upperGroup, 1.9, 0.76, 0.72, 7.1, 3.42, 4.9, mats.wood);
    addBox(upperGroup, 0.35, 2.1, 2.1, 8.6, 4.1, 6.1, mats.wood);

    // =========================================================================
    // 9. TELHADO APARENTE + CALHAS & CONDUTORES (Toggleable)
    // =========================================================================
    const roofGroup = new THREE.Group();
    root.add(roofGroup);

    const ridgeX = 5.3;
    const halfSpan = 4.25; // covers X = 1.05..9.55
    const rise = 1.28;
    const slopeLen = Math.hypot(halfSpan, rise);
    const slopeAngle = Math.atan2(rise, halfSpan);
    const roofDepth = 12.1;
    const roofCenterZ = 9.5;

    const leftSlope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.14, roofDepth), mats.roofTile);
    leftSlope.position.set(ridgeX - halfSpan / 2, 6.05 + rise / 2, roofCenterZ);
    leftSlope.rotation.z = slopeAngle;
    leftSlope.castShadow = true;
    leftSlope.receiveShadow = true;
    roofGroup.add(leftSlope);

    const rightSlope = new THREE.Mesh(new THREE.BoxGeometry(slopeLen, 0.14, roofDepth), mats.roofTile);
    rightSlope.position.set(ridgeX + halfSpan / 2, 6.05 + rise / 2, roofCenterZ);
    rightSlope.rotation.z = -slopeAngle;
    rightSlope.castShadow = true;
    rightSlope.receiveShadow = true;
    roofGroup.add(rightSlope);

    addBox(roofGroup, 0.28, 0.18, roofDepth + 0.08, ridgeX, 6.05 + rise + 0.05, roofCenterZ, mats.gutter);

    for (let rz = 3.7; rz <= 15.3; rz += 1.45) {
      const rL = new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.1, 0.14, 0.09), mats.wood);
      rL.position.set(ridgeX - halfSpan / 2, 5.95 + rise / 2, rz);
      rL.rotation.z = slopeAngle;
      roofGroup.add(rL);

      const rR = new THREE.Mesh(new THREE.BoxGeometry(slopeLen - 0.1, 0.14, 0.09), mats.wood);
      rR.position.set(ridgeX + halfSpan / 2, 5.95 + rise / 2, rz);
      rR.rotation.z = -slopeAngle;
      roofGroup.add(rR);
    }

    const gableShape = new THREE.Shape();
    gableShape.moveTo(1.6, 6.0);
    gableShape.lineTo(9.0, 6.0);
    gableShape.lineTo(ridgeX, 6.0 + rise * (3.7 / halfSpan));
    gableShape.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 0.18, bevelEnabled: false });
    const frontGable = new THREE.Mesh(gableGeo, mats.wallSala);
    frontGable.position.set(0, 0, 14.82);
    frontGable.castShadow = true;
    roofGroup.add(frontGable);

    const rearGable = new THREE.Mesh(gableGeo, mats.wallOffice);
    rearGable.position.set(0, 0, 4.0);
    rearGable.castShadow = true;
    roofGroup.add(rearGable);

    // Calhas & Condutores (9m drop on left routed to pillars; 6m drop on right to corridor)
    addBox(roofGroup, 0.18, 0.14, roofDepth + 0.1, 0.96, 5.98, roofCenterZ, mats.gutter);
    addBox(roofGroup, 0.18, 0.14, roofDepth + 0.1, 9.64, 5.98, roofCenterZ, mats.gutter);
    [14.78, 4.22].forEach(function (dz) {
      addSpan(roofGroup, 0.39, 1.0, 5.88, 5.98, dz + 0.18, dz + 0.28, mats.gutter);
      addSpan(roofGroup, 0.39, 0.49, -3.0, 5.98, dz + 0.18, dz + 0.28, mats.gutter);
      addSpan(roofGroup, 9.02, 9.66, 5.88, 5.98, dz - 0.05, dz + 0.05, mats.gutter);
      addSpan(roofGroup, 9.0, 9.1, 0.0, 5.95, dz - 0.05, dz + 0.05, mats.gutter);
    });

    // =========================================================================
    // 10. QUINTAL & PISCINA (Z = 0.0..4.0, Y = -3.0)
    // =========================================================================
    const poolGroup = new THREE.Group();
    root.add(poolGroup);

    addSpan(poolGroup, 0.4, 6.0, -3.02, -2.92, 0.35, 4.0, mats.wood, false, true);
    addSpan(poolGroup, 0.85, 5.45, -2.95, -2.85, 0.65, 3.75, mats.corridor, false, true);
    addSpan(poolGroup, 1.05, 5.25, -2.96, -2.88, 0.85, 3.55, mats.water, false, false);
    addSpan(poolGroup, 4.55, 5.22, -3.0, -2.91, 2.9, 3.52, mats.poolTile, false, true);
    addSpan(poolGroup, 6.0, 9.9, -3.01, -2.96, 0.1, 3.9, mats.grass, false, true);
    for (let sx = 0.8; sx <= 8.5; sx += 1.55) {
      const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.42, 1), mats.shrub);
      bush.position.set(sx, -2.6, 0.42);
      bush.castShadow = true;
      poolGroup.add(bush);
    }

    // =========================================================================
    // 11. 2 CARS IN WIDE GARAGE (ZERO STAIR COLLISION!)
    // =========================================================================
    const carsGroup = new THREE.Group();
    root.add(carsGroup);

    function createCar(colorHex, x, z, rotY) {
      const car = new THREE.Group();
      const bodyMat = new THREE.MeshStandardMaterial({ color: colorHex, metalness: 0.45, roughness: 0.35 });
      const tireMat = new THREE.MeshStandardMaterial({ color: 0x181c22, roughness: 0.9 });
      const winMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.6, roughness: 0.15 });
      addBox(car, 1.82, 0.62, 4.2, 0, 0.56, 0, bodyMat);
      addBox(car, 1.54, 0.55, 2.15, 0, 1.1, -0.15, bodyMat);
      addBox(car, 1.57, 0.42, 1.9, 0, 1.1, -0.15, winMat);
      const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16);
      wheelGeo.rotateZ(Math.PI / 2);
      [[-0.9, 1.3], [0.9, 1.3], [-0.9, -1.3], [0.9, -1.3]].forEach(function (p) {
        const w = new THREE.Mesh(wheelGeo, tireMat);
        w.position.set(p[0], 0.32, p[1]);
        w.castShadow = true;
        car.add(w);
      });
      car.position.set(x, -3.0, z);
      car.rotation.y = rotY || 0;
      carsGroup.add(car);
    }

    // Car 1 under left void; Car 2 cleanly in open right garage bay (Z = 10.4..14.6) — totally clear of spiral stair at Z=8.7!
    createCar(0x334155, 2.4, 9.9, 0.05);
    createCar(0x94a3b8, 7.0, 12.4, -0.06);

    // =========================================================================
    // 12. FLOATING LABELS
    // =========================================================================
    const labelDefs = [
      { text: "Sala Pé-Direito Duplo (6m)", pos: [7.2, 2.6, 12.8], zone: "yellow" },
      { text: "Escada Caracol (3 Níveis)", pos: [5.8, 1.8, 8.7], zone: "yellow" },
      { text: "Lavabo Térreo", pos: [8.2, 1.6, 8.7], zone: "bath" },
      { text: "Cozinha (3m)", pos: [7.0, 1.5, 5.8], zone: "yellow" },
      { text: "Passarela em L", pos: [5.6, 3.9, 12.2], zone: "green" },
      { text: "Q1 (Frente · 3,4m)", pos: [3.3, 4.7, 13.5], zone: "green" },
      { text: "BWC Social Sup.", pos: [3.3, 4.7, 11.35], zone: "bath" },
      { text: "Q2 (Meio)", pos: [3.3, 4.7, 9.2], zone: "green" },
      { text: "Suíte + BWC Privativo", pos: [3.3, 4.7, 5.6], zone: "green" },
      { text: "Escritório Aberto", pos: [7.0, 4.7, 5.8], zone: "green" },
      { text: "Mini Jardim + Corredor", pos: [9.4, 1.2, 17.5], zone: "blue" },
      { text: "Lavanderia + Ferram. (sob entrada)", pos: [6.8, -1.3, 16.8], zone: "red" },
      { text: "Garagem Livre (2 carros)", pos: [4.8, -1.3, 11.8], zone: "red" },
      { text: "BWC Subsolo (Gourmet/Pisc.)", pos: [8.15, -1.3, 8.7], zone: "bath" },
      { text: "Cozinha Gourmet", pos: [7.0, -1.3, 5.8], zone: "red" },
      { text: "Piscina & Quintal (-3m)", pos: [3.2, -2.1, 2.2], zone: "blue" },
      { text: "Pilares 6m + Vigas 5m", pos: [0.5, 0.7, 14.7], zone: "blue" }
    ];

    const labelEls = labelDefs.map(function (def) {
      const el = document.createElement("div");
      el.className = "room-label";
      el.dataset.zone = def.zone;
      el.textContent = def.text;
      labelsLayer.appendChild(el);
      return { el: el, vec: new THREE.Vector3(def.pos[0], def.pos[1], def.pos[2]) };
    });

    let showLabels = true;
    function updateLabels() {
      if (!showLabels) {
        labelsLayer.style.display = "none";
        return;
      }
      labelsLayer.style.display = "block";
      const w = host.clientWidth;
      const h = host.clientHeight;
      labelEls.forEach(function (item) {
        const p = item.vec.clone().project(camera);
        if (p.z > 1 || p.z < -1) {
          item.el.style.opacity = "0";
          return;
        }
        const sx = (p.x * 0.5 + 0.5) * w;
        const sy = (-p.y * 0.5 + 0.5) * h;
        item.el.style.left = sx + "px";
        item.el.style.top = sy + "px";
        item.el.style.opacity = (sx < 10 || sx > w - 10 || sy < 10 || sy > h - 10) ? "0" : "1";
      });
    }

    // =========================================================================
    // 13. ON-DEMAND ORBIT CONTROLLER + MULTI-TOUCH MOBILE PINCH/ZOOM
    // =========================================================================
    const orbit = {
      target: new THREE.Vector3(5.0, 2.0, 10.0),
      spherical: new THREE.Spherical(26, Math.PI * 0.44, 0.0),
      goalTarget: new THREE.Vector3(5.0, 2.0, 10.0),
      goalSpherical: new THREE.Spherical(26, Math.PI * 0.44, 0.0),
      animating: false,
      rafId: null
    };

    function applyCamera() {
      const offset = new THREE.Vector3().setFromSpherical(orbit.spherical);
      camera.position.copy(orbit.target).add(offset);
      camera.lookAt(orbit.target);
    }

    function renderOnce() {
      applyCamera();
      renderer.render(scene, camera);
      updateLabels();
    }

    function requestRender() {
      if (orbit.animating) return;
      orbit.animating = true;
      orbit.rafId = requestAnimationFrame(tick);
    }

    function tick() {
      const lerp = 0.16;
      orbit.target.lerp(orbit.goalTarget, lerp);
      orbit.spherical.radius += (orbit.goalSpherical.radius - orbit.spherical.radius) * lerp;
      orbit.spherical.phi += (orbit.goalSpherical.phi - orbit.spherical.phi) * lerp;
      orbit.spherical.theta += (orbit.goalSpherical.theta - orbit.spherical.theta) * lerp;
      renderOnce();

      const moving =
        orbit.target.distanceToSquared(orbit.goalTarget) > 0.0005 ||
        Math.abs(orbit.spherical.radius - orbit.goalSpherical.radius) > 0.01 ||
        Math.abs(orbit.spherical.phi - orbit.goalSpherical.phi) > 0.001 ||
        Math.abs(orbit.spherical.theta - orbit.goalSpherical.theta) > 0.001;

      if (moving) {
        orbit.rafId = requestAnimationFrame(tick);
      } else {
        orbit.target.copy(orbit.goalTarget);
        orbit.spherical.copy(orbit.goalSpherical);
        renderOnce();
        orbit.animating = false;
        orbit.rafId = null;
      }
    }

    // Active pointer map for seamless mouse + 1-finger orbit + 2-finger pinch zoom/pan
    const activePointers = new Map();
    let lastPinchDist = 0;
    let lastMidX = 0;
    let lastMidY = 0;
    let isRightPan = false;

    function panBy(dx, dy) {
      const panSpeed = orbit.goalSpherical.radius * 0.0016;
      const right = new THREE.Vector3();
      const up = new THREE.Vector3();
      camera.matrix.extractBasis(right, up, new THREE.Vector3());
      orbit.goalTarget.addScaledVector(right, -dx * panSpeed);
      orbit.goalTarget.addScaledVector(up, dy * panSpeed);
    }

    host.addEventListener("pointerdown", function (e) {
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      isRightPan = e.button === 2 || e.shiftKey;
      host.setPointerCapture(e.pointerId);
      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        lastPinchDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        lastMidX = (pts[0].x + pts[1].x) / 2;
        lastMidY = (pts[0].y + pts[1].y) / 2;
      }
    });

    host.addEventListener("pointermove", function (e) {
      if (!activePointers.has(e.pointerId)) return;
      const prev = activePointers.get(e.pointerId);
      const dx = e.clientX - prev.x;
      const dy = e.clientY - prev.y;
      activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (activePointers.size === 2) {
        const pts = Array.from(activePointers.values());
        const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
        const midX = (pts[0].x + pts[1].x) / 2;
        const midY = (pts[0].y + pts[1].y) / 2;
        if (lastPinchDist > 0 && dist > 0) {
          orbit.goalSpherical.radius = Math.max(6, Math.min(58, orbit.goalSpherical.radius * (lastPinchDist / dist)));
        }
        panBy(midX - lastMidX, midY - lastMidY);
        lastPinchDist = dist;
        lastMidX = midX;
        lastMidY = midY;
        requestRender();
      } else if (activePointers.size === 1) {
        if (isRightPan) {
          panBy(dx, dy);
        } else {
          orbit.goalSpherical.theta -= dx * 0.0065;
          orbit.goalSpherical.phi = Math.max(0.14, Math.min(Math.PI * 0.495, orbit.goalSpherical.phi - dy * 0.0065));
        }
        requestRender();
      }
    });

    function removePointer(e) {
      activePointers.delete(e.pointerId);
      if (activePointers.size < 2) lastPinchDist = 0;
      if (activePointers.size === 0) isRightPan = false;
      try { host.releasePointerCapture(e.pointerId); } catch (_) {}
    }

    host.addEventListener("pointerup", removePointer);
    host.addEventListener("pointercancel", removePointer);
    host.addEventListener("contextmenu", function (e) { e.preventDefault(); });

    host.addEventListener("wheel", function (e) {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.1 : 0.9;
      orbit.goalSpherical.radius = Math.max(6, Math.min(58, orbit.goalSpherical.radius * factor));
      requestRender();
    }, { passive: false });

    // Camera Presets
    const CAMERAS = {
      front:    { target: [5.0, 2.2, 10.2], radius: 27.5, phi: 1.44, theta: 0.0 },
      street:   { target: [5.4, 2.0, 11.5], radius: 22.5, phi: 1.38, theta: -0.46 },
      pillars:  { target: [3.8, 0.2, 11.6], radius: 16.0, phi: 1.44, theta: -0.72 },
      interior: { target: [6.4, 2.4, 9.6],  radius: 10.0, phi: 1.38, theta: 0.28 },
      pool:     { target: [5.0, 0.6, 5.8],  radius: 21.0, phi: 1.24, theta: 2.68 },
      aerial:   { target: [5.0, 1.5, 10.0], radius: 31.5, phi: 0.78, theta: -0.62 }
    };

    function setCameraPreset(key) {
      const cfg = CAMERAS[key];
      if (!cfg) return;
      orbit.goalTarget.set(cfg.target[0], cfg.target[1], cfg.target[2]);
      orbit.goalSpherical.set(cfg.radius, cfg.phi, cfg.theta);
      document.querySelectorAll("[data-cam]").forEach(function (b) {
        b.classList.toggle("is-active", b.dataset.cam === key);
      });
      requestRender();
    }

    document.querySelectorAll("[data-cam]").forEach(function (btn) {
      btn.addEventListener("click", function () { setCameraPreset(btn.dataset.cam); });
    });

    // =========================================================================
    // 14. UI CONTROLS
    // =========================================================================
    let currentPalette = "modern";
    let isSketchColors = false;
    let isXray = false;

    function applyMaterialStyle() {
      const pal = PALETTES[currentPalette];
      if (isSketchColors) {
        mats.wallSub.color.setHex(0xdc2626);
        mats.wallSala.color.setHex(0xeab308);
        mats.wallKitchen.color.setHex(0xf59e0b);
        mats.wallBedrooms.color.setHex(0x22c55e);
        mats.passarela.color.setHex(0x16a34a);
        mats.wallOffice.color.setHex(0x4ade80);
        mats.wallBath.color.setHex(0x14b8a6);
        mats.corridor.color.setHex(0x38bdf8);
        mats.pillar.color.setHex(0x64748b);
        mats.beam.color.setHex(0x475569);
        mats.wallSala.map = null;
        mats.wallBedrooms.map = null;
        mats.wallSub.map = null;
      } else {
        mats.wallSala.color.setHex(pal.wallMain);
        mats.wallKitchen.color.setHex(pal.wallMain);
        mats.wallBedrooms.color.setHex(pal.wallUpper);
        mats.wallOffice.color.setHex(pal.wallUpper);
        mats.wallSub.color.setHex(pal.wallSub);
        mats.wallBath.color.setHex(0xd9edf0);
        mats.passarela.color.setHex(0xd9d4cb);
        mats.corridor.color.setHex(0xd6d2c8);
        mats.pillar.color.setHex(pal.pillar);
        mats.beam.color.setHex(pal.pillar);
        mats.roofTile.color.setHex(pal.roof);
        mats.wood.color.setHex(pal.accentWood);
        mats.metal.color.setHex(pal.metal);
        mats.wallSala.map = tex.stucco;
        mats.wallBedrooms.map = pal.useBrick ? tex.brick : tex.stucco;
        mats.wallSub.map = tex.concrete;
      }

      xrayMaterials.forEach(function (m) {
        m.transparent = isXray;
        m.opacity = isXray ? 0.25 : 1.0;
        m.depthWrite = !isXray;
        m.needsUpdate = true;
      });
      mats.wallSala.needsUpdate = true;
      mats.wallBedrooms.needsUpdate = true;
      mats.wallSub.needsUpdate = true;
      requestRender();
    }

    function applyLighting(mode) {
      if (mode === "day") {
        scene.background.setHex(0xcfe4f8);
        scene.fog.color.setHex(0xcfe4f8);
        sunLight.color.setHex(0xfff7e8);
        sunLight.intensity = 1.18;
        sunLight.position.set(16, 24, 26);
        hemiLight.intensity = 0.72;
        nightLightsGroup.visible = false;
        mats.water.emissiveIntensity = 0.22;
      } else if (mode === "sunset") {
        scene.background.setHex(0xf3b387);
        scene.fog.color.setHex(0xe89e78);
        sunLight.color.setHex(0xff9d5c);
        sunLight.intensity = 1.1;
        sunLight.position.set(-22, 10, 22);
        hemiLight.intensity = 0.55;
        nightLightsGroup.visible = true;
        mats.water.emissiveIntensity = 0.5;
      } else {
        scene.background.setHex(0x0b1220);
        scene.fog.color.setHex(0x0b1220);
        sunLight.color.setHex(0x6e8dc4);
        sunLight.intensity = 0.28;
        sunLight.position.set(-14, 18, 16);
        hemiLight.intensity = 0.22;
        nightLightsGroup.visible = true;
        mats.water.emissiveIntensity = 0.95;
      }
      requestRender();
    }

    document.getElementById("toggle-sketch").addEventListener("change", function (e) { isSketchColors = e.target.checked; applyMaterialStyle(); });
    document.getElementById("toggle-xray").addEventListener("change", function (e) { isXray = e.target.checked; applyMaterialStyle(); });
    document.getElementById("toggle-wall").addEventListener("change", function (e) { frontWallGroup.visible = e.target.checked; requestRender(); });
    document.getElementById("toggle-roof").addEventListener("change", function (e) { roofGroup.visible = e.target.checked; requestRender(); });
    document.getElementById("toggle-cars").addEventListener("change", function (e) { carsGroup.visible = e.target.checked; requestRender(); });
    document.getElementById("toggle-labels").addEventListener("change", function (e) { showLabels = e.target.checked; updateLabels(); });

    document.querySelectorAll("[data-light]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        document.querySelectorAll("[data-light]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        applyLighting(btn.dataset.light);
      });
    });

    document.querySelectorAll("[data-palette]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        currentPalette = btn.dataset.palette;
        document.querySelectorAll("[data-palette]").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        if (isSketchColors) {
          isSketchColors = false;
          document.getElementById("toggle-sketch").checked = false;
        }
        applyMaterialStyle();
      });
    });

    function onResize() {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      renderOnce();
    }

    window._house3dResize = onResize;
    window.addEventListener("resize", onResize);
    window.addEventListener("beforeunload", function () {
      if (orbit.rafId) cancelAnimationFrame(orbit.rafId);
      renderer.dispose();
    });

    setCameraPreset("front");
    renderOnce();
  }
})();
