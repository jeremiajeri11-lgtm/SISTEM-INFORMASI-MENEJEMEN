(function () {
  'use strict';

  const LOCAL_STORAGE_KEY = 'ruang_stok_toko_firdaus_v3';
  let appState = null;
  let useServerApi = true;

  function todayIsoDate() {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const d = String(now.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function addDaysIso(days) {
    const dt = new Date();
    dt.setDate(dt.getDate() + days);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function daysBetween(dateA, dateB) {
    const a = new Date(dateA + 'T00:00:00');
    const b = new Date(dateB + 'T00:00:00');
    return Math.round((b - a) / (1000 * 60 * 60 * 24));
  }

  function formatDateIndo(isoString) {
    if (!isoString) return '-';
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return isoString;
    return dt.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function formatDateTimeIndo(isoString) {
    if (!isoString) return '-';
    const dt = new Date(isoString);
    if (Number.isNaN(dt.getTime())) return isoString;
    return dt.toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function showToast(message, isError) {
    const box = document.getElementById('toastBox');
    box.textContent = message;
    box.className = 'toast show' + (isError ? ' error' : '');
    clearTimeout(box._timer);
    box._timer = setTimeout(() => {
      box.className = 'toast';
    }, 3800);
  }

  // Fallback local engine if opened without Node server
  function createFallbackSeed() {
    const twoDaysAgo = addDaysIso(-2);
    const yesterday = addDaysIso(-1);
    return {
      products: [
        { id: 'PRD-001', sku: 'TF-SMB-001', name: 'Beras Ramos Setra 5 kg', category: 'Sembako', unit: 'karung', supplier: 'UD Sumber Pangan', minStock: 10, idealStock: 25 },
        { id: 'PRD-002', sku: 'TF-MNM-001', name: 'Susu UHT Full Cream 1 Liter', category: 'Minuman & Susu', unit: 'kotak', supplier: 'PT Dairy Nusantara', minStock: 12, idealStock: 36 },
        { id: 'PRD-003', sku: 'TF-SMB-002', name: 'Minyak Goreng Kemasan 2 Liter', category: 'Sembako', unit: 'pouch', supplier: 'CV Sawit Makmur', minStock: 15, idealStock: 30 },
        { id: 'PRD-004', sku: 'TF-MKR-001', name: 'Roti Tawar Kupas Spesial', category: 'Makanan Segar', unit: 'bungkus', supplier: 'Sari Roti Agen Timur', minStock: 8, idealStock: 20 },
        { id: 'PRD-005', sku: 'TF-SMB-003', name: 'Gula Pasir Kristal 1 kg', category: 'Sembako', unit: 'bungkus', supplier: 'UD Sumber Pangan', minStock: 12, idealStock: 30 }
      ],
      batches: [
        { id: 'BCH-101', productId: 'PRD-001', batchCode: 'B-BRS-01', expiryDate: addDaysIso(160), initialQty: 18, remainingQty: 18, receivedDate: addDaysIso(-5), supplier: 'UD Sumber Pangan', docRef: 'SJ-TF-2601', status: 'ACTIVE' },
        { id: 'BCH-102', productId: 'PRD-002', batchCode: 'B-UHT-A1', expiryDate: addDaysIso(5), initialQty: 15, remainingQty: 9, receivedDate: addDaysIso(-25), supplier: 'PT Dairy Nusantara', docRef: 'SJ-TF-2580', status: 'ACTIVE' },
        { id: 'BCH-103', productId: 'PRD-002', batchCode: 'B-UHT-B2', expiryDate: addDaysIso(65), initialQty: 20, remainingQty: 20, receivedDate: addDaysIso(-3), supplier: 'PT Dairy Nusantara', docRef: 'SJ-TF-2604', status: 'ACTIVE' },
        { id: 'BCH-104', productId: 'PRD-003', batchCode: 'B-MYK-09', expiryDate: addDaysIso(120), initialQty: 12, remainingQty: 8, receivedDate: addDaysIso(-10), supplier: 'CV Sawit Makmur', docRef: 'SJ-TF-2591', status: 'ACTIVE' },
        { id: 'BCH-105', productId: 'PRD-004', batchCode: 'B-RTI-EXP', expiryDate: twoDaysAgo, initialQty: 10, remainingQty: 3, receivedDate: addDaysIso(-8), supplier: 'Sari Roti Agen Timur', docRef: 'SJ-TF-2595', status: 'ACTIVE' },
        { id: 'BCH-106', productId: 'PRD-004', batchCode: 'B-RTI-NEW', expiryDate: addDaysIso(4), initialQty: 12, remainingQty: 12, receivedDate: yesterday, supplier: 'Sari Roti Agen Timur', docRef: 'SJ-TF-2609', status: 'ACTIVE' },
        { id: 'BCH-107', productId: 'PRD-005', batchCode: 'B-GLA-04', expiryDate: addDaysIso(210), initialQty: 10, remainingQty: 7, receivedDate: addDaysIso(-12), supplier: 'UD Sumber Pangan', docRef: 'SJ-TF-2588', status: 'ACTIVE' }
      ],
      outboundRecords: [],
      opnameRecords: [],
      stockCards: []
    };
  }

  function enrichLocalState(raw) {
    const today = todayIsoDate();
    const enrichedBatches = raw.batches.map((b) => {
      const prod = raw.products.find((p) => p.id === b.productId);
      const dLeft = daysBetween(today, b.expiryDate);
      let expiryStatus = 'SAFE';
      if (b.status === 'WRITTEN_OFF' || b.remainingQty <= 0) expiryStatus = 'CLOSED';
      else if (dLeft < 0) expiryStatus = 'EXPIRED';
      else if (dLeft <= 14) expiryStatus = 'CRITICAL';
      return {
        ...b,
        sku: prod ? prod.sku : '-',
        productName: prod ? prod.name : 'Barang',
        unit: prod ? prod.unit : 'unit',
        category: prod ? prod.category : 'Umum',
        daysLeft: dLeft,
        expiryStatus
      };
    });

    const enrichedProducts = raw.products.map((p) => {
      const goodStock = raw.batches
        .filter((b) => b.productId === p.id && b.status === 'ACTIVE' && b.remainingQty > 0 && b.expiryDate >= today)
        .reduce((s, b) => s + b.remainingQty, 0);
      const expiredStock = raw.batches
        .filter((b) => b.productId === p.id && b.status === 'ACTIVE' && b.remainingQty > 0 && b.expiryDate < today)
        .reduce((s, b) => s + b.remainingQty, 0);
      const activeBatches = enrichedBatches
        .filter((b) => b.productId === p.id && b.status === 'ACTIVE' && b.remainingQty > 0)
        .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));
      const needsReorder = goodStock <= p.minStock;
      return {
        ...p,
        goodStock,
        expiredStock,
        activeBatchCount: activeBatches.length,
        nearestExpiry: activeBatches.length ? activeBatches[0].expiryDate : null,
        needsReorder,
        suggestedOrder: needsReorder ? Math.max(p.idealStock - goodStock, p.minStock) : 0
      };
    });

    return {
      ...raw,
      today,
      products: enrichedProducts,
      batches: enrichedBatches,
      summary: {
        totalSkus: enrichedProducts.length,
        totalGoodUnits: enrichedProducts.reduce((s, p) => s + p.goodStock, 0),
        reorderCount: enrichedProducts.filter((p) => p.needsReorder).length,
        expiringSoonCount: enrichedBatches.filter((b) => b.expiryStatus === 'CRITICAL').length,
        expiredCount: enrichedBatches.filter((b) => b.expiryStatus === 'EXPIRED').length
      }
    };
  }

  function loadLocalRaw() {
    const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore parse error
      }
    }
    const seed = createFallbackSeed();
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveLocalRaw(raw) {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(raw));
    return enrichLocalState(raw);
  }

  async function apiRequest(url, options) {
    if (!useServerApi) {
      throw new Error('OFFLINE_MODE');
    }
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options
    });
    const json = await res.json();
    if (!res.ok || !json.ok) {
      throw new Error(json.error || 'Terjadi kesalahan pada server.');
    }
    return json.data;
  }

  function updateSyncIndicator(isApi) {
    const dot = document.getElementById('syncDot');
    const txt = document.getElementById('syncText');
    if (isApi) {
      dot.className = 'status-dot';
      txt.textContent = 'SERVER API AKTIF';
    } else {
      dot.className = 'status-dot local';
      txt.textContent = 'MODE LOKAL BROWSER';
    }
  }

  async function fetchInitialState() {
    try {
      const data = await apiRequest('/api/state', { method: 'GET' });
      useServerApi = true;
      updateSyncIndicator(true);
      appState = data;
    } catch (err) {
      useServerApi = false;
      updateSyncIndicator(false);
      appState = enrichLocalState(loadLocalRaw());
    }
    renderAll();
  }

  function switchTab(tabName) {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabName);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === 'tab-' + tabName);
    });
  }

  function renderAll() {
    if (!appState) return;
    const nowText = new Date().toLocaleDateString('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    document.getElementById('headerDate').textContent = `${nowText} - Fokus Pengendalian Stok Fisik & FEFO`;

    // KPI Cards
    const s = appState.summary;
    document.getElementById('kpiSku').textContent = s.totalSkus;
    document.getElementById('kpiUnits').textContent = s.totalGoodUnits;
    document.getElementById('kpiReorder').textContent = s.reorderCount;
    const totalExpiryIssue = s.expiredCount + s.expiringSoonCount;
    document.getElementById('kpiExpiry').textContent = totalExpiryIssue;
    document.getElementById('kpiExpiryNote').textContent = `${s.expiredCount} kedaluwarsa, ${s.expiringSoonCount} kritis (<= 14 hari)`;

    document.getElementById('badgeReorder').textContent = s.reorderCount;
    document.getElementById('badgeExpiry').textContent = totalExpiryIssue;

    // Alert Banner
    const banner = document.getElementById('topAlertBanner');
    const bannerText = document.getElementById('topAlertText');
    const bannerBtn = document.getElementById('btnBannerAction');
    if (s.expiredCount > 0) {
      banner.style.display = 'flex';
      bannerText.textContent = `Perhatian: Terdapat ${s.expiredCount} batch kedaluwarsa yang wajib ditarik dari rak Toko Firdaus.`;
      bannerBtn.onclick = () => switchTab('kedaluwarsa');
    } else if (s.reorderCount > 0) {
      banner.style.display = 'flex';
      bannerText.textContent = `Perlu tindakan: ${s.reorderCount} barang berada di bawah batas stok minimum.`;
      bannerBtn.onclick = () => switchTab('belanja');
    } else {
      banner.style.display = 'none';
    }

    renderDashboardTab();
    renderStockAndBatchesTab();
    renderOutboundTab();
    renderStockCardTab();
    renderOpnameTab();
    renderReorderTab();
    renderExpiryTab();
    populateModalSelects();
  }

  function renderDashboardTab() {
    const priorityList = document.getElementById('priorityList');
    priorityList.innerHTML = '';

    const items = [];
    appState.batches
      .filter((b) => b.expiryStatus === 'EXPIRED')
      .forEach((b) => {
        items.push({
          label: `[KEDALUWARSA] ${b.productName} - Batch ${b.batchCode}`,
          meta: `${b.remainingQty} ${b.unit} (Wajib Write-Off)`,
          badgeClass: 'badge-danger',
          tab: 'kedaluwarsa'
        });
      });

    appState.products
      .filter((p) => p.needsReorder)
      .forEach((p) => {
        items.push({
          label: `[STOK MENIPIS] ${p.name}`,
          meta: `Sisa ${p.goodStock} / min ${p.minStock} ${p.unit}`,
          badgeClass: 'badge-warn',
          tab: 'belanja'
        });
      });

    if (items.length === 0) {
      priorityList.innerHTML = '<li class="priority-item"><span>Seluruh stok dan masa edar barang dalam kondisi terkendali.</span><span class="badge badge-green">Aman</span></li>';
    } else {
      items.slice(0, 6).forEach((item) => {
        const li = document.createElement('li');
        li.className = 'priority-item';
        li.style.cursor = 'pointer';
        li.innerHTML = `<span>${item.label}</span><span class="badge ${item.badgeClass}">${item.meta}</span>`;
        li.onclick = () => switchTab(item.tab);
        priorityList.appendChild(li);
      });
    }

    // Hero FEFO Card
    const activeValidBatches = appState.batches
      .filter((b) => b.status === 'ACTIVE' && b.remainingQty > 0 && b.daysLeft >= 0)
      .sort((a, b) => a.daysLeft - b.daysLeft);

    if (activeValidBatches.length > 0) {
      const top = activeValidBatches[0];
      document.getElementById('heroFefoDays').textContent = `${top.daysLeft} hari lagi`;
      document.getElementById('heroFefoItem').textContent = `${top.productName} (${top.batchCode})`;
      document.getElementById('heroFefoDesc').textContent = `Sisa ${top.remainingQty} ${top.unit} - Kadaluwarsa ${top.expiryDate}. Diprioritaskan pertama pada modul Barang Keluar FEFO.`;
    } else {
      document.getElementById('heroFefoDays').textContent = '0 batch';
      document.getElementById('heroFefoItem').textContent = 'Tidak ada batch aktif';
    }

    // Recent Movements
    const tbody = document.getElementById('recentMovementsBody');
    tbody.innerHTML = '';
    appState.stockCards.slice(0, 5).forEach((m) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDateTimeIndo(m.date)}</td>
        <td><strong>${m.docRef}</strong></td>
        <td>${m.productName}</td>
        <td>${renderMovementBadge(m.type)}</td>
        <td>${m.batchCode}</td>
        <td>${m.qtyIn > 0 ? '+' + m.qtyIn : '-'}</td>
        <td>${m.qtyOut > 0 ? '-' + m.qtyOut : '-'}</td>
        <td><strong>${m.balanceAfter}</strong></td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderMovementBadge(type) {
    if (type === 'MASUK') return '<span class="badge badge-green">MASUK</span>';
    if (type === 'KELUAR_FEFO') return '<span class="badge badge-warn">KELUAR FEFO</span>';
    if (type === 'WRITE_OFF') return '<span class="badge badge-danger">WRITE-OFF</span>';
    return '<span class="badge badge-neutral">' + type + '</span>';
  }

  function renderStockAndBatchesTab() {
    const catSelect = document.getElementById('filterCategorySelect');
    const prevCat = catSelect.value;
    const categories = Array.from(new Set(appState.products.map((p) => p.category)));
    catSelect.innerHTML = '<option value="ALL">Semua Kategori</option>' +
      categories.map((c) => `<option value="${c}">${c}</option>`).join('');
    if (categories.includes(prevCat)) catSelect.value = prevCat;

    const query = document.getElementById('searchProductInput').value.trim().toLowerCase();
    const catFilter = catSelect.value;
    const statusFilter = document.getElementById('filterStockStatusSelect').value;

    const filtered = appState.products.filter((p) => {
      const matchText =
        p.name.toLowerCase().includes(query) ||
        p.sku.toLowerCase().includes(query) ||
        p.supplier.toLowerCase().includes(query);
      const matchCat = catFilter === 'ALL' || p.category === catFilter;
      const matchStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'LOW' && p.needsReorder) ||
        (statusFilter === 'SAFE' && !p.needsReorder);
      return matchText && matchCat && matchStatus;
    });

    const tbody = document.getElementById('productTableBody');
    tbody.innerHTML = '';
    filtered.forEach((p) => {
      const tr = document.createElement('tr');
      const statusBadge = p.needsReorder
        ? '<span class="badge badge-warn">Perlu Belanja</span>'
        : '<span class="badge badge-green">Stok Aman</span>';
      const expNote = p.expiredStock > 0
        ? `<br><small style="color: var(--accent-terracotta); font-weight: 700;">+${p.expiredStock} ${p.unit} kedaluwarsa</small>`
        : '';
      tr.innerHTML = `
        <td><strong>${p.sku}</strong></td>
        <td><strong>${p.name}</strong>${expNote}</td>
        <td>${p.category}<br><small style="color: var(--text-secondary);">${p.supplier}</small></td>
        <td><strong>${p.goodStock} ${p.unit}</strong></td>
        <td>${p.minStock} / ${p.idealStock} ${p.unit}</td>
        <td>${p.nearestExpiry || '-'}</td>
        <td>${statusBadge}</td>
        <td>
          <button class="btn btn-outline btn-sm" data-card-sku="${p.id}" type="button">Kartu Stok</button>
          <button class="btn btn-dark btn-sm" data-recv-sku="${p.id}" type="button">+ Masuk</button>
        </td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('[data-card-sku]').forEach((btn) => {
      btn.onclick = () => {
        document.getElementById('stockCardProductSelect').value = btn.dataset.cardSku;
        renderStockCardTab();
        switchTab('kartu');
      };
    });

    tbody.querySelectorAll('[data-recv-sku]').forEach((btn) => {
      btn.onclick = () => openReceiveModal(btn.dataset.recvSku);
    });

    // All active batches sorted by expiry date (FEFO order)
    const batchBody = document.getElementById('allBatchesTableBody');
    batchBody.innerHTML = '';
    const activeBatches = appState.batches
      .filter((b) => b.status === 'ACTIVE' && b.remainingQty > 0)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

    activeBatches.forEach((b) => {
      let badge = '<span class="badge badge-green">Aman</span>';
      let timeText = `${b.daysLeft} hari lagi`;
      if (b.daysLeft < 0) {
        badge = '<span class="badge badge-danger">Kedaluwarsa</span>';
        timeText = `Lewat ${Math.abs(b.daysLeft)} hari`;
      } else if (b.daysLeft <= 14) {
        badge = '<span class="badge badge-warn">Prioritas FEFO</span>';
      }
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${b.batchCode}</strong></td>
        <td>${b.productName}</td>
        <td>${b.docRef}</td>
        <td>${b.expiryDate}</td>
        <td>${timeText}</td>
        <td><strong>${b.remainingQty} ${b.unit}</strong></td>
        <td>${badge}</td>
      `;
      batchBody.appendChild(tr);
    });
  }

  function renderOutboundTab() {
    const docInput = document.getElementById('outDocNumber');
    if (!docInput.value) {
      const nextNum = String(appState.outboundRecords.length + 1).padStart(4, '0');
      docInput.value = `BK-TF-${nextNum}`;
    }

    const container = document.getElementById('outboundItemsContainer');
    if (container.children.length === 0) {
      addOutboundRow();
    } else {
      // Refresh options while preserving selections
      Array.from(container.children).forEach((row) => {
        const sel = row.querySelector('select');
        const prev = sel.value;
        sel.innerHTML = buildProductOptionHtml();
        if (prev) sel.value = prev;
      });
      updateFefoPreview();
    }

    // Outbound History
    const histBox = document.getElementById('outboundHistoryList');
    histBox.innerHTML = '';
    if (appState.outboundRecords.length === 0) {
      histBox.innerHTML = '<p style="color: var(--text-secondary); font-size: 0.9rem;">Belum ada dokumen barang keluar.</p>';
      return;
    }

    appState.outboundRecords.forEach((rec) => {
      const div = document.createElement('div');
      div.style.border = '1px solid var(--border-subtle)';
      div.style.borderRadius = '10px';
      div.style.padding = '14px';
      div.style.background = '#faf8f3';

      const itemsHtml = rec.items
        .map((it) => {
          const allocStr = it.allocations
            .map((a) => `Batch <strong>${a.batchCode}</strong> (-${a.deducted} ${it.unit}, exp ${a.expiryDate})`)
            .join('; ');
          return `<li style="margin-top: 4px; font-size: 0.84rem;"><strong>${it.productName}</strong>: ${it.qty} ${it.unit} &rarr; ${allocStr}</li>`;
        })
        .join('');

      div.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <strong>${rec.docNumber} &bull; ${rec.purpose}</strong>
          <span class="badge badge-green">${rec.totalUnits} unit</span>
        </div>
        <div style="font-size: 0.78rem; color: var(--text-secondary); margin-top: 2px;">
          ${formatDateTimeIndo(rec.date)} &bull; PIC: ${rec.pic}
        </div>
        <ul style="padding-left: 18px; margin-top: 6px;">${itemsHtml}</ul>
      `;
      histBox.appendChild(div);
    });
  }

  function buildProductOptionHtml() {
    return appState.products
      .map((p) => `<option value="${p.id}">${p.sku} - ${p.name} (Layak edar: ${p.goodStock} ${p.unit})</option>`)
      .join('');
  }

  function addOutboundRow() {
    const container = document.getElementById('outboundItemsContainer');
    const row = document.createElement('div');
    row.className = 'line-row';
    row.innerHTML = `
      <select class="out-prod-select">${buildProductOptionHtml()}</select>
      <input type="number" class="out-qty-input" min="1" value="2" />
      <button type="button" class="btn btn-outline btn-sm" title="Hapus baris">&times;</button>
    `;
    const sel = row.querySelector('select');
    const inp = row.querySelector('input');
    const delBtn = row.querySelector('button');

    sel.onchange = updateFefoPreview;
    inp.oninput = updateFefoPreview;
    delBtn.onclick = () => {
      if (container.children.length > 1) {
        row.remove();
        updateFefoPreview();
      }
    };

    container.appendChild(row);
    updateFefoPreview();
  }

  function updateFefoPreview() {
    const previewEl = document.getElementById('fefoPreviewContent');
    if (!appState) return;
    const today = appState.today || todayIsoDate();
    const rows = Array.from(document.querySelectorAll('#outboundItemsContainer .line-row'));
    if (rows.length === 0) {
      previewEl.textContent = 'Tambahkan minimal 1 barang.';
      return;
    }

    const lines = [];
    for (const row of rows) {
      const pid = row.querySelector('select').value;
      const qty = Math.floor(Number(row.querySelector('input').value));
      const prod = appState.products.find((p) => p.id === pid);
      if (!prod || !qty || qty <= 0) continue;

      const eligible = appState.batches
        .filter((b) => b.productId === pid && b.status === 'ACTIVE' && b.remainingQty > 0 && b.expiryDate >= today)
        .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

      const totalAvail = eligible.reduce((s, b) => s + b.remainingQty, 0);
      if (qty > totalAvail) {
        lines.push(`<div style="color: var(--accent-terracotta); font-weight: 600;">${prod.name}: Diminta ${qty} ${prod.unit}, tetapi stok layak edar hanya ${totalAvail} ${prod.unit}!</div>`);
        continue;
      }

      let rem = qty;
      const picks = [];
      for (const b of eligible) {
        if (rem <= 0) break;
        const cut = Math.min(b.remainingQty, rem);
        picks.push(`<strong>${b.batchCode}</strong> (${cut} ${prod.unit}, exp ${b.expiryDate})`);
        rem -= cut;
      }
      lines.push(`<div>&bull; <strong>${prod.name}</strong> (${qty} ${prod.unit}): memotong ${picks.join(' lalu ')}</div>`);
    }

    previewEl.innerHTML = lines.length ? lines.join('') : 'Masukkan jumlah unit valid untuk simulasi FEFO.';
  }

  function renderStockCardTab() {
    const prodSelect = document.getElementById('stockCardProductSelect');
    const prevVal = prodSelect.value;
    prodSelect.innerHTML =
      '<option value="ALL">Semua Barang (Jurnal Gabungan)</option>' +
      appState.products.map((p) => `<option value="${p.id}">${p.sku} - ${p.name}</option>`).join('');
    if (prevVal) prodSelect.value = prevVal;

    const selectedPid = prodSelect.value;
    const typeFilter = document.getElementById('stockCardTypeSelect').value;
    const banner = document.getElementById('stockCardProductBanner');

    if (selectedPid !== 'ALL') {
      const prod = appState.products.find((p) => p.id === selectedPid);
      if (prod) {
        banner.style.display = 'flex';
        banner.innerHTML = `
          <div>
            <strong>${prod.sku} &mdash; ${prod.name}</strong><br>
            <small style="color: var(--text-secondary);">Kategori: ${prod.category} | Pemasok: ${prod.supplier} | Batas Min: ${prod.minStock} ${prod.unit}</small>
          </div>
          <div style="text-align: right;">
            <span style="font-size: 0.75rem; color: var(--text-secondary);">Saldo Layak Edar</span><br>
            <strong style="font-size: 1.15rem; color: var(--accent-forest);">${prod.goodStock} ${prod.unit}</strong>
          </div>
        `;
      }
    } else {
      banner.style.display = 'none';
    }

    const filteredCards = appState.stockCards.filter((m) => {
      const matchProd = selectedPid === 'ALL' || m.productId === selectedPid;
      const matchType =
        typeFilter === 'ALL' ||
        (typeFilter === 'OPNAME' && m.type.startsWith('OPNAME')) ||
        m.type === typeFilter;
      return matchProd && matchType;
    });

    const tbody = document.getElementById('stockCardTableBody');
    tbody.innerHTML = '';
    if (filteredCards.length === 0) {
      tbody.innerHTML = '<tr><td colspan="9" style="text-align:center; color: var(--text-secondary);">Tidak ada catatan mutasi untuk filter ini.</td></tr>';
      return;
    }

    filteredCards.forEach((m) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDateTimeIndo(m.date)}</td>
        <td><strong>${m.docRef}</strong></td>
        <td>${m.sku} - ${m.productName}</td>
        <td>${renderMovementBadge(m.type)}</td>
        <td>${m.batchCode}</td>
        <td style="color: var(--accent-green); font-weight: 700;">${m.qtyIn > 0 ? '+' + m.qtyIn : '-'}</td>
        <td style="color: var(--accent-terracotta); font-weight: 700;">${m.qtyOut > 0 ? '-' + m.qtyOut : '-'}</td>
        <td><strong>${m.balanceAfter}</strong></td>
        <td>${m.notes}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function renderOpnameTab() {
    const docInput = document.getElementById('opnameDocNumber');
    if (!docInput.value) {
      const nextNum = String(appState.opnameRecords.length + 1).padStart(4, '0');
      docInput.value = `OPN-TF-${nextNum}`;
    }

    const sel = document.getElementById('opnameProductSelect');
    const prev = sel.value;
    sel.innerHTML = appState.products
      .map((p) => `<option value="${p.id}">${p.sku} - ${p.name} (${p.unit})</option>`)
      .join('');
    if (prev && appState.products.some((p) => p.id === prev)) {
      sel.value = prev;
    }
    syncOpnameSystemQty();

    const tbody = document.getElementById('opnameHistoryBody');
    tbody.innerHTML = '';
    if (appState.opnameRecords.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" style="text-align:center; color: var(--text-secondary);">Belum ada riwayat stock opname.</td></tr>';
      return;
    }
    appState.opnameRecords.forEach((o) => {
      const diffBadge =
        o.variance < 0
          ? `<span class="badge badge-danger">${o.variance}</span>`
          : o.variance > 0
          ? `<span class="badge badge-warn">+${o.variance}</span>`
          : `<span class="badge badge-green">0 (Cocok)</span>`;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${o.docNumber}</strong></td>
        <td>${o.productName}</td>
        <td>${o.systemQty}</td>
        <td>${o.physicalQty}</td>
        <td>${diffBadge}</td>
        <td>${o.reason}</td>
      `;
      tbody.appendChild(tr);
    });
  }

  function syncOpnameSystemQty() {
    if (!appState) return;
    const pid = document.getElementById('opnameProductSelect').value;
    const prod = appState.products.find((p) => p.id === pid);
    const sysInput = document.getElementById('opnameSystemQty');
    const physInput = document.getElementById('opnamePhysicalQty');
    if (!prod) return;
    sysInput.value = prod.goodStock;
    if (physInput.value === '') {
      physInput.value = prod.goodStock;
    }
    updateOpnameDiffPreview();
  }

  function updateOpnameDiffPreview() {
    const sysVal = Number(document.getElementById('opnameSystemQty').value || 0);
    const physVal = Number(document.getElementById('opnamePhysicalQty').value || 0);
    const diff = physVal - sysVal;
    const el = document.getElementById('opnameDiffValue');
    if (diff === 0) {
      el.textContent = '0 unit (Stok Fisik Cocok dengan Sistem)';
      el.style.color = 'var(--accent-green)';
    } else if (diff < 0) {
      el.textContent = `${diff} unit (Selisih Kurang - akan dipotong FEFO)`;
      el.style.color = 'var(--accent-terracotta)';
    } else {
      el.textContent = `+${diff} unit (Selisih Lebih - akan ditambahkan ke stok)`;
      el.style.color = 'var(--accent-warn)';
    }
  }

  function renderReorderTab() {
    const tbody = document.getElementById('reorderTableBody');
    tbody.innerHTML = '';
    const lowItems = appState.products.filter((p) => p.needsReorder);
    if (lowItems.length === 0) {
      tbody.innerHTML = '<tr><td colspan="8" style="text-align:center; color: var(--accent-green); font-weight: 600;">Semua stok barang Toko Firdaus berada di atas batas minimum.</td></tr>';
      return;
    }
    lowItems.forEach((p) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${p.supplier}</strong></td>
        <td>${p.sku}</td>
        <td><strong>${p.name}</strong></td>
        <td><span class="badge badge-danger">${p.goodStock} ${p.unit}</span></td>
        <td>${p.minStock} ${p.unit}</td>
        <td>${p.idealStock} ${p.unit}</td>
        <td><strong>+${p.suggestedOrder} ${p.unit}</strong></td>
        <td><button class="btn btn-dark btn-sm" data-restock-id="${p.id}" type="button">Catat Terima Barang</button></td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('[data-restock-id]').forEach((btn) => {
      btn.onclick = () => openReceiveModal(btn.dataset.restockId);
    });
  }

  function renderExpiryTab() {
    const tbody = document.getElementById('expiryTableBody');
    tbody.innerHTML = '';
    const relevantBatches = appState.batches
      .filter((b) => b.status === 'ACTIVE' && b.remainingQty > 0)
      .sort((a, b) => a.daysLeft - b.daysLeft);

    if (relevantBatches.length === 0) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">Tidak ada batch aktif.</td></tr>';
      return;
    }

    relevantBatches.forEach((b) => {
      let badge = '<span class="badge badge-green">Layak Edar</span>';
      let note = `${b.daysLeft} hari lagi`;
      let actionHtml = '<span style="font-size: 0.8rem; color: var(--text-secondary);">Pantau FEFO</span>';

      if (b.daysLeft < 0) {
        badge = '<span class="badge badge-danger">KEDALUWARSA</span>';
        note = `Melewati batas ${Math.abs(b.daysLeft)} hari`;
        actionHtml = `<button class="btn btn-danger btn-sm" data-writeoff-id="${b.id}" type="button">Tarik &amp; Musnahkan</button>`;
      } else if (b.daysLeft <= 14) {
        badge = '<span class="badge badge-warn">Kritis (&lt;= 14 Hari)</span>';
        actionHtml = `<button class="btn btn-outline btn-sm" data-fefo-jump="1" type="button">Prioritaskan Keluar</button>`;
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${badge}</td>
        <td><strong>${b.batchCode}</strong></td>
        <td>${b.productName}</td>
        <td>${b.expiryDate}</td>
        <td>${note}</td>
        <td><strong>${b.remainingQty} ${b.unit}</strong></td>
        <td>${actionHtml}</td>
      `;
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll('[data-writeoff-id]').forEach((btn) => {
      btn.onclick = () => handleWriteOff(btn.dataset.writeoffId);
    });
    tbody.querySelectorAll('[data-fefo-jump]').forEach((btn) => {
      btn.onclick = () => switchTab('keluar');
    });
  }

  function populateModalSelects() {
    const rbSel = document.getElementById('rbProductId');
    const prev = rbSel.value;
    rbSel.innerHTML = appState.products
      .map((p) => `<option value="${p.id}">${p.sku} - ${p.name} (${p.unit})</option>`)
      .join('');
    if (prev && appState.products.some((p) => p.id === prev)) {
      rbSel.value = prev;
    }
    const selectedProd = appState.products.find((p) => p.id === rbSel.value);
    if (selectedProd) {
      document.getElementById('rbSupplier').value = selectedProd.supplier;
    }
  }

  function openReceiveModal(productId) {
    populateModalSelects();
    if (productId) {
      document.getElementById('rbProductId').value = productId;
      const prod = appState.products.find((p) => p.id === productId);
      if (prod) {
        document.getElementById('rbSupplier').value = prod.supplier;
        document.getElementById('rbQty').value = prod.suggestedOrder > 0 ? prod.suggestedOrder : 12;
      }
    }
    document.getElementById('rbDocRef').value = 'SJ-TF-' + String(Date.now()).slice(-4);
    document.getElementById('rbBatchCode').value = 'B-' + String(Date.now()).slice(-4);
    document.getElementById('rbExpiryDate').value = addDaysIso(120);
    document.getElementById('modalReceiveBatch').classList.add('open');
  }

  async function handleWriteOff(batchId) {
    const batch = appState.batches.find((b) => b.id === batchId);
    if (!batch) return;
    const confirmed = window.confirm(
      `Tarik dan musnahkan batch kedaluwarsa ${batch.batchCode} (${batch.productName}, ${batch.remainingQty} ${batch.unit})? Tindakan ini akan dicatat pada Kartu Stok.`
    );
    if (!confirmed) return;

    try {
      if (useServerApi) {
        appState = await apiRequest(`/api/batches/${batchId}/write-off`, {
          method: 'POST',
          body: JSON.stringify({ reason: 'Penarikan stok kedaluwarsa dari rak Toko Firdaus' })
        });
      } else {
        const raw = loadLocalRaw();
        const target = raw.batches.find((b) => b.id === batchId);
        const qty = target.remainingQty;
        target.remainingQty = 0;
        target.status = 'WRITTEN_OFF';
        raw.stockCards.unshift({
          id: 'MOV-' + Date.now(),
          date: new Date().toISOString(),
          productId: target.productId,
          sku: batch.sku,
          productName: batch.productName,
          type: 'WRITE_OFF',
          docRef: 'WO-' + target.batchCode,
          batchCode: target.batchCode,
          qtyIn: 0,
          qtyOut: qty,
          balanceAfter: 0,
          notes: 'Penarikan stok kedaluwarsa'
        });
        appState = saveLocalRaw(raw);
      }
      renderAll();
      showToast(`Batch ${batch.batchCode} berhasil ditarik dari stok layak edar.`);
    } catch (err) {
      showToast(err.message, true);
    }
  }

  function downloadCsvFallback(type) {
    if (useServerApi) {
      window.location.href = type === 'reorder' ? '/api/export/reorder.csv' : '/api/export/stock.csv';
      return;
    }
    let csv = '';
    if (type === 'reorder') {
      csv = 'Pemasok,SKU,Nama_Barang,Stok_Saat_Ini,Stok_Minimum,Saran_Order,Satuan\n' +
        appState.products
          .filter((p) => p.needsReorder)
          .map((p) => `"${p.supplier}",${p.sku},"${p.name}",${p.goodStock},${p.minStock},${p.suggestedOrder},${p.unit}`)
          .join('\n');
    } else {
      csv = 'SKU,Nama_Barang,Kategori,Pemasok,Stok_Layak_Edar,Stok_Minimum,Satuan\n' +
        appState.products
          .map((p) => `${p.sku},"${p.name}","${p.category}","${p.supplier}",${p.goodStock},${p.minStock},${p.unit}`)
          .join('\n');
    }
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = type === 'reorder' ? 'daftar-belanja-toko-firdaus.csv' : 'laporan-stok-toko-firdaus.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  // Event Wiring
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.nav-btn').forEach((btn) => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });

    document.querySelectorAll('[data-jump]').forEach((btn) => {
      btn.onclick = () => switchTab(btn.dataset.jump);
    });

    document.getElementById('btnQuickOutbound').onclick = () => switchTab('keluar');
    document.getElementById('btnHeroFefo').onclick = () => switchTab('kedaluwarsa');
    document.getElementById('btnOpenReceive').onclick = () => openReceiveModal();
    document.getElementById('btnOpenNewProduct').onclick = () => {
      document.getElementById('npExpiryDate').value = addDaysIso(180);
      document.getElementById('modalNewProduct').classList.add('open');
    };

    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.onclick = () => {
        document.getElementById(btn.dataset.closeModal).classList.remove('open');
      };
    });

    document.getElementById('rbProductId').onchange = (e) => {
      const prod = appState.products.find((p) => p.id === e.target.value);
      if (prod) document.getElementById('rbSupplier').value = prod.supplier;
    };

    // Filters
    document.getElementById('searchProductInput').oninput = renderStockAndBatchesTab;
    document.getElementById('filterCategorySelect').onchange = renderStockAndBatchesTab;
    document.getElementById('filterStockStatusSelect').onchange = renderStockAndBatchesTab;
    document.getElementById('stockCardProductSelect').onchange = renderStockCardTab;
    document.getElementById('stockCardTypeSelect').onchange = renderStockCardTab;

    // Outbound rows
    document.getElementById('btnAddOutboundRow').onclick = addOutboundRow;

    // Outbound Form Submit
    document.getElementById('outboundForm').onsubmit = async (e) => {
      e.preventDefault();
      const rows = Array.from(document.querySelectorAll('#outboundItemsContainer .line-row'));
      const items = rows.map((r) => ({
        productId: r.querySelector('select').value,
        qty: Number(r.querySelector('input').value)
      }));

      const payload = {
        docNumber: document.getElementById('outDocNumber').value,
        purpose: document.getElementById('outPurpose').value,
        pic: document.getElementById('outPic').value,
        notes: document.getElementById('outNotes').value,
        items
      };

      try {
        if (useServerApi) {
          appState = await apiRequest('/api/outbound', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } else {
          throw new Error('Mode lokal aktif: jalankan server Node (npm start) untuk mutasi FEFO penuh.');
        }
        document.getElementById('outDocNumber').value = '';
        document.getElementById('outNotes').value = '';
        document.getElementById('outboundItemsContainer').innerHTML = '';
        renderAll();
        showToast(`Dokumen Barang Keluar ${payload.docNumber} berhasil diproses dengan urutan FEFO.`);
      } catch (err) {
        showToast(err.message, true);
      }
    };

    // Opname Events
    document.getElementById('opnameProductSelect').onchange = () => {
      document.getElementById('opnamePhysicalQty').value = '';
      syncOpnameSystemQty();
    };
    document.getElementById('opnamePhysicalQty').oninput = updateOpnameDiffPreview;

    document.getElementById('opnameForm').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        docNumber: document.getElementById('opnameDocNumber').value,
        productId: document.getElementById('opnameProductSelect').value,
        physicalQty: Number(document.getElementById('opnamePhysicalQty').value),
        reason: document.getElementById('opnameReason').value,
        pic: document.getElementById('opnamePic').value
      };
      try {
        if (useServerApi) {
          appState = await apiRequest('/api/opname', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } else {
          throw new Error('Mode lokal aktif: jalankan server Node (npm start) untuk pencatatan Stock Opname.');
        }
        document.getElementById('opnameDocNumber').value = '';
        document.getElementById('opnameReason').value = '';
        renderAll();
        showToast(`Berita Acara Stock Opname ${payload.docNumber} berhasil disimpan.`);
      } catch (err) {
        showToast(err.message, true);
      }
    };

    // New Product Form
    document.getElementById('newProductForm').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        sku: document.getElementById('npSku').value,
        category: document.getElementById('npCategory').value,
        name: document.getElementById('npName').value,
        unit: document.getElementById('npUnit').value,
        supplier: document.getElementById('npSupplier').value,
        minStock: Number(document.getElementById('npMinStock').value),
        idealStock: Number(document.getElementById('npIdealStock').value),
        initialQty: Number(document.getElementById('npInitQty').value),
        batchCode: document.getElementById('npBatchCode').value,
        expiryDate: document.getElementById('npExpiryDate').value,
        docRef: document.getElementById('npDocRef').value
      };
      try {
        if (useServerApi) {
          appState = await apiRequest('/api/products', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } else {
          const raw = loadLocalRaw();
          raw.products.push({
            id: 'PRD-' + Date.now(),
            sku: payload.sku.toUpperCase(),
            name: payload.name,
            category: payload.category,
            unit: payload.unit,
            supplier: payload.supplier,
            minStock: payload.minStock,
            idealStock: payload.idealStock
          });
          appState = saveLocalRaw(raw);
        }
        document.getElementById('newProductForm').reset();
        document.getElementById('modalNewProduct').classList.remove('open');
        renderAll();
        showToast(`Barang baru ${payload.name} berhasil ditambahkan.`);
      } catch (err) {
        showToast(err.message, true);
      }
    };

    // Receive Batch Form
    document.getElementById('receiveBatchForm').onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        productId: document.getElementById('rbProductId').value,
        docRef: document.getElementById('rbDocRef').value,
        batchCode: document.getElementById('rbBatchCode').value,
        qty: Number(document.getElementById('rbQty').value),
        expiryDate: document.getElementById('rbExpiryDate').value,
        supplier: document.getElementById('rbSupplier').value
      };
      try {
        if (useServerApi) {
          appState = await apiRequest('/api/batches', {
            method: 'POST',
            body: JSON.stringify(payload)
          });
        } else {
          const raw = loadLocalRaw();
          raw.batches.push({
            id: 'BCH-' + Date.now(),
            productId: payload.productId,
            batchCode: payload.batchCode,
            expiryDate: payload.expiryDate,
            initialQty: payload.qty,
            remainingQty: payload.qty,
            receivedDate: todayIsoDate(),
            supplier: payload.supplier,
            docRef: payload.docRef,
            status: 'ACTIVE'
          });
          appState = saveLocalRaw(raw);
        }
        document.getElementById('modalReceiveBatch').classList.remove('open');
        renderAll();
        showToast(`Penerimaan batch ${payload.batchCode} (+${payload.qty} unit) berhasil dicatat.`);
      } catch (err) {
        showToast(err.message, true);
      }
    };

    // CSV Exports
    document.getElementById('btnExportStockCsv1').onclick = () => downloadCsvFallback('stock');
    document.getElementById('btnExportStockCsv2').onclick = () => downloadCsvFallback('stock');
    document.getElementById('btnExportReorderCsv').onclick = () => downloadCsvFallback('reorder');

    // Reset Demo
    document.getElementById('btnResetDemo').onclick = async () => {
      const ok = window.confirm('Kembalikan seluruh data inventaris Toko Firdaus ke kondisi simulasi awal?');
      if (!ok) return;
      try {
        if (useServerApi) {
          appState = await apiRequest('/api/reset', { method: 'POST' });
        } else {
          localStorage.removeItem(LOCAL_STORAGE_KEY);
          appState = enrichLocalState(loadLocalRaw());
        }
        document.getElementById('outDocNumber').value = '';
        document.getElementById('opnameDocNumber').value = '';
        renderAll();
        showToast('Data simulasi Toko Firdaus telah di-reset ke kondisi awal.');
      } catch (err) {
        showToast(err.message, true);
      }
    };

    fetchInitialState();
  });
})();
