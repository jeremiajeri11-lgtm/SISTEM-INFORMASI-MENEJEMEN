/*
 * Ruang Stok v2.0 - Aplikasi Frontend Terintegrasi
 * Mendukung mode Server API (Express) dengan fallback otomatis ke LocalStorage browser
 * agar tetap berjalan lancar baik melalui Node server maupun pratinjau statis Antigravity.
 */
(function () {
  "use strict";

  const LOCAL_STORAGE_KEY = "ruang-stok-v2-state";
  const DAY_MS = 24 * 60 * 60 * 1000;
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const dateKey = (date) => {
    const d = new Date(date);
    const local = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    return [
      local.getFullYear(),
      String(local.getMonth() + 1).padStart(2, "0"),
      String(local.getDate()).padStart(2, "0")
    ].join("-");
  };

  const shiftDate = (days) => {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() + days);
    return dateKey(d);
  };

  const todayKey = () => dateKey(new Date());

  const startOfDay = (value) => {
    const d = new Date(`${value}T12:00:00`);
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
  };

  const daysUntil = (value) => Math.round((startOfDay(value) - startOfDay(todayKey())) / DAY_MS);

  const formatDate = (value, options = { day: "numeric", month: "short" }) =>
    new Intl.DateTimeFormat("id-ID", options).format(startOfDay(value));

  const formatFullDate = (value) =>
    new Intl.DateTimeFormat("id-ID", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(startOfDay(value));

  const formatNumber = (value) => new Intl.NumberFormat("id-ID").format(Number(value) || 0);
  const formatRupiah = (value) => `Rp ${formatNumber(Math.round(Number(value) || 0))}`;

  const escapeHtml = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const makeId = (prefix) =>
    `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`.toUpperCase();

  function createSeedState() {
    return {
      products: [
        {
          id: "indomie-goreng",
          sku: "MKN-IND-001",
          name: "Indomie Goreng Spesial",
          unit: "pcs",
          reorder: 24,
          target: 60,
          costPrice: 2900,
          sellPrice: 3500,
          perishable: false,
          symbol: "I",
          tone: "yellow",
          batches: [{ id: "A-031", qty: 12, receivedAt: shiftDate(-18), expiryAt: null, price: 2900 }]
        },
        {
          id: "aqua-600",
          sku: "MNM-AQU-600",
          name: "Aqua Air Mineral 600 ml",
          unit: "botol",
          reorder: 12,
          target: 48,
          costPrice: 2500,
          sellPrice: 4000,
          perishable: false,
          symbol: "A",
          tone: "leaf",
          batches: [{ id: "A-611", qty: 9, receivedAt: shiftDate(-6), expiryAt: null, price: 2500 }]
        },
        {
          id: "susu-uht",
          sku: "MNM-SUS-011",
          name: "Susu UHT Cokelat 250 ml",
          unit: "kotak",
          reorder: 12,
          target: 30,
          costPrice: 5800,
          sellPrice: 7500,
          perishable: true,
          symbol: "S",
          tone: "warm",
          batches: [{ id: "B-2407", qty: 8, receivedAt: shiftDate(-20), expiryAt: shiftDate(4), price: 5800 }]
        },
        {
          id: "roti-cokelat",
          sku: "MKN-ROT-009",
          name: "Roti Sobek Cokelat",
          unit: "bungkus",
          reorder: 10,
          target: 24,
          costPrice: 11500,
          sellPrice: 14000,
          perishable: true,
          symbol: "R",
          tone: "warm",
          batches: [{ id: "R-119", qty: 6, receivedAt: shiftDate(-2), expiryAt: shiftDate(1), price: 11500 }]
        },
        {
          id: "teh-botol",
          sku: "MNM-TEH-002",
          name: "Teh Botol Sosro Kotak",
          unit: "kotak",
          reorder: 18,
          target: 50,
          costPrice: 3200,
          sellPrice: 4500,
          perishable: false,
          symbol: "T",
          tone: "leaf",
          batches: [{ id: "T-523", qty: 28, receivedAt: shiftDate(-8), expiryAt: null, price: 3200 }]
        },
        {
          id: "gula-pasir",
          sku: "BHN-GUL-001",
          name: "Gula Pasir Premium 1 kg",
          unit: "bungkus",
          reorder: 8,
          target: 18,
          costPrice: 15800,
          sellPrice: 18000,
          perishable: false,
          symbol: "G",
          tone: "yellow",
          batches: [{ id: "G-201", qty: 16, receivedAt: shiftDate(-10), expiryAt: null, price: 15800 }]
        },
        {
          id: "telur-ayam",
          sku: "BHN-TLR-001",
          name: "Telur Ayam Negeri",
          unit: "kg",
          reorder: 8,
          target: 20,
          costPrice: 26500,
          sellPrice: 30000,
          perishable: true,
          symbol: "E",
          tone: "warm",
          batches: [{ id: "T-804", qty: 5, receivedAt: shiftDate(-3), expiryAt: shiftDate(6), price: 26500 }]
        },
        {
          id: "kopi-sachet",
          sku: "MNM-KPI-003",
          name: "Kopi Kapal Api Mix",
          unit: "renceng",
          reorder: 6,
          target: 18,
          costPrice: 13500,
          sellPrice: 16000,
          perishable: false,
          symbol: "K",
          tone: "leaf",
          batches: [{ id: "K-104", qty: 14, receivedAt: shiftDate(-5), expiryAt: null, price: 13500 }]
        }
      ],
      receipts: ["POS-DEMO-001", "POS-DEMO-002"],
      events: [
        {
          id: "E-005",
          kind: "sale",
          at: "baru saja",
          timestamp: new Date().toISOString(),
          product: "Indomie Goreng Spesial",
          quantity: 2,
          unit: "pcs",
          totalAmount: 7000,
          receipt: "POS-DEMO-002",
          summary: "Indomie Goreng Spesial (2 pcs)"
        },
        {
          id: "E-004",
          kind: "receive",
          at: "09.12",
          timestamp: new Date(Date.now() - 45 * 60000).toISOString(),
          product: "Teh Botol Sosro Kotak",
          quantity: 24,
          unit: "kotak",
          totalAmount: 76800,
          receipt: "GR-771",
          summary: "Teh Botol Sosro Kotak (+24 kotak)"
        },
        {
          id: "E-003",
          kind: "sale",
          at: "08.47",
          timestamp: new Date(Date.now() - 90 * 60000).toISOString(),
          product: "Aqua Air Mineral 600 ml",
          quantity: 3,
          unit: "botol",
          totalAmount: 12000,
          receipt: "POS-DEMO-001",
          summary: "Aqua Air Mineral 600 ml (3 botol)"
        }
      ],
      lastSync: new Date().toISOString()
    };
  }

  function loadLocalFallbackState() {
    try {
      const saved = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.products) && parsed.products.length) return parsed;
      }
    } catch (_) {
      // Abaikan jika storage diblokir
    }
    const seed = createSeedState();
    saveLocalFallbackState(seed);
    return seed;
  }

  function saveLocalFallbackState(nextState) {
    try {
      window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(nextState));
    } catch (_) {
      // Abaikan jika kuota penuh
    }
  }

  let state = loadLocalFallbackState();
  let apiConnected = false;
  let activeQuickTab = "all";
  let activeHistoryTab = "all";
  let posCart = [];
  let currentModal = null;
  let lastFocused = null;

  const getProduct = (id) => state.products.find((product) => product.id === id);
  const batchIsExpired = (batch) => Boolean(batch.expiryAt) && daysUntil(batch.expiryAt) < 0;
  const availableStock = (product) =>
    product.batches.reduce((total, batch) => total + (batchIsExpired(batch) ? 0 : batch.qty), 0);

  const stockStatus = (product) => {
    const stock = availableStock(product);
    if (product.reorder > 0 && stock <= Math.ceil(product.reorder / 2)) return "critical";
    if (product.reorder > 0 && stock <= product.reorder) return "reorder";
    return "safe";
  };

  const statusLabel = (status) => ({ critical: "Kritis", reorder: "Perlu beli", safe: "Aman" })[status];
  const statusVerb = (status) => ({ critical: "Beli hari ini", reorder: "Masukkan belanja", safe: "Stok aman" })[status];

  const hasExpiringSoon = (product, maxDays = 7) =>
    product.batches.some((batch) => batch.qty > 0 && batch.expiryAt && daysUntil(batch.expiryAt) <= maxDays);

  const getExpiringBatches = (onlyAttention = true) =>
    state.products
      .flatMap((product) =>
        product.batches
          .filter((batch) => batch.qty > 0 && batch.expiryAt)
          .map((batch) => ({ product, batch, days: daysUntil(batch.expiryAt) }))
      )
      .filter((entry) => !onlyAttention || entry.days <= 7)
      .sort((a, b) => a.days - b.days);

  const getPurchaseItems = () =>
    state.products
      .filter((product) => ["critical", "reorder"].includes(stockStatus(product)))
      .sort((a, b) =>
        stockStatus(a) === stockStatus(b)
          ? availableStock(a) - availableStock(b)
          : stockStatus(a) === "critical"
            ? -1
            : 1
      );

  const formatRelative = (iso) => {
    const diff = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
    if (diff < 1) return "baru saja";
    if (diff === 1) return "1 menit lalu";
    if (diff < 60) return `${diff} menit lalu`;
    return `${Math.floor(diff / 60)} jam lalu`;
  };

  function fefoSort(a, b) {
    if (a.expiryAt && b.expiryAt) return daysUntil(a.expiryAt) - daysUntil(b.expiryAt);
    if (a.expiryAt) return -1;
    if (b.expiryAt) return 1;
    return new Date(a.receivedAt) - new Date(b.receivedAt);
  }

  function updateConnectionIndicator(isServer) {
    apiConnected = isServer;
    const badge = $("#connectionBadge");
    const modeLabel = $("#connectionModeLabel");
    const statusText = $("#connectionStatusText");
    if (!badge || !modeLabel || !statusText) return;
    if (isServer) {
      badge.classList.remove("local-mode");
      modeLabel.textContent = "SERVER API AKTIF";
      statusText.textContent = "Database Tersinkron";
    } else {
      badge.classList.add("local-mode");
      modeLabel.textContent = "MODE LOKAL BROWSER";
      statusText.textContent = "Penyimpanan Mandiri";
    }
  }

  async function requestApi(url, options = {}) {
    const response = await fetch(url, {
      ...options,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(payload?.error?.message || "Permintaan tidak dapat diproses server.");
    }
    return payload;
  }

  async function syncInitialData() {
    try {
      const dashboard = await requestApi("/api/dashboard");
      state = dashboard;
      updateConnectionIndicator(true);
      renderAll();
    } catch (_) {
      updateConnectionIndicator(false);
      state = loadLocalFallbackState();
      renderAll();
    }
  }

  // Mesin lokal identik dengan backend untuk mode pratinjau statis Antigravity
  function executeLocalMutation(action, payload) {
    const next = JSON.parse(JSON.stringify(state));

    if (action === "createProduct") {
      const { sku, name, unit, stock, reorder, target, costPrice, sellPrice, perishable } = payload;
      if (next.products.some((item) => item.sku === sku)) {
        throw new Error("SKU sudah terdaftar; gunakan kode yang unik.");
      }
      const id = sku.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const tones = ["leaf", "yellow", "warm"];
      next.products.push({
        id: next.products.some((item) => item.id === id) ? `${id}-${Date.now().toString().slice(-3)}` : id,
        sku,
        name,
        unit,
        reorder,
        target,
        costPrice,
        sellPrice,
        perishable,
        symbol: name.charAt(0).toUpperCase(),
        tone: tones[next.products.length % tones.length],
        batches: stock
          ? [{ id: "STOK-AWAL", qty: stock, receivedAt: todayKey(), expiryAt: null, price: costPrice }]
          : []
      });
    } else if (action === "receiveStock") {
      const product = next.products.find((item) => item.id === payload.productId);
      if (!product) throw new Error("Barang tidak ditemukan.");
      const batch = {
        id: payload.batch || makeId("IN"),
        qty: payload.quantity,
        receivedAt: payload.receivedDate,
        expiryAt: payload.expiryDate || null,
        price: payload.price
      };
      product.batches.push(batch);
      if (payload.price > 0) product.costPrice = payload.price;
      const receipt = makeId("GR");
      next.events.unshift({
        id: makeId("E"),
        kind: "receive",
        at: "baru saja",
        timestamp: new Date().toISOString(),
        product: product.name,
        quantity: payload.quantity,
        unit: product.unit,
        totalAmount: payload.price * payload.quantity,
        receipt,
        summary: `${product.name} (+${payload.quantity} ${product.unit}, batch ${batch.id})`
      });
      next.lastSync = new Date().toISOString();
    } else if (action === "posTransaction") {
      const { receiptId, items } = payload;
      if (next.receipts.includes(receiptId)) {
        throw new Error("Nomor nota ini sudah pernah diproses; stok tidak dikurangi dua kali.");
      }
      for (const line of items) {
        const product = next.products.find((item) => item.id === line.productId);
        if (!product) throw new Error("Barang tidak ditemukan.");
        const stock = availableStock(product);
        if (line.quantity > stock) {
          throw new Error(`Stok ${product.name} tidak mencukupi (tersedia ${stock} ${product.unit}).`);
        }
      }
      let grandTotal = 0;
      let totalQty = 0;
      const summaryParts = [];
      for (const line of items) {
        const product = next.products.find((item) => item.id === line.productId);
        let remaining = line.quantity;
        product.batches
          .filter((batch) => batch.qty > 0 && !batchIsExpired(batch))
          .sort(fefoSort)
          .forEach((batch) => {
            const used = Math.min(batch.qty, remaining);
            batch.qty -= used;
            remaining -= used;
          });
        grandTotal += (product.sellPrice || 0) * line.quantity;
        totalQty += line.quantity;
        summaryParts.push(`${product.name} (${line.quantity} ${product.unit})`);
      }
      next.receipts.push(receiptId);
      next.events.unshift({
        id: makeId("E"),
        kind: "sale",
        at: "baru saja",
        timestamp: new Date().toISOString(),
        product: items.length === 1 ? summaryParts[0].split(" (")[0] : `${items.length} jenis barang`,
        quantity: totalQty,
        unit: items.length === 1 ? next.products.find((p) => p.id === items[0].productId).unit : "item",
        totalAmount: grandTotal,
        receipt: receiptId,
        summary: summaryParts.join(", ")
      });
      next.lastSync = new Date().toISOString();
    } else if (action === "disposeBatch") {
      const product = next.products.find((item) => item.id === payload.productId);
      if (!product) throw new Error("Barang tidak ditemukan.");
      const batch = product.batches.find((item) => item.id === payload.batchId && item.qty > 0);
      if (!batch) throw new Error("Batch tidak ditemukan atau sudah kosong.");
      const disposedQty = batch.qty;
      batch.qty = 0;
      next.events.unshift({
        id: makeId("E"),
        kind: "dispose",
        at: "baru saja",
        timestamp: new Date().toISOString(),
        product: product.name,
        quantity: disposedQty,
        unit: product.unit,
        totalAmount: (batch.price || product.costPrice || 0) * disposedQty,
        receipt: makeId("WO"),
        summary: `Tarik batch ${batch.id} (${disposedQty} ${product.unit})`
      });
      next.lastSync = new Date().toISOString();
    } else if (action === "resetDemo") {
      const fresh = createSeedState();
      saveLocalFallbackState(fresh);
      return fresh;
    }

    next.events = next.events.slice(0, 80);
    saveLocalFallbackState(next);
    return next;
  }

  function productSymbol(product) {
    const tones = { warm: "symbol-warm", yellow: "symbol-yellow", leaf: "" };
    return `<span class="product-symbol ${tones[product.tone] || ""}">${escapeHtml(product.symbol || product.name.charAt(0))}</span>`;
  }

  function renderTopAndKpis() {
    $("#todayLabel").textContent = formatFullDate(todayKey());
    $("#syncTime").textContent = formatRelative(state.lastSync);

    const totalProducts = state.products.length;
    const totalUnits = state.products.reduce((sum, product) => sum + availableStock(product), 0);
    const totalAsset = state.products.reduce(
      (sum, product) => sum + availableStock(product) * (product.costPrice || 0),
      0
    );

    const salesEvents = state.events.filter((event) => event.kind === "sale");
    const totalSalesRevenue = salesEvents.reduce((sum, event) => sum + (event.totalAmount || 0), 0);

    const purchaseItems = getPurchaseItems();
    const estimatedRestock = purchaseItems.reduce(
      (sum, product) => sum + Math.max(0, product.target - availableStock(product)) * (product.costPrice || 0),
      0
    );

    $("#kpiTotalProducts").textContent = `${formatNumber(totalProducts)} SKU`;
    $("#kpiTotalUnits").textContent = `${formatNumber(totalUnits)} unit siap jual`;
    $("#kpiStockValue").textContent = formatRupiah(totalAsset);
    $("#kpiSalesRevenue").textContent = formatRupiah(totalSalesRevenue);
    $("#kpiSalesCount").textContent = `${formatNumber(salesEvents.length)} transaksi tercatat`;
    $("#kpiRestockCount").textContent = `${formatNumber(purchaseItems.length)} barang`;
    $("#kpiRestockCost").textContent = `Estimasi ${formatRupiah(estimatedRestock)}`;
  }

  function renderPriority() {
    const purchaseItems = getPurchaseItems();
    const expiryItems = getExpiringBatches(true);
    const problems = [
      ...purchaseItems.map((product) => ({
        type: stockStatus(product),
        productId: product.id,
        action: "receive",
        text: `${product.name} - ${statusVerb(stockStatus(product))}`,
        meta: `${formatNumber(availableStock(product))}/${formatNumber(product.reorder)} ${product.unit}`
      })),
      ...expiryItems.map((entry) => ({
        type: entry.days < 0 ? "critical" : "warning",
        productId: entry.product.id,
        action: "expiry",
        text: `${entry.product.name} - ${
          entry.days < 0 ? "sudah kedaluwarsa" : entry.days === 0 ? "kedaluwarsa hari ini" : `${entry.days} hari lagi`
        }`,
        meta: `batch ${entry.batch.id}`
      }))
    ];

    $("#priorityCount").textContent = problems.length;
    $("#priorityList").innerHTML = problems.length
      ? problems
          .slice(0, 4)
          .map(
            (item) =>
              `<button type="button" class="priority-item ${item.type}" data-priority-action="${item.action}" data-product-id="${escapeHtml(item.productId)}"><i></i><span>${escapeHtml(item.text)}</span><small>${escapeHtml(item.meta)}</small></button>`
          )
          .join("")
      : `<div class="priority-item safe"><i></i><span>Semua rak dalam kondisi aman dan terkendali.</span><small>stabil</small></div>`;

    const noticeText = [];
    if (purchaseItems.length) noticeText.push(`${purchaseItems.length} barang perlu masuk daftar belanja`);
    if (expiryItems.length) noticeText.push(`${expiryItems.length} batch perlu perhatian tanggal kedaluwarsa`);
    $("#noticeLead").textContent = noticeText.length ? "Perlu perhatian:" : "Kondisi stabil:";
    $("#noticeText").textContent = noticeText.length
      ? `${noticeText.join(" dan ")}.`
      : "Seluruh stok dan masa simpan batch berada dalam batas aman.";
    const noticeLabel = $("#noticeAction span");
    if (noticeLabel) noticeLabel.textContent = purchaseItems.length ? "Tinjau daftar belanja" : "Lihat rak stok";
    $("#noticeAction").dataset.target = purchaseItems.length ? "purchase" : "stock";
  }

  function renderExpiryPanel() {
    const nearest = getExpiringBatches(false)[0];
    if (!nearest) {
      $("#nearestExpiryDays").textContent = "Aman";
      $("#nearestExpiryProduct").textContent = "Tidak ada batch mendekati kedaluwarsa.";
      $("#expiryNote").textContent = "Produk dengan masa simpan akan dipantau otomatis saat barang diterima.";
      return;
    }
    const daysText = nearest.days < 0 ? "Lewat" : nearest.days === 0 ? "Hari ini" : nearest.days;
    $("#nearestExpiryDays").textContent = daysText;
    $("#nearestExpiryProduct").textContent = `${nearest.product.name} (batch ${nearest.batch.id})`;
    $("#expiryNote").textContent =
      nearest.days < 0
        ? `Batch ${nearest.batch.id} sudah melewati tanggal kedaluwarsa. Segera tarik dari rak penjualan.`
        : nearest.days <= 7
          ? `Sisa ${nearest.days === 0 ? "hari ini" : `${nearest.days} hari`}. Kasir otomatis memotong batch ini lebih dulu.`
          : "Batch masih aman dan tetap dipantau menggunakan urutan FEFO.";
  }

  function renderInventory() {
    const query = $("#searchItems").value.trim().toLowerCase();
    const sortBy = $("#sortOrder").value;

    let filtered = state.products.filter((product) => {
      const matchesQuery =
        !query || product.name.toLowerCase().includes(query) || product.sku.toLowerCase().includes(query);
      if (!matchesQuery) return false;
      if (activeQuickTab === "all") return true;
      if (activeQuickTab === "expiring") return hasExpiringSoon(product, 7);
      return stockStatus(product) === activeQuickTab;
    });

    const rank = { critical: 0, reorder: 1, safe: 2 };
    filtered = [...filtered].sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name, "id");
      if (sortBy === "stock-asc") return availableStock(a) - availableStock(b);
      if (sortBy === "stock-desc") return availableStock(b) - availableStock(a);
      return rank[stockStatus(a)] - rank[stockStatus(b)] || availableStock(a) - availableStock(b);
    });

    $("#itemCount").textContent = `${filtered.length} barang`;
    $("#inventoryRows").innerHTML = filtered
      .map((product) => {
        const stock = availableStock(product);
        const status = stockStatus(product);
        const capacity = Math.max(product.target, product.reorder, 1);
        const segments = 10;
        const filled = Math.max(0, Math.min(segments, Math.round((stock / capacity) * segments)));
        const firstBatch = product.batches
          .filter((batch) => batch.qty > 0 && batch.expiryAt)
          .sort((a, b) => daysUntil(a.expiryAt) - daysUntil(b.expiryAt))[0];

        const expiryLabel = firstBatch
          ? (() => {
              const days = daysUntil(firstBatch.expiryAt);
              const urgency = days <= 2 ? "danger" : days <= 7 ? "warning" : "";
              const text =
                days < 0 ? "Sudah kedaluwarsa" : days === 0 ? "Habis hari ini" : `${days} hari lagi`;
              return `<span class="expiry-label ${urgency}"><i></i>${text}</span>`;
            })()
          : '<span class="expiry-label"><i></i>Tidak dibatasi</span>';

        return `<tr>
          <td>
            <div class="product-cell">
              ${productSymbol(product)}
              <div>
                <span class="product-name">${escapeHtml(product.name)}</span>
                <span class="product-sku">${escapeHtml(product.sku)}</span>
              </div>
            </div>
          </td>
          <td>
            <div class="stock-rail">
              <div class="stock-topline">
                <strong>${formatNumber(stock)}</strong>
                <small>${escapeHtml(product.unit)}</small>
              </div>
              <div class="rack-line ${status}">
                ${Array.from({ length: segments }, (_, idx) => `<b class="${idx < filled ? "filled" : ""}"></b>`).join("")}
              </div>
            </div>
          </td>
          <td>
            <div class="reorder-cell">
              <b>Min ${formatNumber(product.reorder)} ${escapeHtml(product.unit)} &bull; ${statusLabel(status)}</b>
              Jual ${formatRupiah(product.sellPrice || 0)}
            </div>
          </td>
          <td>
            <div class="batch-cell">
              ${firstBatch ? `<span class="batch-code">Batch ${escapeHtml(firstBatch.id)}</span>` : '<span class="batch-code">Non-batch</span>'}
              ${expiryLabel}
            </div>
          </td>
          <td>
            <div class="row-actions">
              <button class="mini-action-btn" type="button" data-quick-receive="${escapeHtml(product.id)}" title="Tambah stok barang ini">+ Stok</button>
              <button class="detail-button" type="button" data-detail="${escapeHtml(product.id)}">
                <span>Rincian</span>
                <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 12h14m-6-6 6 6-6 6"/></svg>
              </button>
            </div>
          </td>
        </tr>`;
      })
      .join("");

    $("#emptyStock").hidden = filtered.length > 0;
  }

  function renderHealth() {
    const counts = { safe: 0, reorder: 0, critical: 0 };
    state.products.forEach((product) => {
      counts[stockStatus(product)] += 1;
    });
    const expiring = getExpiringBatches(true).length;
    const score = Math.max(0, Math.min(100, 100 - counts.critical * 16 - counts.reorder * 8 - expiring * 4));
    $("#healthScore").textContent = score;
    $(".health-meter").style.setProperty("--score", score);
    $("#healthText").textContent =
      score >= 82
        ? "Warung siap melayani pelanggan hari ini."
        : score >= 60
          ? "Ada beberapa rak yang perlu segera diisi ulang."
          : "Prioritaskan belanja stok dan rotasi batch.";
    $("#healthLegend").innerHTML = `
      <li><i></i>${counts.safe} rak aman</li>
      <li><i class="warn"></i>${counts.reorder} perlu beli</li>
      <li><i class="danger"></i>${counts.critical} kritis</li>`;
  }

  function renderEvents() {
    $("#activityFeed").innerHTML = state.events
      .slice(0, 4)
      .map((event) => {
        const itemClass = event.kind === "receive" ? "incoming" : event.kind === "dispose" ? "dispose" : "";
        const prefix =
          event.kind === "sale"
            ? "Kasir menjual"
            : event.kind === "dispose"
              ? "Tarik kedaluwarsa"
              : "Barang masuk";
        const detailText = event.summary || `${event.product} (${formatNumber(event.quantity)} ${event.unit})`;
        return `<li class="${itemClass}">
          <time>${escapeHtml(event.at)} &bull; ${escapeHtml(event.receipt)}</time>
          <p>${prefix}: <span>${escapeHtml(detailText)}</span></p>
        </li>`;
      })
      .join("");
  }

  function renderSelects() {
    const selectedReceive = $("#receiveProduct").value;
    const selectedPos = $("#posProduct").value;
    const sorted = [...state.products].sort((a, b) => a.name.localeCompare(b.name, "id"));

    $("#receiveProduct").innerHTML =
      '<option value="">Pilih barang...</option>' +
      sorted
        .map(
          (product) =>
            `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} (${escapeHtml(product.sku)})</option>`
        )
        .join("");

    $("#posProduct").innerHTML =
      '<option value="">Pilih barang untuk dijual...</option>' +
      sorted
        .map(
          (product) =>
            `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} - Stok ${formatNumber(availableStock(product))} ${escapeHtml(product.unit)} (${formatRupiah(product.sellPrice || 0)})</option>`
        )
        .join("");

    if (getProduct(selectedReceive)) $("#receiveProduct").value = selectedReceive;
    if (getProduct(selectedPos)) $("#posProduct").value = selectedPos;
    updateReceiveProductMeta();
    updatePosProductMeta();
  }

  function renderCounts() {
    $("#navPurchaseCount").textContent = getPurchaseItems().length;
    $("#navExpiryCount").textContent = getExpiringBatches(true).length;
  }

  function renderAll() {
    renderTopAndKpis();
    renderPriority();
    renderExpiryPanel();
    renderInventory();
    renderHealth();
    renderEvents();
    renderSelects();
    renderCounts();
  }

  function updateReceiveProductMeta() {
    const product = getProduct($("#receiveProduct").value);
    $("#receiveUnit").textContent = product?.unit || "pcs";
    if (product && !$("#receivePrice").value) {
      $("#receivePrice").value = product.costPrice || 0;
    }
    const field = $("#expiryField");
    const label = $("label[for='receiveExpiry']", field);
    label.innerHTML = product?.perishable
      ? 'Kedaluwarsa <span aria-hidden="true">*</span>'
      : 'Kedaluwarsa <span class="optional-label">opsional</span>';
  }

  function updatePosProductMeta() {
    const product = getProduct($("#posProduct").value);
    $("#posUnit").textContent = product?.unit || "pcs";
    if (!product) {
      $("#posStockHint").textContent = "Pilih barang untuk melihat stok siap jual.";
      return;
    }
    const alreadyInCart = posCart.find((item) => item.productId === product.id)?.quantity || 0;
    const remaining = Math.max(0, availableStock(product) - alreadyInCart);
    $("#posStockHint").textContent = `Sisa stok tersedia: ${formatNumber(remaining)} ${product.unit} | Harga: ${formatRupiah(product.sellPrice || 0)}`;
  }

  function generateNextReceiptCode() {
    const stamp = todayKey().replaceAll("-", "");
    const seq = String(state.receipts.length + 1).padStart(3, "0");
    return `POS-${stamp}-${seq}`;
  }

  function renderPosCart() {
    const listEl = $("#posCartList");
    if (!posCart.length) {
      listEl.innerHTML = '<p class="pos-cart-empty">Belum ada barang di keranjang nota. Pilih barang di atas lalu klik Tambah.</p>';
      $("#posGrandTotal").textContent = "Rp 0";
      $("#posChangeAmount").textContent = "Rp 0";
      return;
    }

    let grandTotal = 0;
    listEl.innerHTML = posCart
      .map((item, idx) => {
        const product = getProduct(item.productId);
        if (!product) return "";
        const subtotal = (product.sellPrice || 0) * item.quantity;
        grandTotal += subtotal;
        return `<div class="pos-cart-item">
          <div>
            <strong>${escapeHtml(product.name)}</strong>
            <small>${formatRupiah(product.sellPrice || 0)} x ${item.quantity} ${escapeHtml(product.unit)}</small>
          </div>
          <div class="cart-stepper">
            <button type="button" data-cart-dec="${idx}" aria-label="Kurangi jumlah">-</button>
            <span>${item.quantity}</span>
            <button type="button" data-cart-inc="${idx}" aria-label="Tambah jumlah">+</button>
          </div>
          <span class="cart-subtotal">${formatRupiah(subtotal)}</span>
          <button type="button" class="cart-remove" data-cart-del="${idx}">Hapus</button>
        </div>`;
      })
      .join("");

    $("#posGrandTotal").textContent = formatRupiah(grandTotal);
    const cashPaid = Number($("#posCashPaid").value) || 0;
    const change = cashPaid > 0 ? cashPaid - grandTotal : 0;
    $("#posChangeAmount").textContent = change >= 0 ? formatRupiah(change) : `Kurang ${formatRupiah(Math.abs(change))}`;
  }

  function addItemToPosCart() {
    const errorEl = $('[data-error-for="posCart"]');
    if (errorEl) errorEl.textContent = "";

    const product = getProduct($("#posProduct").value);
    const qty = Number($("#posQuantity").value);

    if (!product) {
      if (errorEl) errorEl.textContent = "Pilih barang terlebih dahulu sebelum menambah ke keranjang.";
      return;
    }
    if (!Number.isInteger(qty) || qty <= 0) {
      if (errorEl) errorEl.textContent = "Jumlah penjualan harus bilangan bulat lebih dari 0.";
      return;
    }

    const existing = posCart.find((item) => item.productId === product.id);
    const currentInCart = existing ? existing.quantity : 0;
    const stock = availableStock(product);

    if (currentInCart + qty > stock) {
      if (errorEl) {
        errorEl.textContent = `Stok ${product.name} tidak mencukupi. Maksimal tersedia: ${formatNumber(stock)} ${product.unit}.`;
      }
      return;
    }

    if (existing) {
      existing.quantity += qty;
    } else {
      posCart.push({ productId: product.id, quantity: qty });
    }

    $("#posQuantity").value = "1";
    updatePosProductMeta();
    renderPosCart();
  }

  function renderPurchaseList() {
    const items = getPurchaseItems();
    const totalUnits = items.reduce((sum, product) => sum + Math.max(0, product.target - availableStock(product)), 0);
    const totalCost = items.reduce(
      (sum, product) => sum + Math.max(0, product.target - availableStock(product)) * (product.costPrice || 0),
      0
    );

    $("#purchaseSummary").innerHTML = items.length
      ? `<strong>${items.length}</strong><p>barang perlu dibeli (${formatNumber(totalUnits)} unit)<small>Estimasi total modal kulakan: ${formatRupiah(totalCost)}</small></p>`
      : `<strong>0</strong><p>barang perlu dibeli<small>Semua stok telah melewati batas minimum.</small></p>`;

    $("#purchaseList").innerHTML = items.length
      ? items
          .map((product) => {
            const suggested = Math.max(0, product.target - availableStock(product));
            const est = suggested * (product.costPrice || 0);
            return `<label class="purchase-row">
              <input class="purchase-toggle" type="checkbox" checked data-purchase="${escapeHtml(product.id)}" />
              <span>
                <strong>${escapeHtml(product.name)}</strong>
                <small>Sisa ${formatNumber(availableStock(product))} &bull; Target ${formatNumber(product.target)} ${escapeHtml(product.unit)} &bull; Est. ${formatRupiah(est)}</small>
              </span>
              <span class="purchase-quantity">+${formatNumber(suggested)} ${escapeHtml(product.unit)}</span>
            </label>`;
          })
          .join("")
      : '<p style="margin:10px 0;color:#69736d;font-size:12px">Tidak ada rekomendasi belanja saat ini.</p>';
  }

  function renderExpiryList() {
    const items = getExpiringBatches(false);
    $("#expiryList").innerHTML = items.length
      ? items
          .map(({ product, batch, days }) => {
            const isExp = days < 0;
            const action = isExp
              ? "Sudah kedaluwarsa - wajib tarik"
              : days <= 1
                ? "Prioritaskan di depan kasir"
                : days <= 7
                  ? "Utamakan penjualan"
                  : "Pantau rutin (FEFO)";
            const badgeText = isExp ? "EXP" : days === 0 ? "H-0" : `${days}h`;
            return `<div class="expiry-row ${isExp ? "expired-row" : ""}">
              <span class="days">${badgeText}</span>
              <div>
                <strong>${escapeHtml(product.name)}</strong>
                <small>Batch ${escapeHtml(batch.id)} &bull; ${formatNumber(batch.qty)} ${escapeHtml(product.unit)} &bull; Exp ${formatDate(batch.expiryAt)}</small>
              </div>
              <div class="expiry-right">
                <span class="expiry-action">${action}</span>
                <button type="button" class="button button-danger-soft" style="min-height:28px;padding:4px 9px;font-size:10px" data-dispose-product="${escapeHtml(product.id)}" data-dispose-batch="${escapeHtml(batch.id)}">Tarik dari rak</button>
              </div>
            </div>`;
          })
          .join("")
      : '<p style="margin:10px 0;color:#69736d;font-size:12px">Belum ada batch aktif yang memiliki tanggal kedaluwarsa.</p>';
  }

  function renderFullHistory() {
    const filtered = state.events.filter(
      (event) => activeHistoryTab === "all" || event.kind === activeHistoryTab
    );
    const listEl = $("#historyFullList");
    if (!filtered.length) {
      listEl.innerHTML = '<p style="margin:14px 0;color:#69736d;font-size:12px;text-align:center">Belum ada catatan pada kategori aktivitas ini.</p>';
      return;
    }
    listEl.innerHTML = filtered
      .map((event) => {
        const label =
          event.kind === "sale"
            ? "PENJUALAN KASIR"
            : event.kind === "dispose"
              ? "PENARIKAN BATCH"
              : "PENERIMAAN STOK";
        return `<div class="history-card">
          <div>
            <span class="history-badge ${event.kind}">${label}</span>
            <strong>${escapeHtml(event.summary || event.product)}</strong>
            <small>Nota/Ref: ${escapeHtml(event.receipt)} &bull; Waktu: ${escapeHtml(event.at)}</small>
          </div>
          <span class="history-amount">${formatRupiah(event.totalAmount || 0)}</span>
        </div>`;
      })
      .join("");
  }

  function renderDetail(product) {
    const status = stockStatus(product);
    const batches = product.batches
      .filter((batch) => batch.qty > 0)
      .sort((a, b) => {
        if (!a.expiryAt) return 1;
        if (!b.expiryAt) return -1;
        return daysUntil(a.expiryAt) - daysUntil(b.expiryAt);
      });

    $("#detailContent").innerHTML = `
      <p class="detail-kicker">RINCIAN RAK &bull; SATUAN ${escapeHtml(product.unit.toUpperCase())}</p>
      <h2 id="detailTitle" class="detail-title">${escapeHtml(product.name)}</h2>
      <p class="detail-sku">${escapeHtml(product.sku)} &bull; Modal ${formatRupiah(product.costPrice || 0)} &bull; Jual ${formatRupiah(product.sellPrice || 0)}</p>
      <span class="detail-status ${status}">${statusLabel(status)} &bull; ${statusVerb(status)}</span>
      <div class="detail-stat-grid">
        <div class="detail-stat"><small>SIAP JUAL</small><strong>${formatNumber(availableStock(product))}</strong></div>
        <div class="detail-stat"><small>BATAS BELI</small><strong>${formatNumber(product.reorder)}</strong></div>
        <div class="detail-stat"><small>TARGET</small><strong>${formatNumber(product.target)}</strong></div>
      </div>
      <p class="detail-section-title">BATCH TERSIMPAN ${product.perishable ? "(URUTAN FEFO)" : ""}</p>
      ${
        batches.length
          ? batches
              .map((batch) => {
                const days = batch.expiryAt ? daysUntil(batch.expiryAt) : null;
                const label =
                  days === null
                    ? "Tidak dibatasi"
                    : days < 0
                      ? "Kedaluwarsa"
                      : days === 0
                        ? "Hari ini"
                        : `${days} hari lagi`;
                const warning = days !== null && days <= 7 ? "warn" : "";
                return `<div class="detail-batch">
                  <div>
                    <strong>Batch ${escapeHtml(batch.id)}</strong>
                    <small>${formatNumber(batch.qty)} ${escapeHtml(product.unit)} &bull; masuk ${formatDate(batch.receivedAt)}</small>
                  </div>
                  <span class="${warning}">${label}</span>
                </div>`;
              })
              .join("")
          : '<p style="color:#69736d;font-size:11px">Belum ada batch dengan stok tersedia.</p>'
      }
      <div class="form-actions" style="margin-top:14px">
        <button type="button" class="button button-outline" data-quick-receive="${escapeHtml(product.id)}">+ Terima stok baru</button>
      </div>
    `;
  }

  function showToast(title, message, type = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${type === "error" ? "error" : ""}`;
    toast.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 8v4m0 4h.01"/><path d="M10.3 4.7 3.9 16a2 2 0 0 0 1.7 3h12.8a2 2 0 0 0 1.7-3L13.7 4.7a2 2 0 0 0-3.4 0Z"/></svg><div><strong>${escapeHtml(title)}</strong><p>${escapeHtml(message)}</p></div>`;
    $("#toastRegion").append(toast);
    window.setTimeout(() => toast.remove(), 4300);
  }

  function openModal(id, trigger, presetProductId = null) {
    const modal = $(`[data-modal="${id}"]`);
    if (!modal) return;
    lastFocused = trigger || document.activeElement;

    if (id === "purchase") renderPurchaseList();
    if (id === "expiry") renderExpiryList();
    if (id === "history") renderFullHistory();
    if (id === "receive") {
      $("#receiveDate").value = todayKey();
      $("#receiveExpiry").min = todayKey();
      if (presetProductId) {
        $("#receiveProduct").value = presetProductId;
        $("#receivePrice").value = "";
        updateReceiveProductMeta();
      }
    }
    if (id === "pos") {
      if (!$("#receiptId").value) $("#receiptId").value = generateNextReceiptCode();
      renderPosCart();
      updatePosProductMeta();
    }

    modal.hidden = false;
    $("#modalBackdrop").hidden = false;
    currentModal = modal;
    window.setTimeout(() => {
      const focusable = $("input, select, button", modal);
      focusable?.focus();
    }, 0);
  }

  function closeModal() {
    if (!currentModal) return;
    currentModal.hidden = true;
    $("#modalBackdrop").hidden = true;
    currentModal = null;
    lastFocused?.focus?.();
  }

  function clearErrors(form) {
    $$(".field-error", form).forEach((element) => {
      element.textContent = "";
    });
    $$(".invalid", form).forEach((element) => element.classList.remove("invalid"));
  }

  function setError(id, message) {
    const input = $(`#${id}`);
    const field = $(`[data-error-for="${id}"]`);
    input?.classList.add("invalid");
    if (field) field.textContent = message;
  }

  function validInteger(value) {
    return Number.isInteger(Number(value)) && Number(value) >= 0;
  }

  async function submitReceiveStock(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearErrors(form);

    const product = getProduct($("#receiveProduct").value);
    const quantity = Number($("#receiveQuantity").value);
    const priceRaw = $("#receivePrice").value;
    const price = priceRaw === "" ? product?.costPrice || 0 : Number(priceRaw);
    const receivedDate = $("#receiveDate").value;
    const expiryDate = $("#receiveExpiry").value;
    const batchId = $("#receiveBatch").value.trim().toUpperCase();

    let invalid = false;
    if (!product) {
      setError("receiveProduct", "Pilih barang yang akan diterima.");
      invalid = true;
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      setError("receiveQuantity", "Jumlah masuk harus bilangan bulat lebih dari 0.");
      invalid = true;
    }
    if (!Number.isFinite(price) || price < 0) {
      setError("receivePrice", "Harga modal tidak boleh negatif.");
      invalid = true;
    }
    if (!receivedDate || Number.isNaN(startOfDay(receivedDate).getTime())) {
      setError("receiveDate", "Tanggal penerimaan wajib diisi.");
      invalid = true;
    }
    if (product?.perishable && !expiryDate) {
      setError("receiveExpiry", "Produk ini wajib memiliki tanggal kedaluwarsa.");
      invalid = true;
    }
    if (expiryDate && receivedDate && startOfDay(expiryDate) <= startOfDay(receivedDate)) {
      setError("receiveExpiry", "Tanggal kedaluwarsa harus setelah tanggal penerimaan.");
      invalid = true;
    }
    if (batchId && !/^[A-Z0-9-]{1,24}$/.test(batchId)) {
      setError("receiveBatch", "Nomor batch hanya boleh huruf A-Z, angka 0-9, dan tanda hubung (-).");
      invalid = true;
    }
    if (product?.perishable && !batchId) {
      setError("receiveBatch", "Nomor batch wajib diisi untuk produk dengan masa kedaluwarsa.");
      invalid = true;
    }

    if (invalid) {
      showToast("Penerimaan belum dicatat", "Periksa kolom yang ditandai merah.", "error");
      return;
    }

    const reqBody = {
      productId: product.id,
      quantity,
      price: Math.round(price),
      receivedDate,
      expiryDate: expiryDate || null,
      batch: batchId || null
    };

    try {
      if (apiConnected) {
        const payload = await requestApi("/api/stock-receipts", {
          method: "POST",
          body: JSON.stringify(reqBody)
        });
        state = payload.dashboard;
      } else {
        state = executeLocalMutation("receiveStock", reqBody);
      }
      renderAll();
      closeModal();
      form.reset();
      showToast("Stok masuk tercatat", `${formatNumber(quantity)} ${product.unit} ${product.name} berhasil ditambahkan.`);
    } catch (error) {
      showToast("Penerimaan ditolak", error.message, "error");
    }
  }

  async function submitPosTransaction(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearErrors(form);

    // Jika keranjang kosong tetapi user sudah memilih barang di dropdown, otomatis masukkan 1 baris itu
    if (!posCart.length && $("#posProduct").value) {
      addItemToPosCart();
    }

    const receipt = $("#receiptId").value.trim().toUpperCase();
    let invalid = false;

    if (!posCart.length) {
      const cartErr = $('[data-error-for="posCart"]');
      if (cartErr) cartErr.textContent = "Tambahkan minimal satu barang ke keranjang nota.";
      invalid = true;
    }
    if (!receipt || !/^[A-Z0-9-]{3,32}$/.test(receipt)) {
      setError("receiptId", "Nomor nota wajib 3-32 karakter (huruf A-Z, angka 0-9, tanda hubung).");
      invalid = true;
    } else if (state.receipts.includes(receipt)) {
      setError("receiptId", "Nomor nota ini sudah pernah diproses; stok tidak dipotong dua kali.");
      invalid = true;
    }

    const grandTotal = posCart.reduce((sum, item) => {
      const p = getProduct(item.productId);
      return sum + (p ? (p.sellPrice || 0) * item.quantity : 0);
    }, 0);
    const cashPaid = Number($("#posCashPaid").value) || 0;
    if (cashPaid > 0 && cashPaid < grandTotal) {
      showToast("Uang tunai kurang", `Total belanja ${formatRupiah(grandTotal)}, uang dibayar ${formatRupiah(cashPaid)}.`, "error");
      return;
    }

    if (invalid) {
      showToast("Transaksi kasir ditolak", "Validator menjaga stok dan nomor nota tetap konsisten.", "error");
      return;
    }

    const reqBody = { receiptId: receipt, items: posCart };

    try {
      if (apiConnected) {
        const payload = await requestApi("/api/pos-transactions", {
          method: "POST",
          body: JSON.stringify(reqBody)
        });
        state = payload.dashboard;
      } else {
        state = executeLocalMutation("posTransaction", reqBody);
      }

      const change = cashPaid > 0 ? cashPaid - grandTotal : 0;
      posCart = [];
      renderAll();
      closeModal();
      form.reset();
      showToast(
        `Nota ${receipt} berhasil diproses`,
        `Total ${formatRupiah(grandTotal)}${cashPaid > 0 ? ` | Kembalian ${formatRupiah(change)}` : ""}. Stok FEFO telah diperbarui.`
      );
    } catch (error) {
      showToast("Transaksi kasir ditolak", error.message, "error");
    }
  }

  async function submitCreateProduct(event) {
    event.preventDefault();
    const form = event.currentTarget;
    clearErrors(form);

    const sku = $("#newSku").value.trim().toUpperCase();
    const name = $("#newName").value.trim();
    const unit = $("#newUnit").value;
    const costPrice = Number($("#newCostPrice").value || 0);
    const sellPrice = Number($("#newSellPrice").value || 0);
    const stock = Number($("#newStock").value);
    const reorder = Number($("#newReorder").value);
    const target = Number($("#newTarget").value);
    const perishable = $("#newPerishable").checked;

    let invalid = false;
    if (!/^[A-Z0-9-]{3,20}$/.test(sku)) {
      setError("newSku", "SKU wajib 3-20 karakter: huruf A-Z, angka 0-9, atau tanda hubung (-).");
      invalid = true;
    } else if (state.products.some((product) => product.sku === sku)) {
      setError("newSku", "SKU sudah terdaftar; gunakan kode unik.");
      invalid = true;
    }
    if (!name || name.length < 3 || !/^[A-Za-z0-9 .,&()/-]+$/.test(name)) {
      setError("newName", "Nama barang minimal 3 karakter alfabet/angka standar.");
      invalid = true;
    }
    if (!validInteger(costPrice)) {
      setError("newCostPrice", "Harga modal harus bilangan bulat 0 atau lebih.");
      invalid = true;
    }
    if (!validInteger(sellPrice)) {
      setError("newSellPrice", "Harga jual harus bilangan bulat 0 atau lebih.");
      invalid = true;
    }
    if (!validInteger(stock)) {
      setError("newStock", "Stok awal harus bilangan bulat 0 atau lebih.");
      invalid = true;
    }
    if (!validInteger(reorder)) {
      setError("newReorder", "Batas beli harus bilangan bulat 0 atau lebih.");
      invalid = true;
    }
    if (!validInteger(target)) {
      setError("newTarget", "Target stok harus bilangan bulat 0 atau lebih.");
      invalid = true;
    } else if (target < reorder) {
      setError("newTarget", "Target stok harus sama atau lebih besar dari batas beli.");
      invalid = true;
    }
    if (perishable && stock > 0) {
      setError("newStock", "Untuk produk kedaluwarsa, isi stok awal 0 lalu catat lewat Terima Barang agar batch tercatat.");
      invalid = true;
    }

    if (invalid) {
      showToast("Barang belum disimpan", "Periksa aturan pada formulir master barang.", "error");
      return;
    }

    const reqBody = { sku, name, unit, costPrice, sellPrice, stock, reorder, target, perishable };

    try {
      if (apiConnected) {
        const payload = await requestApi("/api/products", {
          method: "POST",
          body: JSON.stringify(reqBody)
        });
        state = payload.dashboard;
      } else {
        state = executeLocalMutation("createProduct", reqBody);
      }
      renderAll();
      closeModal();
      form.reset();
      $("#newStock").value = "0";
      $("#newReorder").value = "5";
      $("#newTarget").value = "20";
      showToast("Master barang tersimpan", `${name} siap menerima stok dan transaksi kasir.`);
    } catch (error) {
      showToast("Barang belum disimpan", error.message, "error");
    }
  }

  async function handleDisposeBatch(productId, batchId) {
    const product = getProduct(productId);
    if (!product) return;
    if (!window.confirm(`Tarik dan musnahkan batch ${batchId} (${product.name}) dari stok siap jual?`)) return;

    try {
      if (apiConnected) {
        const payload = await requestApi("/api/batches/dispose", {
          method: "POST",
          body: JSON.stringify({ productId, batchId })
        });
        state = payload.dashboard;
      } else {
        state = executeLocalMutation("disposeBatch", { productId, batchId });
      }
      renderAll();
      renderExpiryList();
      showToast("Batch ditarik dari rak", `Batch ${batchId} (${product.name}) telah dicatat sebagai penarikan stok.`);
    } catch (error) {
      showToast("Penarikan gagal", error.message, "error");
    }
  }

  async function copyPurchaseList() {
    const checkedIds = new Set(
      $$("[data-purchase]:checked").map((checkbox) => checkbox.dataset.purchase)
    );
    const items = getPurchaseItems().filter((product) => checkedIds.has(product.id));
    const totalEst = items.reduce(
      (sum, product) => sum + Math.max(0, product.target - availableStock(product)) * (product.costPrice || 0),
      0
    );

    const text = items.length
      ? [
          `DAFTAR BELANJA WARUNG (${formatFullDate(todayKey())})`,
          "----------------------------------------",
          ...items.map((product) => {
            const qty = Math.max(0, product.target - availableStock(product));
            return `- ${product.name}: +${qty} ${product.unit} (sisa ${availableStock(product)}, target ${product.target})`;
          }),
          "----------------------------------------",
          `Estimasi Total Modal: ${formatRupiah(totalEst)}`
        ].join("\n")
      : "Tidak ada barang yang dipilih dalam daftar belanja.";

    try {
      await navigator.clipboard.writeText(text);
      showToast("Daftar belanja disalin", "Siap ditempel dan dikirim ke supplier atau agen.");
    } catch (_) {
      showToast("Salin manual", "Browser membatasi akses clipboard otomatis.");
    }
  }

  function setActiveNavigation(target) {
    const active = target || "ringkasan";
    $$(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.nav === active));
    $$(".mobile-nav a, .mobile-nav button").forEach((item) =>
      item.classList.toggle("active", item.dataset.mobileNav === active)
    );
  }

  function wireEvents() {
    $$("[data-open-modal]").forEach((button) =>
      button.addEventListener("click", () => openModal(button.dataset.openModal, button))
    );
    $("#openPurchaseList").addEventListener("click", (event) => openModal("purchase", event.currentTarget));
    $("#openExpiryView").addEventListener("click", (event) => openModal("expiry", event.currentTarget));
    $("#openPosModal").addEventListener("click", (event) => openModal("pos", event.currentTarget));
    $("#openPosTop").addEventListener("click", (event) => openModal("pos", event.currentTarget));
    $("#mobilePosBtn").addEventListener("click", (event) => openModal("pos", event.currentTarget));
    $("#viewPosHistory").addEventListener("click", (event) => openModal("history", event.currentTarget));

    $("#noticeAction").addEventListener("click", (event) => {
      const target = event.currentTarget.dataset.target;
      if (target === "purchase") openModal("purchase", event.currentTarget);
      else $("#stok").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("#healthInfo").addEventListener("click", () =>
      showToast(
        "Rumus Skor Kesehatan Stok",
        "Mulai dari 100 poin: berkurang 16 poin per barang kritis, 8 poin per barang perlu beli, dan 4 poin per batch mendekati kedaluwarsa."
      )
    );

    $("#copyPurchase").addEventListener("click", copyPurchaseList);
    $("#searchItems").addEventListener("input", renderInventory);
    $("#sortOrder").addEventListener("change", renderInventory);

    $("#quickStatusTabs").addEventListener("click", (event) => {
      const tab = event.target.closest("[data-filter-tab]");
      if (!tab) return;
      activeQuickTab = tab.dataset.filterTab;
      $$("[data-filter-tab]").forEach((btn) => btn.classList.toggle("active", btn === tab));
      renderInventory();
    });

    $("#historyFilterTabs").addEventListener("click", (event) => {
      const tab = event.target.closest("[data-history-filter]");
      if (!tab) return;
      activeHistoryTab = tab.dataset.historyFilter;
      $$("[data-history-filter]").forEach((btn) => btn.classList.toggle("active", btn === tab));
      renderFullHistory();
    });

    $("#priorityList").addEventListener("click", (event) => {
      const row = event.target.closest("[data-priority-action]");
      if (!row) return;
      if (row.dataset.priorityAction === "expiry") {
        openModal("expiry", row);
      } else {
        openModal("receive", row, row.dataset.productId);
      }
    });

    $("#receiveProduct").addEventListener("change", () => {
      $("#receivePrice").value = "";
      updateReceiveProductMeta();
    });
    $("#posProduct").addEventListener("change", updatePosProductMeta);

    $("#generateBatchBtn").addEventListener("click", () => {
      const code = `B-${todayKey().slice(5).replace("-", "")}-${String(Math.floor(10 + Math.random() * 89))}`;
      $("#receiveBatch").value = code;
    });

    $("#generateSkuBtn").addEventListener("click", () => {
      const num = String(state.products.length + 1).padStart(3, "0");
      $("#newSku").value = `WRG-BRG-${num}`;
    });

    $("#regenerateReceiptBtn").addEventListener("click", () => {
      $("#receiptId").value = `${generateNextReceiptCode()}-${Math.floor(10 + Math.random() * 89)}`;
    });

    $("#addToPosCart").addEventListener("click", addItemToPosCart);
    $("#clearPosCart").addEventListener("click", () => {
      posCart = [];
      renderPosCart();
      updatePosProductMeta();
    });

    $("#posCartList").addEventListener("click", (event) => {
      const dec = event.target.closest("[data-cart-dec]");
      const inc = event.target.closest("[data-cart-inc]");
      const del = event.target.closest("[data-cart-del]");

      if (dec) {
        const idx = Number(dec.dataset.cartDec);
        if (posCart[idx].quantity > 1) posCart[idx].quantity -= 1;
        else posCart.splice(idx, 1);
        renderPosCart();
        updatePosProductMeta();
      } else if (inc) {
        const idx = Number(inc.dataset.cartInc);
        const item = posCart[idx];
        const product = getProduct(item.productId);
        if (product && item.quantity + 1 <= availableStock(product)) {
          item.quantity += 1;
          renderPosCart();
          updatePosProductMeta();
        } else {
          showToast("Batas stok tercapai", "Jumlah sudah mencapai seluruh stok tersedia.", "error");
        }
      } else if (del) {
        const idx = Number(del.dataset.cartDel);
        posCart.splice(idx, 1);
        renderPosCart();
        updatePosProductMeta();
      }
    });

    $("#posCashPaid").addEventListener("input", renderPosCart);
    $("#quickCashRow").addEventListener("click", (event) => {
      const exact = event.target.closest("[data-cash-exact]");
      const add = event.target.closest("[data-cash-add]");
      const total = posCart.reduce((sum, item) => {
        const p = getProduct(item.productId);
        return sum + (p ? (p.sellPrice || 0) * item.quantity : 0);
      }, 0);
      if (exact) {
        $("#posCashPaid").value = total;
        renderPosCart();
      } else if (add) {
        $("#posCashPaid").value = Number(add.dataset.cashAdd);
        renderPosCart();
      }
    });

    $("#receiveForm").addEventListener("submit", submitReceiveStock);
    $("#posForm").addEventListener("submit", submitPosTransaction);
    $("#newProductForm").addEventListener("submit", submitCreateProduct);

    document.addEventListener("click", (event) => {
      const detailBtn = event.target.closest("[data-detail]");
      if (detailBtn) {
        const product = getProduct(detailBtn.dataset.detail);
        if (product) {
          renderDetail(product);
          openModal("detail", detailBtn);
        }
        return;
      }

      const quickRec = event.target.closest("[data-quick-receive]");
      if (quickRec) {
        if (currentModal) closeModal();
        openModal("receive", quickRec, quickRec.dataset.quickReceive);
        return;
      }

      const disposeBtn = event.target.closest("[data-dispose-batch]");
      if (disposeBtn) {
        handleDisposeBatch(disposeBtn.dataset.disposeProduct, disposeBtn.dataset.disposeBatch);
      }
    });

    $$("[data-close-modal]").forEach((button) => button.addEventListener("click", closeModal));
    $("#modalBackdrop").addEventListener("click", closeModal);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && currentModal) {
        closeModal();
      } else if (
        event.key === "/" &&
        !currentModal &&
        !["INPUT", "SELECT", "TEXTAREA"].includes(document.activeElement?.tagName)
      ) {
        event.preventDefault();
        $("#searchItems")?.focus();
      }
    });

    $$("[data-nav], [data-mobile-nav]").forEach((item) =>
      item.addEventListener("click", () => setActiveNavigation(item.dataset.nav || item.dataset.mobileNav))
    );

    $("#resetDemo").addEventListener("click", async () => {
      if (!window.confirm("Kembalikan seluruh data stok, batch, dan transaksi kasir ke kondisi demo awal?")) return;
      try {
        if (apiConnected) {
          const payload = await requestApi("/api/demo/reset", { method: "POST", body: JSON.stringify({}) });
          state = payload.dashboard;
        } else {
          state = executeLocalMutation("resetDemo");
        }
        posCart = [];
        activeQuickTab = "all";
        $$("[data-filter-tab]").forEach((btn) =>
          btn.classList.toggle("active", btn.dataset.filterTab === "all")
        );
        $("#searchItems").value = "";
        renderAll();
        showToast("Data demo dipulihkan", "Stok, batch, dan riwayat kasir kembali ke kondisi awal.");
      } catch (error) {
        showToast("Reset gagal", error.message, "error");
      }
    });
  }

  renderAll();
  wireEvents();
  syncInitialData();
})();
