// Real-World OS 2.0 · 全球同步时空地球仪 & 规律图谱引擎
(function () {
  const STORAGE_KEY = "rwos_v2_state";
  const { domains, nodes } = window.RWOS_DATA;
  const epochs = window.RWOS_EPOCHS || [];
  const countryZhMap = window.RWOS_COUNTRY_ZH || {};

  const domainMap = Object.fromEntries(domains.map(d => [d.id, d]));
  const nodeMap = Object.fromEntries(nodes.map(n => [n.id, n]));

  // 40 条底层规律的双向邻接表
  const adjacency = {};
  nodes.forEach(n => { adjacency[n.id] = new Set(n.links || []); });
  nodes.forEach(n => { (n.links || []).forEach(t => { if (adjacency[t]) adjacency[t].add(n.id); }); });

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem("rwos_academy_state_v3");
      if (raw) {
        const p = JSON.parse(raw);
        return {
          statuses: p.statuses || {},
          notes: p.notes || {},
          epochNotes: p.epochNotes || p.eraNotes || {}
        };
      }
    } catch (e) {}
    return { statuses: {}, notes: {}, epochNotes: {} };
  }

  let state = loadState();
  let currentView = "globe"; // globe | compare | models
  let currentEpochIdx = 6; // 默认定格在最具震撼力的 1776年（历史性大分流）
  let focusedRegionKey = null; // 当前聚焦的并行文明 key
  let inspectorCollapsed = false;
  let autoPlayTimer = null;
  let playSpeed = 1; // 1x (3200ms) | 2x (1800ms)

  // 3D 地球仪状态
  let globe = null;
  let allPolygons = [];
  let countryColorMap = new Map(); // countryId -> hex color
  let countryRegionMap = new Map(); // countryId -> region key
  let autoRotate = false;

  // 规律图谱与搜索状态
  let compareQuery = "";
  let modelQuery = "";
  let modelStatusFilter = "all";
  let modelDomainFilter = "all";
  let selectedModelId = "eco-4"; // 默认聚焦“杰文斯悖论”，进图谱第一眼就能看到炫酷跨领域连线与右侧4行卡
  let hoveredModelId = null;
  let cmdIdx = 0;
  let cmdCache = [];

  // 支持 URL Hash 定位（如 #y=y-1776）
  (function initFromHash() {
    const hash = window.location.hash || "";
    const m = hash.match(/y=([a-z0-9-]+)/i);
    if (m) {
      const found = epochs.findIndex(e => e.id === m[1]);
      if (found >= 0) currentEpochIdx = found;
    }
  })();

  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function getStatus(id) { return state.statuses[id] || "unread"; }
  function getNotes(id) { return state.notes[id] || []; }

  function esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function hexToRgba(hex, alpha) {
    const h = (hex || "#38bdf8").replace("#", "");
    const r = parseInt(h.slice(0, 2), 16) || 56;
    const g = parseInt(h.slice(2, 4), 16) || 189;
    const b = parseInt(h.slice(4, 6), 16) || 248;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2000);
  }

  // ==================== Three.js 3D 地球仪（多文明同色系并行高亮） ====================
  async function initGlobe() {
    const container = document.getElementById("globeContainer");
    const wrap = document.getElementById("globeWrap");
    if (!container || typeof Globe === "undefined") return;

    globe = Globe()(container)
      .backgroundColor("rgba(0,0,0,0)")
      .showGlobe(true)
      .showAtmosphere(true)
      .atmosphereColor("#38bdf8")
      .atmosphereAltitude(0.15)
      .width(wrap.clientWidth || 840)
      .height(wrap.clientHeight || 580)
      .polygonCapColor(f => {
        const c = countryColorMap.get(String(f.id));
        if (c) return hexToRgba(c, 0.84);
        return f.properties && f.properties.isChinaProvince ? "#182840" : "#111c2d";
      })
      .polygonSideColor(f => {
        const c = countryColorMap.get(String(f.id));
        return c ? hexToRgba(c, 0.45) : "rgba(15, 23, 42, 0.3)";
      })
      .polygonStrokeColor(f => {
        const c = countryColorMap.get(String(f.id));
        if (c) return "rgba(255, 255, 255, 0.88)";
        return f.properties && f.properties.isChinaProvince ? "rgba(148, 163, 184, 0.42)" : "rgba(148, 163, 184, 0.2)";
      })
      .polygonAltitude(f => {
        const c = countryColorMap.get(String(f.id));
        if (c) {
          const rk = countryRegionMap.get(String(f.id));
          return focusedRegionKey && rk === focusedRegionKey ? 0.062 : 0.042;
        }
        return f.properties && f.properties.isChinaProvince ? 0.008 : 0.005;
      })
      .polygonsTransitionDuration(420)
      .polygonLabel(f => {
        const raw = (f.properties && f.properties.name) || "";
        const zh = (f.properties && f.properties.isChinaProvince) ? raw : (countryZhMap[raw] || raw);
        const c = countryColorMap.get(String(f.id));
        return `<div style="background:rgba(7,12,22,0.94);border:1px solid ${c || 'rgba(255,255,255,0.2)'};padding:4px 9px;border-radius:6px;font-size:12px;color:#fff;">
          <strong>${esc(zh)}</strong>${c ? ' <span style="color:' + c + ';">· 同期高亮区</span>' : ''}
        </div>`;
      })
      .onPolygonClick(f => {
        const rk = countryRegionMap.get(String(f.id));
        if (rk) focusRegion(rk);
      })
      .arcColor(d => [d.color || "#38bdf8", "#ffffff"])
      .arcDashLength(0.45)
      .arcDashGap(0.22)
      .arcDashAnimateTime(2200)
      .arcStroke(0.68)
      .arcAltitudeAutoScale(0.36)
      .pointsData([])
      .pointColor(d => d.color || "#38bdf8")
      .pointAltitude(0.075)
      .pointRadius(0.5)
      .ringColor(() => t => `rgba(255, 255, 255, ${1 - t})`)
      .ringMaxRadius(3.8)
      .ringPropagationSpeed(2.0)
      .ringRepeatPeriod(1200)
      .htmlElementsData([])
      .htmlAltitude(0.082)
      .htmlElement(d => {
        const el = document.createElement("div");
        el.className = `globe-pin-el ${d.offset || ""}`;
        el.style.setProperty("--pin-c", d.color || "#38bdf8");
        el.innerHTML = `<div class="globe-pin-title">${esc(d.label)}</div><div class="globe-pin-sub">${esc(d.sub)}</div>`;
        return el;
      });

    const mat = globe.globeMaterial();
    if (mat && mat.color) {
      mat.color.set("#071222");
      if (mat.emissive) mat.emissive.set("#030914");
      mat.shininess = 18;
    }

    const controls = globe.controls();
    if (controls) {
      controls.autoRotate = false;
      controls.autoRotateSpeed = 0.4;
      controls.enableDamping = true;
      controls.dampingFactor = 0.08;
    }

    if (typeof ResizeObserver !== "undefined") {
      new ResizeObserver(() => {
        if (globe && wrap.clientWidth > 0 && wrap.clientHeight > 0) {
          globe.width(wrap.clientWidth).height(wrap.clientHeight);
        }
      }).observe(wrap);
    }

    try {
      const [worldRes, cnRes] = await Promise.all([
        fetch("./vendor/countries-110m.json"),
        fetch("./vendor/china-provinces.json?v=2")
      ]);
      const topo = await worldRes.json();
      const cnGeo = await cnRes.json();
      const worldFeats = topojson.feature(topo, topo.objects.countries).features
        .filter(f => !["010", "156", "158"].includes(String(f.id)));
      const chinaFeats = (cnGeo.features || [])
        .filter(f => f.geometry && (f.geometry.type === "Polygon" || f.geometry.type === "MultiPolygon") && f.properties && f.properties.name)
        .map(f => ({ ...f, id: String(f.properties.adcode), properties: { ...f.properties, isChinaProvince: true } }));

      allPolygons = [...worldFeats, ...chinaFeats];
      globe.polygonsData(allPolygons);
      syncGlobeToEpoch(epochs[currentEpochIdx], true);
    } catch (e) {
      console.error("加载真实地图边界失败:", e);
    }
  }

  function syncGlobeToEpoch(epoch, flyToGlobal = true) {
    if (!globe || !epoch) return;
    countryColorMap = new Map();
    countryRegionMap = new Map();
    const pins = [];

    (epoch.regions || []).forEach(r => {
      (r.countries || []).forEach(cid => {
        countryColorMap.set(String(cid), r.color);
        countryRegionMap.set(String(cid), r.key);
      });
      if (r.pin) pins.push({ ...r.pin, color: r.color });
    });

    globe
      .polygonCapColor(f => {
        const c = countryColorMap.get(String(f.id));
        if (c) return hexToRgba(c, 0.84);
        return f.properties && f.properties.isChinaProvince ? "#182840" : "#111c2d";
      })
      .polygonSideColor(f => {
        const c = countryColorMap.get(String(f.id));
        return c ? hexToRgba(c, 0.45) : "rgba(15, 23, 42, 0.3)";
      })
      .polygonStrokeColor(f => {
        const c = countryColorMap.get(String(f.id));
        if (c) return "rgba(255, 255, 255, 0.88)";
        return f.properties && f.properties.isChinaProvince ? "rgba(148, 163, 184, 0.42)" : "rgba(148, 163, 184, 0.2)";
      })
      .polygonAltitude(f => {
        const c = countryColorMap.get(String(f.id));
        if (c) {
          const rk = countryRegionMap.get(String(f.id));
          return focusedRegionKey && rk === focusedRegionKey ? 0.062 : 0.042;
        }
        return f.properties && f.properties.isChinaProvince ? 0.008 : 0.005;
      })
      .arcsData(epoch.arcs || [])
      .pointsData(pins)
      .ringsData(pins)
      .htmlElementsData(pins);

    if (flyToGlobal && epoch.pov) {
      globe.pointOfView(epoch.pov, 900);
    }
  }

  // ==================== 渲染时空地球仪视图 ====================
  function renderGlobeView() {
    const epoch = epochs[currentEpochIdx];
    if (!epoch) return;

    // 同步 URL Hash
    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, "", `#y=${epoch.id}`);
    }

    syncGlobeToEpoch(epoch, !focusedRegionKey);

    // 左上角极简浮层
    document.getElementById("hudTop").innerHTML = `
      <div class="hud-top-row">
        <span class="hud-year-tag">${epoch.year} · ${epoch.eraGroup}</span>
        <button class="btn btn-sm" onclick="toggleInspector(${!inspectorCollapsed})">${inspectorCollapsed ? "展开对照" : "纯看地图"}</button>
      </div>
      <div class="hud-headline">${epoch.headline}</div>
      <div class="hud-verdict">${epoch.verdict}</div>
    `;

    // 右侧同年代多文明精简对照面板
    document.getElementById("inspectorHead").innerHTML = `
      <span style="font-size:13px;font-weight:700;">⏱️ ${epoch.shortYear} · 全球同期并行现场</span>
      <button class="close-btn" onclick="toggleInspector(true)" title="收起看全图 (M)">×</button>
    `;

    const models = (epoch.modelIds || []).map(id => nodeMap[id]).filter(Boolean);
    const noteVal = state.epochNotes[epoch.id] || "";

    document.getElementById("inspectorBody").innerHTML = `
      ${epoch.regions.map(r => `
        <div class="region-compare-card ${focusedRegionKey === r.key ? "focused" : ""}" style="--rc-c:${r.color}" onclick="focusRegion('${r.key}')">
          <div class="rc-top">
            <span class="rc-name">${r.name}</span>
            <span class="rc-fly">${focusedRegionKey === r.key ? "📍 已聚焦" : "点击飞镜 →"}</span>
          </div>
          <div class="rc-summary">${r.summary}</div>
          <ul class="rc-facts">
            ${r.facts.map(f => `<li>${f}</li>`).join("")}
          </ul>
          <div class="rc-modern">🎯 ${r.modernLink}</div>
        </div>
      `).join("")}

      <div class="models-strip">
        <div class="strip-label">🕸️ 背后的底层规律（点击看 4 行实战卡）</div>
        <div class="links-wrap">
          ${models.map(m => {
            const d = domainMap[m.domain];
            return `<button type="button" class="link-pill" onclick="openModelDrawer('${m.id}')">
              <i class="dot" style="background:${d.color};margin:0;"></i>${m.title}
            </button>`;
          }).join("")}
        </div>
      </div>

      <div>
        <div style="font-size:11px;font-weight:700;color:var(--text-dim);margin-bottom:4px;">✍️ 我的思考（自动保存）</div>
        <textarea class="note-box" id="epochNoteInput" placeholder="针对 ${epoch.shortYear} 的古今对比，记一句自己的想法...">${esc(noteVal)}</textarea>
      </div>
    `;

    const noteEl = document.getElementById("epochNoteInput");
    if (noteEl) {
      noteEl.addEventListener("input", e => {
        state.epochNotes[epoch.id] = e.target.value;
        saveState();
        renderTimeline();
      });
    }

    document.getElementById("inspectorFoot").innerHTML = `
      <button class="btn btn-sm" onclick="selectEpoch(${currentEpochIdx - 1})" ${currentEpochIdx === 0 ? "disabled" : ""}>← 上一时刻</button>
      <span style="font-size:11.5px;color:var(--text-dim);">${currentEpochIdx + 1} / ${epochs.length}</span>
      <button class="btn btn-sm btn-primary" onclick="selectEpoch(${currentEpochIdx + 1})" ${currentEpochIdx === epochs.length - 1 ? "disabled" : ""}>下一时刻 →</button>
    `;

    document.getElementById("inspectorBody").scrollTop = 0;
    renderTimeline();
  }

  function renderTimeline() {
    const slider = document.getElementById("epochSlider");
    if (slider) {
      slider.max = epochs.length - 1;
      slider.value = currentEpochIdx;
    }

    const container = document.getElementById("tlNodes");
    container.innerHTML = epochs.map((ep, i) => {
      const hasNote = !!(state.epochNotes[ep.id] && state.epochNotes[ep.id].trim());
      return `
        <button type="button" class="tl-node ${i === currentEpochIdx ? "active" : ""} ${hasNote ? "has-note" : ""}" data-idx="${i}" onclick="selectEpoch(${i})">
          <span class="tl-dot"></span>
          <span class="tl-year">${ep.shortYear}</span>
          <span class="tl-era">${ep.eraGroup}</span>
        </button>
      `;
    }).join("");

    const activeEl = container.querySelector(`.tl-node[data-idx="${currentEpochIdx}"]`);
    if (activeEl && activeEl.scrollIntoView) {
      activeEl.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    }
  }

  window.selectEpoch = function (idx, regionKey = null) {
    if (idx < 0 || idx >= epochs.length) return;
    currentEpochIdx = idx;
    focusedRegionKey = regionKey;
    renderGlobeView();
    if (regionKey) {
      const r = epochs[idx].regions.find(x => x.key === regionKey);
      if (globe && r && r.pov) globe.pointOfView(r.pov, 850);
    }
  };

  window.focusRegion = function (regionKey) {
    const epoch = epochs[currentEpochIdx];
    const r = epoch.regions.find(x => x.key === regionKey);
    if (!r) return;
    focusedRegionKey = regionKey;
    syncGlobeToEpoch(epoch, false);
    if (globe && r.pov) globe.pointOfView(r.pov, 820);
    document.querySelectorAll(".region-compare-card").forEach(el => {
      el.classList.toggle("focused", el.getAttribute("onclick") === `focusRegion('${regionKey}')`);
    });
  };

  window.focusEpochGlobal = function () {
    focusedRegionKey = null;
    const epoch = epochs[currentEpochIdx];
    syncGlobeToEpoch(epoch, true);
    renderGlobeView();
  };

  window.toggleInspector = function (collapse) {
    inspectorCollapsed = collapse;
    document.getElementById("inspector").classList.toggle("collapsed", collapse);
    document.getElementById("reopenBtn").classList.toggle("hidden", !collapse);
    const epoch = epochs[currentEpochIdx];
    document.getElementById("hudTop").innerHTML = `
      <div class="hud-top-row">
        <span class="hud-year-tag">${epoch.year} · ${epoch.eraGroup}</span>
        <button class="btn btn-sm" onclick="toggleInspector(${!inspectorCollapsed})">${inspectorCollapsed ? "展开对照" : "纯看地图"}</button>
      </div>
      <div class="hud-headline">${epoch.headline}</div>
      <div class="hud-verdict">${epoch.verdict}</div>
    `;
  };

  window.toggleRotate = function () {
    autoRotate = !autoRotate;
    if (globe && globe.controls()) globe.controls().autoRotate = autoRotate;
    document.getElementById("rotateBtn").textContent = autoRotate ? "自转：开" : "自转：关";
  };

  window.togglePlaySpeed = function () {
    playSpeed = playSpeed === 1 ? 2 : 1;
    document.getElementById("speedBtn").textContent = `${playSpeed}x`;
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = setInterval(advanceAutoPlay, playSpeed === 1 ? 3200 : 1800);
    }
  };

  function advanceAutoPlay() {
    currentEpochIdx = (currentEpochIdx + 1) % epochs.length;
    focusedRegionKey = null;
    renderGlobeView();
  }

  window.toggleAutoPlay = function () {
    const btn = document.getElementById("playBtn");
    if (autoPlayTimer) {
      clearInterval(autoPlayTimer);
      autoPlayTimer = null;
      btn.textContent = "▶ 穿越 5000 年";
      return;
    }
    if (!inspectorCollapsed) toggleInspector(true);
    btn.textContent = "⏸ 暂停穿越";
    autoPlayTimer = setInterval(advanceAutoPlay, playSpeed === 1 ? 3200 : 1800);
  };

  // ==================== 视图 2：5000 年古今中外交叉对照表 ====================
  function renderCompareTable() {
    const q = compareQuery.trim().toLowerCase();
    const list = document.getElementById("compareList");
    const filtered = epochs
      .map((ep, idx) => ({ ep, idx }))
      .filter(({ ep }) => {
        if (!q) return true;
        const regText = ep.regions.map(r => `${r.name} ${r.summary} ${r.facts.join(" ")} ${r.modernLink}`).join(" ");
        return `${ep.year} ${ep.shortYear} ${ep.eraGroup} ${ep.headline} ${ep.verdict} ${regText}`.toLowerCase().includes(q);
      });

    if (!filtered.length) {
      list.innerHTML = `<div style="text-align:center;padding:48px;color:var(--text-dim);">没有匹配“${esc(compareQuery)}”的历史时刻</div>`;
      return;
    }

    list.innerHTML = filtered.map(({ ep, idx }) => `
      <div class="epoch-row">
        <div class="epoch-row-head">
          <div>
            <span class="epoch-row-year">${ep.year}</span>
            <span class="epoch-row-title">${ep.headline}</span>
          </div>
          <button class="btn btn-sm" onclick="jumpToGlobe(${idx})">🌍 3D 地图定位 →</button>
        </div>
        <div class="epoch-row-verdict">${ep.verdict}</div>
        <div class="epoch-row-cols">
          ${ep.regions.map(r => `
            <div class="epoch-cell" style="--cell-c:${r.color}" onclick="jumpToGlobe(${idx}, '${r.key}')">
              <div class="epoch-cell-name">
                <span>${r.name}</span>
                <span style="font-size:10.5px;color:${r.color};font-weight:500;">飞镜 →</span>
              </div>
              <div class="epoch-cell-text">${r.summary}</div>
            </div>
          `).join("")}
        </div>
      </div>
    `).join("");
  }

  window.jumpToGlobe = function (idx, regionKey = null) {
    switchView("globe");
    selectEpoch(idx, regionKey);
  };

  // ==================== 视图 3：一屏放射星环连线图谱 (40 · 零滚动) ====================
  function renderDomainFilters() {
    const box = document.getElementById("domainFilters");
    if (!box) return;
    box.innerHTML = `
      <button type="button" class="filter-chip ${modelDomainFilter === "all" ? "active" : ""}" onclick="setDomainFilter('all')">全领域</button>
      ${domains.map(d => `
        <button type="button" class="filter-chip ${modelDomainFilter === d.id ? "active" : ""}" onclick="setDomainFilter('${d.id}')">
          <i class="dot" style="background:${d.color};margin-right:4px;"></i>${d.name.slice(0, 2)}
        </button>
      `).join("")}
    `;
  }

  window.setDomainFilter = function (domId) {
    modelDomainFilter = domId;
    renderDomainFilters();
    updateModelGhosting();
  };

  function renderModels() {
    renderDomainFilters();
    const svg = document.getElementById("radialGraphSvg");
    if (!svg) return;

    const cx = 460, cy = 360, R = 230;
    const sectorAngle = (Math.PI * 2) / domains.length;
    const gapAngle = 0.14; // 扇区间呼吸间距
    const nodePos = {};

    // 计算 40 个节点的放射星环坐标
    let arcBgHtml = "";
    domains.forEach((dom, dIdx) => {
      const startA = -Math.PI / 2 + dIdx * sectorAngle + gapAngle / 2;
      const endA = -Math.PI / 2 + (dIdx + 1) * sectorAngle - gapAngle / 2;
      const dNodes = nodes.filter(n => n.domain === dom.id);
      const step = dNodes.length > 1 ? (endA - startA) / (dNodes.length - 1) : 0;

      // 内环领域彩色细弧
      const rArc = R - 14;
      const ax1 = cx + rArc * Math.cos(startA);
      const ay1 = cy + rArc * Math.sin(startA);
      const ax2 = cx + rArc * Math.cos(endA);
      const ay2 = cy + rArc * Math.sin(endA);
      arcBgHtml += `<path d="M ${ax1.toFixed(1)} ${ay1.toFixed(1)} A ${rArc} ${rArc} 0 0 1 ${ax2.toFixed(1)} ${ay2.toFixed(1)}" fill="none" stroke="${dom.color}" stroke-opacity="0.38" stroke-width="3" stroke-linecap="round" />`;

      dNodes.forEach((n, i) => {
        const angle = startA + i * step;
        nodePos[n.id] = {
          x: cx + R * Math.cos(angle),
          y: cy + R * Math.sin(angle),
          angle,
          deg: (angle * 180) / Math.PI,
          color: dom.color
        };
      });
    });

    // 构建去重无向连线（向圆心优雅弯曲的二次贝塞尔曲线）
    const edgeSet = new Set();
    let edgesHtml = "";
    nodes.forEach(n => {
      Array.from(adjacency[n.id] || []).forEach(tid => {
        const key = n.id < tid ? `${n.id}|${tid}` : `${tid}|${n.id}`;
        if (edgeSet.has(key) || !nodePos[n.id] || !nodePos[tid]) return;
        edgeSet.add(key);
        const p1 = nodePos[n.id];
        const p2 = nodePos[tid];
        const mx = (p1.x + p2.x) / 2;
        const my = (p1.y + p2.y) / 2;
        const ctrlX = cx * 0.72 + mx * 0.28;
        const ctrlY = cy * 0.72 + my * 0.28;
        edgesHtml += `<path class="graph-edge" data-u="${n.id}" data-v="${tid}" d="M ${p1.x.toFixed(1)} ${p1.y.toFixed(1)} Q ${ctrlX.toFixed(1)} ${ctrlY.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}" />`;
      });
    });

    // 构建 40 个星环节点与放射标签
    let nodesHtml = "";
    nodes.forEach(n => {
      const p = nodePos[n.id];
      const st = getStatus(n.id);
      const isLeft = Math.cos(p.angle) < -0.05;
      const rot = isLeft ? p.deg + 180 : p.deg;
      const lx = isLeft ? -14 : 14;
      const anchor = isLeft ? "end" : "start";
      const fillC = st === "mastered" ? "#10b981" : (st === "read" ? p.color : "#1e293b");

      nodesHtml += `
        <g class="graph-node-g" data-id="${n.id}" style="--nd-c:${p.color}" transform="translate(${p.x.toFixed(1)}, ${p.y.toFixed(1)})">
          <circle class="graph-node-circle" cx="0" cy="0" r="${st === "mastered" ? 6.5 : 5.5}" fill="${fillC}" stroke="${p.color}" stroke-width="2" />
          <text class="graph-node-label" x="${lx}" y="4" text-anchor="${anchor}" transform="rotate(${rot.toFixed(1)})">${esc(n.title)}</text>
        </g>
      `;
    });

    // 中心徽标圆环
    const centerHtml = `
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="rgba(148,163,184,0.08)" stroke-dasharray="3 5" />
      <circle cx="${cx}" cy="${cy}" r="54" fill="rgba(9,14,24,0.82)" stroke="rgba(255,255,255,0.08)" />
      <text x="${cx}" y="${cy - 5}" text-anchor="middle" fill="#f1f5f9" font-size="13" font-weight="800">40 条规律</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" fill="#64748b" font-size="10.5">悬浮看连线 · 点击详查</text>
    `;

    svg.innerHTML = `${centerHtml}${arcBgHtml}<g id="graphEdgesLayer">${edgesHtml}</g><g id="graphNodesLayer">${nodesHtml}</g>`;

    svg.querySelectorAll(".graph-node-g").forEach(g => {
      const id = g.dataset.id;
      g.addEventListener("mouseenter", () => { hoveredModelId = id; updateModelGhosting(); });
      g.addEventListener("mouseleave", () => { hoveredModelId = null; updateModelGhosting(); });
      g.addEventListener("click", () => selectGraphModel(id));
    });

    if (!selectedModelId || !nodeMap[selectedModelId]) selectedModelId = "eco-4";
    renderGraphInspector(selectedModelId);
    updateModelGhosting();
  }

  window.selectGraphModel = function (id) {
    if (!nodeMap[id]) return;
    selectedModelId = id;
    if (getStatus(id) === "unread") { state.statuses[id] = "read"; saveState(); }
    renderGraphInspector(id);
    updateModelGhosting();
  };

  function updateModelGhosting() {
    const svg = document.getElementById("radialGraphSvg");
    if (!svg) return;
    const q = modelQuery.trim().toLowerCase();
    const focusId = hoveredModelId || selectedModelId;
    const focusLinks = focusId ? adjacency[focusId] : null;
    const focusColor = focusId && nodeMap[focusId] ? domainMap[nodeMap[focusId].domain].color : "#38bdf8";

    const matchedIds = new Set();
    nodes.forEach(n => {
      const st = getStatus(n.id);
      const okDomain = modelDomainFilter === "all" || n.domain === modelDomainFilter;
      const okStatus = modelStatusFilter === "all" || st === modelStatusFilter;
      const okQuery = !q || `${n.title} ${n.tag} ${n.rule} ${n.trigger} ${n.caseStudy} ${n.action}`.toLowerCase().includes(q);
      if (okDomain && okStatus && okQuery) matchedIds.add(n.id);
    });

    const hasFilter = q || modelDomainFilter !== "all" || modelStatusFilter !== "all";

    svg.querySelectorAll(".graph-node-g").forEach(g => {
      const id = g.dataset.id;
      const circle = g.querySelector(".graph-node-circle");
      const st = getStatus(id);
      const domColor = domainMap[nodeMap[id].domain].color;
      g.classList.remove("selected", "linked", "ghosted");

      if (circle) {
        circle.setAttribute("fill", st === "mastered" ? "#10b981" : (st === "read" ? domColor : "#1e293b"));
        circle.setAttribute("r", id === focusId ? "8.5" : (st === "mastered" ? "6.5" : "5.5"));
      }

      if (hasFilter && !hoveredModelId) {
        if (!matchedIds.has(id)) g.classList.add("ghosted");
        else if (id === selectedModelId) g.classList.add("selected");
      } else if (focusId) {
        if (id === focusId) g.classList.add("selected");
        else if (focusLinks && focusLinks.has(id)) g.classList.add("linked");
        else g.classList.add("ghosted");
      }
    });

    svg.querySelectorAll(".graph-edge").forEach(edge => {
      const u = edge.dataset.u;
      const v = edge.dataset.v;
      edge.classList.remove("active", "ghosted");
      if (hasFilter && !hoveredModelId) {
        if (matchedIds.has(u) && matchedIds.has(v)) {
          edge.classList.add("active");
          edge.style.setProperty("--edge-c", "#38bdf8");
        } else {
          edge.classList.add("ghosted");
        }
      } else if (focusId) {
        if (u === focusId || v === focusId) {
          edge.classList.add("active");
          edge.style.setProperty("--edge-c", focusColor);
        } else {
          edge.classList.add("ghosted");
        }
      }
    });
  }

  function buildModelCardHtml(id, inGraphView) {
    const n = nodeMap[id];
    const st = getStatus(id);
    const notes = getNotes(id);
    const linked = Array.from(adjacency[id]).map(lid => nodeMap[lid]).filter(Boolean);
    const relatedEpochs = epochs.map((ep, i) => ({ ep, i })).filter(({ ep }) => (ep.modelIds || []).includes(id));
    const clickModelFn = inGraphView ? "selectGraphModel" : "openModelDrawer";

    return `
      <div class="status-bar">
        <button class="status-btn ${st === "read" ? "active-read" : ""}" onclick="setModelStatus('${id}','read')">🔵 已理解</button>
        <button class="status-btn ${st === "mastered" ? "active-mastered" : ""}" onclick="setModelStatus('${id}','mastered')">🟢 已内化</button>
        <button class="status-btn" onclick="setModelStatus('${id}','unread')">⚪ 重置</button>
      </div>
      <div class="card-block highlight"><div class="block-label">01 · 一句话铁律</div><div class="block-text iron-rule">${n.rule}</div></div>
      <div class="card-block"><div class="block-label">02 · 现实触发器</div><div class="block-text">${n.trigger}</div></div>
      <div class="card-block"><div class="block-label">03 · 古今中外切面</div><div class="block-text">${n.caseStudy}</div></div>
      <div class="card-block"><div class="block-label">04 · 行动自检</div><div class="block-text">${n.action}</div></div>
      ${relatedEpochs.length ? `
        <div class="card-block">
          <div class="block-label">🌍 对应历史时刻（点击飞镜）</div>
          <div class="links-wrap">
            ${relatedEpochs.map(({ ep, i }) => `<button class="link-pill" onclick="closeDrawer();jumpToGlobe(${i})">${ep.shortYear} · ${ep.eraGroup}</button>`).join("")}
          </div>
        </div>
      ` : ""}
      <div class="card-block">
        <div class="block-label">🕸️ 跨领域关联规律（点击切换焦点）</div>
        <div class="links-wrap">
          ${linked.map(ln => `<button class="link-pill" onclick="${clickModelFn}('${ln.id}')"><i class="dot" style="background:${domainMap[ln.domain].color};margin:0;"></i>${ln.title}</button>`).join("")}
        </div>
      </div>
      <div class="card-block">
        <div class="block-label">现实贴标签 · 内化记录 (${notes.length}/3)</div>
        <div class="note-input-row">
          <input type="text" id="${inGraphView ? 'giNoteInput' : 'modelNoteInput'}" placeholder="记一句现实中撞到这个规律的瞬间..." />
          <button class="btn btn-primary btn-sm" onclick="addModelNote('${id}', ${inGraphView})">记录</button>
        </div>
        ${notes.length ? notes.map((item, idx) => `
          <div class="note-item">
            <div><div>${esc(item.text)}</div><div style="font-size:10px;color:var(--text-dim);margin-top:2px;">${item.date}</div></div>
            <button class="note-del" onclick="delModelNote('${id}',${idx})">×</button>
          </div>
        `).join("") : `<div style="font-size:12px;color:var(--text-dim);">在现实中成功套用 3 次，自动点亮已内化。</div>`}
      </div>
    `;
  }

  function renderGraphInspector(id) {
    const n = nodeMap[id];
    if (!n) return;
    const d = domainMap[n.domain];
    const badge = document.getElementById("giBadge");
    if (!badge) return;
    badge.textContent = `${d.name} · ${n.tag}`;
    badge.style.background = d.bg;
    badge.style.color = d.color;
    badge.style.border = `1px solid ${d.border}`;
    document.getElementById("giTitle").textContent = n.title;
    const body = document.getElementById("giBody");
    body.innerHTML = buildModelCardHtml(id, true);
    body.scrollTop = 0;
    const inp = document.getElementById("giNoteInput");
    if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") addModelNote(id, true); });
  }

  // ==================== 右侧抽屉：地球仪内唤起 4 行卡 & 我的笔记汇总 ====================
  window.openModelDrawer = function (id) {
    selectedModelId = id;
    const n = nodeMap[id];
    if (!n) return;
    if (getStatus(id) === "unread") { state.statuses[id] = "read"; saveState(); }
    const d = domainMap[n.domain];
    const badge = document.getElementById("drawerBadge");
    badge.textContent = `${d.name} · ${n.tag}`;
    badge.style.background = d.bg;
    badge.style.color = d.color;
    badge.style.border = `1px solid ${d.border}`;
    document.getElementById("drawerTitle").textContent = n.title;
    renderModelDrawerBody(id);
    document.getElementById("drawer").classList.add("open");
    document.getElementById("drawerBackdrop").classList.add("open");
  };

  function renderModelDrawerBody(id) {
    document.getElementById("drawerBody").innerHTML = buildModelCardHtml(id, false);
    const inp = document.getElementById("modelNoteInput");
    if (inp) inp.addEventListener("keydown", e => { if (e.key === "Enter") addModelNote(id, false); });
  }

  window.openNotesSummaryDrawer = function () {
    selectedModelId = null;
    const badge = document.getElementById("drawerBadge");
    badge.textContent = "个人内化沉淀";
    badge.style.background = "rgba(16,185,129,0.14)";
    badge.style.color = "#6ee7b7";
    badge.style.border = "1px solid rgba(16,185,129,0.4)";
    document.getElementById("drawerTitle").textContent = "📝 我的思考与现实贴标汇总";

    const epochNoteItems = epochs
      .map((ep, i) => ({ ep, i, text: (state.epochNotes[ep.id] || "").trim() }))
      .filter(x => x.text);

    const modelNoteItems = nodes
      .map(n => ({ n, list: getNotes(n.id) }))
      .filter(x => x.list.length > 0);

    document.getElementById("drawerBody").innerHTML = `
      <div class="card-block">
        <div class="block-label">🌍 历史时刻思考 (${epochNoteItems.length})</div>
        ${epochNoteItems.length ? epochNoteItems.map(x => `
          <div class="note-item" style="cursor:pointer;" onclick="closeDrawer();jumpToGlobe(${x.i})">
            <div><strong style="color:#fbbf24;">${x.ep.shortYear}</strong> · ${esc(x.text)}</div>
          </div>
        `).join("") : `<div style="font-size:12px;color:var(--text-dim);">还没有历史思考笔记。</div>`}
      </div>
      <div class="card-block">
        <div class="block-label">🕸️ 底层规律现实贴标 (${modelNoteItems.reduce((a, b) => a + b.list.length, 0)})</div>
        ${modelNoteItems.length ? modelNoteItems.map(x => `
          <div style="margin-bottom:10px;">
            <div style="font-size:12px;font-weight:700;margin-bottom:4px;cursor:pointer;color:var(--accent);" onclick="openModelDrawer('${x.n.id}')">${x.n.title} (${x.list.length}/3)</div>
            ${x.list.map(item => `<div class="note-item"><div>${esc(item.text)}</div><span style="font-size:10px;color:var(--text-dim);">${item.date}</span></div>`).join("")}
          </div>
        `).join("") : `<div style="font-size:12px;color:var(--text-dim);">还没有现实贴标记录，去规律图谱里记录你在工作/生活中撞到的规律吧。</div>`}
      </div>
    `;
    document.getElementById("drawer").classList.add("open");
    document.getElementById("drawerBackdrop").classList.add("open");
  };

  window.closeDrawer = function () {
    selectedModelId = null;
    hoveredModelId = null;
    document.getElementById("drawer").classList.remove("open");
    document.getElementById("drawerBackdrop").classList.remove("open");
    if (currentView === "models") renderModels();
  };

  window.setModelStatus = function (id, st) {
    state.statuses[id] = st;
    saveState();
    if (document.getElementById("drawer").classList.contains("open")) renderModelDrawerBody(id);
    if (currentView === "models") { renderGraphInspector(id); updateModelGhosting(); }
  };
  window.addModelNote = function (id, inGraphView = false) {
    const inp = document.getElementById(inGraphView ? "giNoteInput" : "modelNoteInput");
    const text = inp ? inp.value.trim() : ""; if (!text) return;
    if (!state.notes[id]) state.notes[id] = [];
    const now = new Date();
    const date = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    state.notes[id].unshift({ text, date });
    if (state.notes[id].length >= 3) { state.statuses[id] = "mastered"; showToast("满 3 条贴标，已点亮内化！"); }
    saveState();
    if (inGraphView) { renderGraphInspector(id); updateModelGhosting(); }
    else renderModelDrawerBody(id);
  };
  window.delModelNote = function (id, idx) {
    if (!state.notes[id]) return;
    state.notes[id].splice(idx, 1); saveState();
    if (document.getElementById("drawer").classList.contains("open")) renderModelDrawerBody(id);
    if (currentView === "models") { renderGraphInspector(id); updateModelGhosting(); }
  };

  // ==================== ⌘K 全局命令搜索 ====================
  function openCmd() {
    document.getElementById("cmdModal").classList.add("open");
    const inp = document.getElementById("cmdInput");
    inp.value = ""; cmdIdx = 0; renderCmd("");
    setTimeout(() => inp.focus(), 25);
  }
  function closeCmd() { document.getElementById("cmdModal").classList.remove("open"); }

  function renderCmd(query) {
    const q = (query || "").trim().toLowerCase();
    const res = [];
    epochs.forEach((ep, i) => {
      const text = `${ep.year} ${ep.shortYear} ${ep.headline} ${ep.verdict} ${ep.regions.map(r => r.name + " " + r.summary).join(" ")}`.toLowerCase();
      if (!q || text.includes(q)) {
        res.push({ type: "历史时刻", color: "#fbbf24", title: `${ep.year} · ${ep.headline}`, sub: ep.verdict, action: () => { closeCmd(); jumpToGlobe(i); } });
      }
    });
    nodes.forEach(n => {
      if (!q || `${n.title} ${n.tag} ${n.rule} ${n.trigger}`.toLowerCase().includes(q)) {
        res.push({ type: domainMap[n.domain].name, color: domainMap[n.domain].color, title: n.title, sub: n.rule, action: () => { closeCmd(); openModelDrawer(n.id); } });
      }
    });
    cmdCache = res.slice(0, 16);
    if (cmdIdx >= cmdCache.length) cmdIdx = 0;
    const box = document.getElementById("cmdResults");
    box.innerHTML = cmdCache.length ? cmdCache.map((it, i) => `
      <button type="button" class="cmd-item ${i === cmdIdx ? "selected" : ""}" data-ci="${i}">
        <div><div class="cmd-item-title"><i class="dot" style="background:${it.color}"></i>${esc(it.title)}</div><div class="cmd-item-sub">${esc(it.sub)}</div></div>
        <span class="cmd-item-type">${it.type}</span>
      </button>
    `).join("") : `<div style="padding:24px;text-align:center;color:var(--text-dim);font-size:12.5px;">未找到相关结果</div>`;
    box.querySelectorAll(".cmd-item").forEach(b => b.addEventListener("click", () => cmdCache[Number(b.dataset.ci)]?.action()));
  }

  // ==================== 导航与事件绑定 ====================
  window.switchView = function (v) {
    currentView = v;
    document.querySelectorAll(".nav-tab").forEach(t => t.classList.toggle("active", t.dataset.view === v));
    document.getElementById("globeView").classList.toggle("hidden", v !== "globe");
    document.getElementById("compareView").classList.toggle("hidden", v !== "compare");
    document.getElementById("modelsView").classList.toggle("hidden", v !== "models");
    if (v === "globe") renderGlobeView();
    if (v === "compare") renderCompareTable();
    if (v === "models") renderModels();
  };

  document.querySelectorAll(".nav-tab").forEach(t => t.addEventListener("click", () => switchView(t.dataset.view)));
  document.getElementById("epochSlider").addEventListener("input", e => selectEpoch(Number(e.target.value)));
  document.getElementById("compareSearch").addEventListener("input", e => { compareQuery = e.target.value; renderCompareTable(); });
  document.getElementById("modelSearch").addEventListener("input", e => { modelQuery = e.target.value; updateModelGhosting(); });
  document.querySelectorAll(".filter-chip").forEach(c => c.addEventListener("click", () => {
    document.querySelectorAll(".filter-chip").forEach(x => x.classList.remove("active"));
    c.classList.add("active");
    modelStatusFilter = c.dataset.status;
    updateModelGhosting();
  }));

  document.getElementById("closeDrawer").addEventListener("click", closeDrawer);
  document.getElementById("drawerBackdrop").addEventListener("click", closeDrawer);
  document.getElementById("notesDrawerBtn").addEventListener("click", openNotesSummaryDrawer);

  document.getElementById("cmdTriggerBtn").addEventListener("click", openCmd);
  document.getElementById("cmdModal").addEventListener("click", e => { if (e.target.id === "cmdModal") closeCmd(); });
  document.getElementById("cmdInput").addEventListener("input", e => { cmdIdx = 0; renderCmd(e.target.value); });
  document.getElementById("cmdInput").addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); if (cmdCache.length) { cmdIdx = (cmdIdx + 1) % cmdCache.length; renderCmd(e.target.value); } }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (cmdCache.length) { cmdIdx = (cmdIdx - 1 + cmdCache.length) % cmdCache.length; renderCmd(e.target.value); } }
    else if (e.key === "Enter") { e.preventDefault(); cmdCache[cmdIdx]?.action(); }
  });

  document.addEventListener("keydown", e => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); document.getElementById("cmdModal").classList.contains("open") ? closeCmd() : openCmd(); return; }
    if (e.key === "Escape") { closeDrawer(); closeCmd(); return; }
    const tag = (document.activeElement && document.activeElement.tagName) || "";
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (currentView === "globe" && !selectedModelId) {
      if (e.key === "ArrowLeft" && currentEpochIdx > 0) selectEpoch(currentEpochIdx - 1);
      if (e.key === "ArrowRight" && currentEpochIdx < epochs.length - 1) selectEpoch(currentEpochIdx + 1);
      if (e.key === " ") { e.preventDefault(); toggleAutoPlay(); }
      if (e.key.toLowerCase() === "m") toggleInspector(!inspectorCollapsed);
    }
  });

  document.getElementById("exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `real-world-os-notes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    showToast("已导出笔记备份");
  });
  document.getElementById("importBtn").addEventListener("click", () => document.getElementById("importFile").click());
  document.getElementById("importFile").addEventListener("change", e => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const p = JSON.parse(ev.target.result);
        state = { statuses: p.statuses || {}, notes: p.notes || {}, epochNotes: p.epochNotes || {} };
        saveState(); renderGlobeView(); renderModels(); showToast("导入成功");
      } catch { showToast("JSON 格式错误"); }
    };
    reader.readAsText(f);
  });

  // 启动
  initGlobe();
  renderGlobeView();
})();
