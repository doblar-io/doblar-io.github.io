/* ==========================================================================
   DOBLAR.IO // HARDWARE ARCHIVE — CLIENT DATABASE & LIVE GOOGLE SHEETS SYNC (v4)
   - Supports 5 active system builds (01–05) + Spare/Backup
   - Syncs live with container-bound Google Apps Script (@OnlyCurrentDoc)
   ========================================================================== */

(function () {
  const STORAGE_KEY = "doblar_hardware_inventory_v2";
  const STEPS_KEY = "doblar_hardware_steps_v2";
  const SYNC_CFG_KEY = "doblar_sheets_sync_config_v1";

  const SYSTEM_CONFIG = {
    "Mia's PC (Gaming)": {
      slug: "mias-pc.html",
      index: "01",
      shortName: "Mia's PC",
      role: "High-Performance Gaming & OC Rig",
      arch: "Intel LGA 2011-3 / X99 (Broadwell-E)",
      highlights: [
        ["CPU", "Intel Core i7-6800K (6C/12T)"],
        ["Board", "ASUS X99-A II"],
        ["GPU", "NVIDIA GTX 1080 (8GB)"],
        ["RAM", "4x Non-ECC DDR4 (Quad-Ch)"]
      ]
    },
    "Reyna's PC (HeavyM)": {
      slug: "reynas-pc.html",
      index: "02",
      shortName: "Reyna's PC",
      role: "Dual-Projector HeavyM Mapping Rig",
      arch: "Intel LGA 1155 / Q77 Transplant in NZXT H5",
      highlights: [
        ["CPU", "Intel Xeon E3-1230 v2"],
        ["Board", "Dell OptiPlex 7010 (NZXT H5)"],
        ["GPU", "ASUS Dual GTX 1060 (6GB)"],
        ["Projectors", "Sharp VGA + ViewSonic WXGA"]
      ]
    },
    "Basement Server": {
      slug: "basement-server.html",
      index: "03",
      shortName: "Basement Server",
      role: "Open-Air Wall-Mounted Compute & NAS",
      arch: "Intel LGA 2011-3 / Machinist X99 mATX",
      highlights: [
        ["CPU", "Intel Xeon E5-2690 v3 (12C/24T)"],
        ["Board", "Machinist Assist Esports X99"],
        ["Storage", "2x 8TB SATA HDD + M.2"],
        ["Chassis", "Custom Open-Air Wall Board"]
      ]
    },
    "My PC (HeavyM)": {
      slug: "my-pc.html",
      index: "04",
      shortName: "My PC (HeavyM)",
      role: "Primary HeavyM & Dual Epson 430 VJ Rig",
      arch: "AMD Socket AM4 / Gigabyte B550M",
      highlights: [
        ["CPU", "AMD Ryzen 5 5500 (From Teo's Rig)"],
        ["Board", "Gigabyte B550M (64GB RAM)"],
        ["GPU", "RX 6600 8GB (From Teo's Rig)"],
        ["Projectors", "2x Epson PowerLite 430"]
      ]
    },
    "Teo's Gaming PC": {
      slug: "teos-pc.html",
      index: "05",
      shortName: "Teo's PC",
      role: "AM4 Upgrade & RTX 5060 Gaming Rig",
      arch: "AMD Socket AM4 / ROG Strix B550-F WiFi II",
      highlights: [
        ["CPU", "AMD Ryzen 7 5800XT (8C/16T)"],
        ["Board", "ROG Strix B550-F Gaming WiFi II"],
        ["GPU", "MSI NVIDIA RTX 5060"],
        ["RAM", "64GB Crucial Pro DDR4-3200"]
      ]
    }
  };

  function getSyncConfig() {
    try {
      return JSON.parse(localStorage.getItem(SYNC_CFG_KEY) || '{"url":"","token":""}');
    } catch (e) {
      return { url: "", token: "" };
    }
  }

  function saveSyncConfig(cfg) {
    localStorage.setItem(SYNC_CFG_KEY, JSON.stringify(cfg));
  }

  function isLiveSyncConfigured() {
    const cfg = getSyncConfig();
    return Boolean(cfg.url && cfg.url.startsWith("https://") && cfg.token);
  }

  function getInventory() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {
        console.warn("Resetting corrupt inventory storage", e);
      }
    }
    const seed = Array.isArray(window.INITIAL_INVENTORY) ? window.INITIAL_INVENTORY : [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveInventory(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

  function getCompletedSteps() {
    try {
      return JSON.parse(localStorage.getItem(STEPS_KEY) || "{}");
    } catch (e) {
      return {};
    }
  }

  function toggleStep(stepKey, checked) {
    const state = getCompletedSteps();
    state[stepKey] = checked;
    localStorage.setItem(STEPS_KEY, JSON.stringify(state));
  }

  function showToast(msg) {
    let el = document.getElementById("toastBanner");
    if (!el) {
      el = document.createElement("div");
      el.id = "toastBanner";
      el.className = "toast-banner";
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(window._toastTimer);
    window._toastTimer = setTimeout(() => el.classList.remove("show"), 3600);
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function statusBadge(status) {
    const s = (status || "Ready").toLowerCase();
    let cls = "status-ready";
    if (s.includes("verify")) cls = "status-verify";
    else if (s.includes("missing")) cls = "status-missing";
    else if (s.includes("optional") || s.includes("spare")) cls = "status-optional";
    return `<span class="status-pill ${cls}">${escapeHtml(status)}</span>`;
  }

  async function pullFromGoogleSheet(targetSystem, silent) {
    const cfg = getSyncConfig();
    if (!cfg.url || !cfg.token) return false;

    const statusBadgeEl = document.getElementById("syncStatusPill");
    if (statusBadgeEl) statusBadgeEl.textContent = "SYNCING WITH SHEET...";

    try {
      const endpoint = `${cfg.url}?token=${encodeURIComponent(cfg.token)}&_ts=${Date.now()}`;
      const res = await fetch(endpoint, { method: "GET" });
      const data = await res.json();
      if (!data.ok || !Array.isArray(data.items)) {
        throw new Error(data.error || "Invalid response from Google Sheet");
      }
      saveInventory(data.items);
      if (targetSystem) renderPartsTable(targetSystem);
      else renderHomePage();

      if (statusBadgeEl) {
        statusBadgeEl.textContent = `LIVE SHEET CONNECTED (${data.items.length} ITEMS)`;
        statusBadgeEl.className = "status-pill status-ready";
      }
      if (!silent) showToast(`Synced ${data.items.length} items from Google Sheet`);
      return true;
    } catch (err) {
      console.error("Sheet pull error:", err);
      if (statusBadgeEl) {
        statusBadgeEl.textContent = "SYNC ERROR (USING LOCAL CACHE)";
        statusBadgeEl.className = "status-pill status-missing";
      }
      if (!silent) showToast("Sheet sync error: " + err.message);
      return false;
    }
  }

  async function pushItemToGoogleSheet(item) {
    const cfg = getSyncConfig();
    if (!cfg.url || !cfg.token) return { synced: false };

    const res = await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify({
        token: cfg.token,
        action: "append",
        item: item
      })
    });
    const data = await res.json();
    if (!data.ok) {
      throw new Error(data.error || "Failed to write row to Google Sheet");
    }
    return { synced: true, insertedRow: data.insertedRow };
  }

  function renderHomePage() {
    const items = getInventory();
    const cardsContainer = document.getElementById("buildsGrid");
    const kpiContainer = document.getElementById("masterKpis");

    if (kpiContainer) {
      const totalComponents = items.length;
      const totalUnits = items.reduce((acc, i) => acc + (Number(i.qty) || 0), 0);
      const readyCount = items.filter(i => i.status.toLowerCase() === "ready").length;
      const attentionCount = items.filter(i => ["verify", "missing"].includes(i.status.toLowerCase())).length;
      const totalSpend = items.reduce((acc, i) => acc + (Number(i.cost) || 0), 0);

      kpiContainer.innerHTML = `
        <div class="kpi-tile">
          <div class="kpi-label">Active Rigs</div>
          <div class="kpi-value">05</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Line Items</div>
          <div class="kpi-value">${totalComponents}</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Total Hardware Units</div>
          <div class="kpi-value">${totalUnits}</div>
        </div>
        <div class="kpi-tile accent-lime">
          <div class="kpi-label">Verified Ready</div>
          <div class="kpi-value">${readyCount}</div>
        </div>
        <div class="kpi-tile accent-red">
          <div class="kpi-label">Verify / Missing</div>
          <div class="kpi-value">${attentionCount}</div>
        </div>
        <div class="kpi-tile">
          <div class="kpi-label">Out-of-Pocket Spend</div>
          <div class="kpi-value">$${totalSpend.toFixed(0)}</div>
        </div>
      `;
    }

    if (cardsContainer) {
      cardsContainer.innerHTML = Object.entries(SYSTEM_CONFIG).map(([sysName, cfg]) => {
        const sysItems = items.filter(i => i.system === sysName);
        const unitCount = sysItems.reduce((acc, i) => acc + (Number(i.qty) || 0), 0);
        const missing = sysItems.filter(i => i.status.toLowerCase() === "missing").length;
        const verify = sysItems.filter(i => i.status.toLowerCase() === "verify").length;

        let statusHtml = `<span class="status-pill status-ready">READY // ${unitCount} UNITS</span>`;
        if (missing > 0) statusHtml = `<span class="status-pill status-missing">${missing} MISSING // ${unitCount} UNITS</span>`;
        else if (verify > 0) statusHtml = `<span class="status-pill status-verify">${verify} TO VERIFY // ${unitCount} UNITS</span>`;

        const specRows = cfg.highlights.map(([k, v]) => `<li><span>${escapeHtml(k)}</span><span>${escapeHtml(v)}</span></li>`).join("");

        return `
          <a class="build-card" href="${cfg.slug}">
            <div class="build-card-top">
              <div class="build-card-meta">
                <span class="build-num-tag">RIG // ${cfg.index}</span>
                ${statusHtml}
              </div>
              <h2 class="build-card-title">${escapeHtml(sysName)}</h2>
              <div class="build-card-role">${escapeHtml(cfg.role)}</div>
            </div>
            <ul class="build-card-specs">
              ${specRows}
            </ul>
            <div class="build-card-footer">
              <span>Open Assembly Manual & Parts</span>
              <span>&rarr;</span>
            </div>
          </a>
        `;
      }).join("");
    }

    renderPartsTable(null);
  }

  function renderPartsTable(targetSystem) {
    const tbody = document.getElementById("partsTableBody");
    if (!tbody) return;

    const items = getInventory();
    const searchVal = (document.getElementById("partsSearch")?.value || "").toLowerCase();
    const activeFilter = document.querySelector(".filter-btn.active")?.dataset.filter || "ALL";

    const filtered = items.filter(item => {
      if (targetSystem && item.system !== targetSystem) return false;
      if (!targetSystem && activeFilter !== "ALL" && item.system !== activeFilter) return false;
      if (searchVal) {
        const hay = `${item.system} ${item.category} ${item.component} ${item.specs} ${item.source} ${item.status}`.toLowerCase();
        if (!hay.includes(searchVal)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="${targetSystem ? 8 : 9}" class="mono-cell" style="text-align:center;padding:1.5rem;">No matching hardware records found.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(item => `
      <tr>
        ${targetSystem ? "" : `<td class="mono-cell"><strong>${escapeHtml(item.system)}</strong></td>`}
        <td class="mono-cell">${escapeHtml(item.category)}</td>
        <td><strong>${escapeHtml(item.component)}</strong></td>
        <td>${escapeHtml(item.specs)}</td>
        <td class="mono-cell">${item.qty}</td>
        <td>${statusBadge(item.status)}</td>
        <td class="mono-cell">${escapeHtml(item.source)}</td>
        <td class="mono-cell">$${(Number(item.cost) || 0).toFixed(2)}</td>
        <td class="mono-cell">
          <button class="delete-btn" data-id="${escapeHtml(item.id)}" title="Remove from local view">&times;</button>
        </td>
      </tr>
    `).join("");

    if (targetSystem) {
      const sysItems = items.filter(i => i.system === targetSystem);
      const kpiEl = document.getElementById("machineKpis");
      if (kpiEl) {
        const lineItems = sysItems.length;
        const units = sysItems.reduce((a, b) => a + (Number(b.qty) || 0), 0);
        const ready = sysItems.filter(i => i.status.toLowerCase() === "ready").length;
        const attention = sysItems.filter(i => ["verify", "missing"].includes(i.status.toLowerCase())).length;
        const spend = sysItems.reduce((a, b) => a + (Number(b.cost) || 0), 0);
        kpiEl.innerHTML = `
          <div class="kpi-tile">
            <div class="kpi-label">Allocated Line Items</div>
            <div class="kpi-value">${lineItems}</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-label">Physical Units</div>
            <div class="kpi-value">${units}</div>
          </div>
          <div class="kpi-tile accent-lime">
            <div class="kpi-label">Ready Parts</div>
            <div class="kpi-value">${ready}</div>
          </div>
          <div class="kpi-tile ${attention > 0 ? 'accent-red' : ''}">
            <div class="kpi-label">Verify / Missing</div>
            <div class="kpi-value">${attention}</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-label">Rig Spend</div>
            <div class="kpi-value">$${spend.toFixed(0)}</div>
          </div>
        `;
      }
    }
  }

  function initSteps(targetSystem) {
    const checkboxes = document.querySelectorAll(".step-checkbox");
    if (!checkboxes.length) return;
    const saved = getCompletedSteps();

    checkboxes.forEach((cb, idx) => {
      const key = `${targetSystem}::step-${idx + 1}`;
      const card = cb.closest(".step-card");
      if (saved[key]) {
        cb.checked = true;
        if (card) card.classList.add("completed");
      }
      cb.addEventListener("change", () => {
        toggleStep(key, cb.checked);
        if (card) card.classList.toggle("completed", cb.checked);
        showToast(cb.checked ? `Step ${idx + 1} marked complete` : `Step ${idx + 1} reopened`);
      });
    });
  }

  function initGearForm(defaultSystem) {
    const form = document.getElementById("addGearForm");
    if (!form) return;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector("button[type='submit']");
      const origLabel = submitBtn ? submitBtn.textContent : "";

      const fd = new FormData(form);
      const newItem = {
        id: "hw-" + Date.now().toString(36),
        system: (fd.get("system") || defaultSystem || "Mia's PC (Gaming)").trim(),
        category: (fd.get("category") || "Accessory").trim(),
        component: (fd.get("component") || "").trim(),
        specs: (fd.get("specs") || "").trim(),
        qty: Math.max(1, parseInt(fd.get("qty"), 10) || 1),
        status: (fd.get("status") || "Ready").trim(),
        source: (fd.get("source") || "Amazon").trim(),
        condition: (fd.get("condition") || "New").trim(),
        cost: Math.max(0, parseFloat(fd.get("cost")) || 0)
      };

      if (!newItem.component) return;

      const items = getInventory();
      items.push(newItem);
      saveInventory(items);
      form.reset();

      const sysSelect = form.querySelector("select[name='system']");
      if (sysSelect && defaultSystem) sysSelect.value = defaultSystem;

      if (defaultSystem) renderPartsTable(defaultSystem);
      else renderHomePage();

      if (isLiveSyncConfigured()) {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = "Writing to Google Sheet...";
        }
        try {
          const result = await pushItemToGoogleSheet(newItem);
          showToast(`Saved "${newItem.component}" to Google Sheet (Row ${result.insertedRow})!`);
        } catch (err) {
          showToast(`Saved locally, but Sheet write failed: ${err.message}`);
        } finally {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = origLabel;
          }
        }
      } else {
        showToast(`Added "${newItem.component}" locally (configure Sheet Sync below for live Drive updates)`);
      }
    });
  }

  function initSyncSettingsUI(targetSystem) {
    const urlInput = document.getElementById("syncWebAppUrl");
    const tokenInput = document.getElementById("syncApiToken");
    const saveBtn = document.getElementById("saveSyncCfgBtn");
    const pullBtn = document.getElementById("pullSheetNowBtn");
    const pill = document.getElementById("syncStatusPill");

    const cfg = getSyncConfig();
    if (urlInput) urlInput.value = cfg.url || "";
    if (tokenInput) tokenInput.value = cfg.token || "";

    if (pill) {
      if (isLiveSyncConfigured()) {
        pill.textContent = "LIVE SYNC ENABLED";
        pill.className = "status-pill status-ready";
      } else {
        pill.textContent = "LOCAL STORAGE ONLY";
        pill.className = "status-pill status-verify";
      }
    }

    if (saveBtn) {
      saveBtn.addEventListener("click", async () => {
        const nextCfg = {
          url: (urlInput?.value || "").trim(),
          token: (tokenInput?.value || "").trim()
        };
        saveSyncConfig(nextCfg);
        if (nextCfg.url && nextCfg.token) {
          await pullFromGoogleSheet(targetSystem, false);
        } else {
          if (pill) {
            pill.textContent = "LOCAL STORAGE ONLY";
            pill.className = "status-pill status-verify";
          }
          showToast("Cleared Google Sheet sync credentials");
        }
      });
    }

    if (pullBtn) {
      pullBtn.addEventListener("click", async () => {
        if (!isLiveSyncConfigured()) {
          showToast("Enter your Apps Script Web App URL and Secret Token first.");
          return;
        }
        await pullFromGoogleSheet(targetSystem, false);
      });
    }
  }

  function exportToCsv() {
    const items = getInventory();
    const headers = ["System", "Category", "Component / Item", "Specification & Notes", "Qty", "Status", "Acquisition / Source", "Condition", "Out-of-Pocket Cost"];
    const escapeCsv = (val) => {
      const s = String(val ?? "");
      if (s.includes(",") || s.includes('"') || s.includes("\n")) {
        return `"${s.replace(/"/g, '""')}"`;
      }
      return s;
    };
    const lines = [headers.join(",")];
    items.forEach(i => {
      lines.push([
        i.system, i.category, i.component, i.specs,
        i.qty, i.status, i.source, i.condition, i.cost
      ].map(escapeCsv).join(","));
    });

    const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "PC_Builds_Hardware_Allocation_Updated.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Exported updated CSV database");
  }

  function resetDatabase(targetSystem) {
    if (!confirm("Reset local cache back to the bundled spreadsheet snapshot?")) return;
    localStorage.removeItem(STORAGE_KEY);
    getInventory();
    if (targetSystem) renderPartsTable(targetSystem);
    else renderHomePage();
    showToast("Local cache restored to bundled snapshot");
  }

  document.addEventListener("DOMContentLoaded", async () => {
    const targetSystem = document.body.dataset.system || null;

    if (targetSystem) {
      renderPartsTable(targetSystem);
      initSteps(targetSystem);
      initGearForm(targetSystem);
    } else {
      renderHomePage();
      initGearForm(null);
    }

    initSyncSettingsUI(targetSystem);

    if (isLiveSyncConfigured()) {
      await pullFromGoogleSheet(targetSystem, true);
    }

    const searchInput = document.getElementById("partsSearch");
    if (searchInput) {
      searchInput.addEventListener("input", () => renderPartsTable(targetSystem));
    }

    document.querySelectorAll(".filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderPartsTable(targetSystem);
      });
    });

    document.addEventListener("click", (e) => {
      const btn = e.target.closest(".delete-btn");
      if (!btn) return;
      const id = btn.dataset.id;
      const items = getInventory().filter(i => i.id !== id);
      saveInventory(items);
      if (targetSystem) renderPartsTable(targetSystem);
      else renderHomePage();
      showToast("Removed part from local view");
    });

    const exportBtn = document.getElementById("exportCsvBtn");
    if (exportBtn) exportBtn.addEventListener("click", exportToCsv);

    const resetBtn = document.getElementById("resetDbBtn");
    if (resetBtn) resetBtn.addEventListener("click", () => resetDatabase(targetSystem));
  });
})();
