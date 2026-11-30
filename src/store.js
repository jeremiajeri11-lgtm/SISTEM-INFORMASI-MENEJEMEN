const fs = require('fs');
const path = require('path');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'inventory.json');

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

function generateSeedState() {
  const today = todayIsoDate();
  const yesterday = addDaysIso(-1);
  const twoDaysAgo = addDaysIso(-2);

  const products = [
    {
      id: 'PRD-001',
      sku: 'TF-SMB-001',
      name: 'Beras Ramos Setra 5 kg',
      category: 'Sembako',
      unit: 'karung',
      supplier: 'UD Sumber Pangan',
      minStock: 10,
      idealStock: 25
    },
    {
      id: 'PRD-002',
      sku: 'TF-MNM-001',
      name: 'Susu UHT Full Cream 1 Liter',
      category: 'Minuman & Susu',
      unit: 'kotak',
      supplier: 'PT Dairy Nusantara',
      minStock: 12,
      idealStock: 36
    },
    {
      id: 'PRD-003',
      sku: 'TF-SMB-002',
      name: 'Minyak Goreng Kemasan 2 Liter',
      category: 'Sembako',
      unit: 'pouch',
      supplier: 'CV Sawit Makmur',
      minStock: 15,
      idealStock: 30
    },
    {
      id: 'PRD-004',
      sku: 'TF-MKR-001',
      name: 'Roti Tawar Kupas Spesial',
      category: 'Makanan Segar',
      unit: 'bungkus',
      supplier: 'Sari Roti Agen Timur',
      minStock: 8,
      idealStock: 20
    },
    {
      id: 'PRD-005',
      sku: 'TF-SMB-003',
      name: 'Gula Pasir Kristal 1 kg',
      category: 'Sembako',
      unit: 'bungkus',
      supplier: 'UD Sumber Pangan',
      minStock: 12,
      idealStock: 30
    },
    {
      id: 'PRD-006',
      sku: 'TF-MNM-002',
      name: 'Air Mineral Botol 600 ml',
      category: 'Minuman & Susu',
      unit: 'botol',
      supplier: 'PT Tirta Segar',
      minStock: 24,
      idealStock: 72
    },
    {
      id: 'PRD-007',
      sku: 'TF-KRT-001',
      name: 'Sabun Cuci Piring Jeruk 750 ml',
      category: 'Kebutuhan Rumah Tangga',
      unit: 'pouch',
      supplier: 'PT Bersih Jaya',
      minStock: 10,
      idealStock: 24
    }
  ];

  const batches = [
    {
      id: 'BCH-101',
      productId: 'PRD-001',
      batchCode: 'B-BRS-01',
      expiryDate: addDaysIso(160),
      initialQty: 18,
      remainingQty: 18,
      receivedDate: addDaysIso(-5),
      supplier: 'UD Sumber Pangan',
      docRef: 'SJ-TF-2601',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-102',
      productId: 'PRD-002',
      batchCode: 'B-UHT-A1',
      expiryDate: addDaysIso(5),
      initialQty: 15,
      remainingQty: 9,
      receivedDate: addDaysIso(-25),
      supplier: 'PT Dairy Nusantara',
      docRef: 'SJ-TF-2580',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-103',
      productId: 'PRD-002',
      batchCode: 'B-UHT-B2',
      expiryDate: addDaysIso(65),
      initialQty: 20,
      remainingQty: 20,
      receivedDate: addDaysIso(-3),
      supplier: 'PT Dairy Nusantara',
      docRef: 'SJ-TF-2604',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-104',
      productId: 'PRD-003',
      batchCode: 'B-MYK-09',
      expiryDate: addDaysIso(120),
      initialQty: 12,
      remainingQty: 8,
      receivedDate: addDaysIso(-10),
      supplier: 'CV Sawit Makmur',
      docRef: 'SJ-TF-2591',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-105',
      productId: 'PRD-004',
      batchCode: 'B-RTI-EXP',
      expiryDate: twoDaysAgo,
      initialQty: 10,
      remainingQty: 3,
      receivedDate: addDaysIso(-8),
      supplier: 'Sari Roti Agen Timur',
      docRef: 'SJ-TF-2595',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-106',
      productId: 'PRD-004',
      batchCode: 'B-RTI-NEW',
      expiryDate: addDaysIso(4),
      initialQty: 12,
      remainingQty: 12,
      receivedDate: yesterday,
      supplier: 'Sari Roti Agen Timur',
      docRef: 'SJ-TF-2609',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-107',
      productId: 'PRD-005',
      batchCode: 'B-GLA-04',
      expiryDate: addDaysIso(210),
      initialQty: 10,
      remainingQty: 7,
      receivedDate: addDaysIso(-12),
      supplier: 'UD Sumber Pangan',
      docRef: 'SJ-TF-2588',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-108',
      productId: 'PRD-006',
      batchCode: 'B-AIR-12',
      expiryDate: addDaysIso(140),
      initialQty: 48,
      remainingQty: 42,
      receivedDate: addDaysIso(-4),
      supplier: 'PT Tirta Segar',
      docRef: 'SJ-TF-2602',
      status: 'ACTIVE'
    },
    {
      id: 'BCH-109',
      productId: 'PRD-007',
      batchCode: 'B-SBN-07',
      expiryDate: addDaysIso(300),
      initialQty: 18,
      remainingQty: 16,
      receivedDate: addDaysIso(-6),
      supplier: 'PT Bersih Jaya',
      docRef: 'SJ-TF-2600',
      status: 'ACTIVE'
    }
  ];

  const outboundRecords = [
    {
      id: 'OUT-001',
      docNumber: 'BK-TF-0001',
      date: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      purpose: 'Pengisian Rak Display',
      pic: 'Staf Gudang Firdaus',
      notes: 'Pengisian rak utama shift pagi',
      totalUnits: 10,
      items: [
        {
          productId: 'PRD-002',
          sku: 'TF-MNM-001',
          productName: 'Susu UHT Full Cream 1 Liter',
          unit: 'kotak',
          qty: 6,
          allocations: [
            { batchId: 'BCH-102', batchCode: 'B-UHT-A1', expiryDate: addDaysIso(5), deducted: 6 }
          ]
        },
        {
          productId: 'PRD-003',
          sku: 'TF-SMB-002',
          productName: 'Minyak Goreng Kemasan 2 Liter',
          unit: 'pouch',
          qty: 4,
          allocations: [
            { batchId: 'BCH-104', batchCode: 'B-MYK-09', expiryDate: addDaysIso(120), deducted: 4 }
          ]
        }
      ]
    }
  ];

  const opnameRecords = [
    {
      id: 'OPN-001',
      docNumber: 'OPN-TF-0001',
      date: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
      productId: 'PRD-007',
      sku: 'TF-KRT-001',
      productName: 'Sabun Cuci Piring Jeruk 750 ml',
      unit: 'pouch',
      systemQty: 18,
      physicalQty: 16,
      variance: -2,
      reason: 'Kemasan bocor saat pembongkaran kardus',
      pic: 'Kepala Toko Firdaus'
    }
  ];

  const stockCards = [
    {
      id: 'MOV-001',
      date: new Date(Date.now() - 1000 * 60 * 60 * 72).toISOString(),
      productId: 'PRD-001',
      sku: 'TF-SMB-001',
      productName: 'Beras Ramos Setra 5 kg',
      type: 'MASUK',
      docRef: 'SJ-TF-2601',
      batchCode: 'B-BRS-01',
      qtyIn: 18,
      qtyOut: 0,
      balanceAfter: 18,
      notes: 'Penerimaan dari UD Sumber Pangan'
    },
    {
      id: 'MOV-002',
      date: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
      productId: 'PRD-002',
      sku: 'TF-MNM-001',
      productName: 'Susu UHT Full Cream 1 Liter',
      type: 'MASUK',
      docRef: 'SJ-TF-2604',
      batchCode: 'B-UHT-B2',
      qtyIn: 20,
      qtyOut: 0,
      balanceAfter: 35,
      notes: 'Penerimaan stok cadangan dari PT Dairy Nusantara'
    },
    {
      id: 'MOV-003',
      date: new Date(Date.now() - 1000 * 60 * 60 * 40).toISOString(),
      productId: 'PRD-007',
      sku: 'TF-KRT-001',
      productName: 'Sabun Cuci Piring Jeruk 750 ml',
      type: 'OPNAME_MINUS',
      docRef: 'OPN-TF-0001',
      batchCode: 'B-SBN-07',
      qtyIn: 0,
      qtyOut: 2,
      balanceAfter: 16,
      notes: 'Stock Opname: Kemasan bocor saat pembongkaran kardus'
    },
    {
      id: 'MOV-004',
      date: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      productId: 'PRD-002',
      sku: 'TF-MNM-001',
      productName: 'Susu UHT Full Cream 1 Liter',
      type: 'KELUAR_FEFO',
      docRef: 'BK-TF-0001',
      batchCode: 'B-UHT-A1',
      qtyIn: 0,
      qtyOut: 6,
      balanceAfter: 29,
      notes: 'Pengisian Rak Display (FEFO batch terdekat)'
    },
    {
      id: 'MOV-005',
      date: new Date(Date.now() - 1000 * 60 * 60 * 18).toISOString(),
      productId: 'PRD-003',
      sku: 'TF-SMB-002',
      productName: 'Minyak Goreng Kemasan 2 Liter',
      type: 'KELUAR_FEFO',
      docRef: 'BK-TF-0001',
      batchCode: 'B-MYK-09',
      qtyIn: 0,
      qtyOut: 4,
      balanceAfter: 8,
      notes: 'Pengisian Rak Display'
    }
  ];

  return {
    meta: {
      storeName: 'Toko Firdaus',
      systemTitle: 'Sistem Informasi Inventaris Toko Firdaus',
      version: '3.0.0',
      generatedDate: today,
      lastUpdated: new Date().toISOString()
    },
    products,
    batches,
    outboundRecords,
    opnameRecords,
    stockCards
  };
}

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readState() {
  ensureDataDir();
  if (!fs.existsSync(DATA_FILE)) {
    const seed = generateSeedState();
    writeState(seed);
    return seed;
  }
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    const seed = generateSeedState();
    writeState(seed);
    return seed;
  }
}

function writeState(state) {
  ensureDataDir();
  state.meta = state.meta || {};
  state.meta.lastUpdated = new Date().toISOString();
  const tmpFile = DATA_FILE + '.tmp';
  fs.writeFileSync(tmpFile, JSON.stringify(state, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DATA_FILE);
}

function getGoodStockForProduct(state, productId) {
  const today = todayIsoDate();
  return state.batches
    .filter(
      (b) =>
        b.productId === productId &&
        b.status === 'ACTIVE' &&
        b.remainingQty > 0 &&
        b.expiryDate >= today
    )
    .reduce((sum, b) => sum + b.remainingQty, 0);
}

function enrichState(state) {
  const today = todayIsoDate();
  const enrichedBatches = state.batches.map((b) => {
    const prod = state.products.find((p) => p.id === b.productId);
    const dLeft = daysBetween(today, b.expiryDate);
    let expiryStatus = 'SAFE';
    if (b.status === 'WRITTEN_OFF' || b.remainingQty <= 0) {
      expiryStatus = 'CLOSED';
    } else if (dLeft < 0) {
      expiryStatus = 'EXPIRED';
    } else if (dLeft <= 14) {
      expiryStatus = 'CRITICAL';
    }
    return {
      ...b,
      sku: prod ? prod.sku : '-',
      productName: prod ? prod.name : 'Barang Tidak Dikenal',
      unit: prod ? prod.unit : 'unit',
      category: prod ? prod.category : 'Umum',
      daysLeft: dLeft,
      expiryStatus
    };
  });

  const enrichedProducts = state.products.map((p) => {
    const goodStock = getGoodStockForProduct(state, p.id);
    const expiredStock = state.batches
      .filter(
        (b) =>
          b.productId === p.id &&
          b.status === 'ACTIVE' &&
          b.remainingQty > 0 &&
          b.expiryDate < today
      )
      .reduce((sum, b) => sum + b.remainingQty, 0);

    const activeBatches = enrichedBatches
      .filter((b) => b.productId === p.id && b.status === 'ACTIVE' && b.remainingQty > 0)
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

    const nearestExpiry = activeBatches.length > 0 ? activeBatches[0].expiryDate : null;
    const needsReorder = goodStock <= p.minStock;
    const suggestedOrder = needsReorder ? Math.max(p.idealStock - goodStock, p.minStock) : 0;

    return {
      ...p,
      goodStock,
      expiredStock,
      activeBatchCount: activeBatches.length,
      nearestExpiry,
      needsReorder,
      suggestedOrder
    };
  });

  const summary = {
    totalSkus: enrichedProducts.length,
    totalGoodUnits: enrichedProducts.reduce((s, p) => s + p.goodStock, 0),
    reorderCount: enrichedProducts.filter((p) => p.needsReorder).length,
    expiringSoonCount: enrichedBatches.filter((b) => b.expiryStatus === 'CRITICAL').length,
    expiredCount: enrichedBatches.filter((b) => b.expiryStatus === 'EXPIRED').length
  };

  return {
    ...state,
    today,
    summary,
    products: enrichedProducts,
    batches: enrichedBatches
  };
}

function addProduct(payload) {
  const state = readState();
  const sku = String(payload.sku || '').trim().toUpperCase();
  const name = String(payload.name || '').trim();
  const category = String(payload.category || 'Sembako').trim();
  const unit = String(payload.unit || 'pcs').trim();
  const supplier = String(payload.supplier || 'Pemasok Umum').trim();
  const minStock = Number(payload.minStock);
  const idealStock = Number(payload.idealStock);

  if (!sku || !name) {
    throw new Error('Kode SKU dan Nama Barang wajib diisi.');
  }
  if (state.products.some((p) => p.sku.toUpperCase() === sku)) {
    throw new Error(`Kode SKU ${sku} sudah terdaftar di sistem.`);
  }
  if (!Number.isFinite(minStock) || minStock < 0) {
    throw new Error('Batas stok minimum harus berupa angka 0 atau lebih.');
  }
  const finalIdeal = Number.isFinite(idealStock) && idealStock >= minStock ? idealStock : minStock * 2 + 5;

  const newProduct = {
    id: 'PRD-' + String(Date.now()).slice(-6),
    sku,
    name,
    category,
    unit,
    supplier,
    minStock,
    idealStock: finalIdeal
  };

  state.products.push(newProduct);

  if (Number(payload.initialQty) > 0) {
    const qty = Math.floor(Number(payload.initialQty));
    const batchCode = String(payload.batchCode || 'B-INIT-' + String(Date.now()).slice(-4)).trim();
    const expiryDate = String(payload.expiryDate || addDaysIso(180)).trim();
    const docRef = String(payload.docRef || 'SJ-AWAL-' + String(Date.now()).slice(-4)).trim();

    state.batches.push({
      id: 'BCH-' + String(Date.now()).slice(-6),
      productId: newProduct.id,
      batchCode,
      expiryDate,
      initialQty: qty,
      remainingQty: qty,
      receivedDate: todayIsoDate(),
      supplier,
      docRef,
      status: 'ACTIVE'
    });

    state.stockCards.unshift({
      id: 'MOV-' + String(Date.now()).slice(-6),
      date: new Date().toISOString(),
      productId: newProduct.id,
      sku: newProduct.sku,
      productName: newProduct.name,
      type: 'MASUK',
      docRef,
      batchCode,
      qtyIn: qty,
      qtyOut: 0,
      balanceAfter: qty,
      notes: `Stok awal pendaftaran barang dari ${supplier}`
    });
  }

  writeState(state);
  return enrichState(state);
}

function receiveBatch(payload) {
  const state = readState();
  const product = state.products.find((p) => p.id === payload.productId);
  if (!product) {
    throw new Error('Barang tidak ditemukan.');
  }

  const qty = Math.floor(Number(payload.qty));
  if (!Number.isFinite(qty) || qty <= 0) {
    throw new Error('Jumlah unit barang masuk harus lebih dari 0.');
  }

  const batchCode = String(payload.batchCode || '').trim();
  const expiryDate = String(payload.expiryDate || '').trim();
  const docRef = String(payload.docRef || '').trim();
  const supplier = String(payload.supplier || product.supplier).trim();

  if (!batchCode || !expiryDate || !docRef) {
    throw new Error('Kode Batch, Tanggal Kedaluwarsa, dan Nomor Surat Jalan wajib diisi.');
  }

  const newBatch = {
    id: 'BCH-' + String(Date.now()).slice(-6),
    productId: product.id,
    batchCode,
    expiryDate,
    initialQty: qty,
    remainingQty: qty,
    receivedDate: todayIsoDate(),
    supplier,
    docRef,
    status: 'ACTIVE'
  };

  state.batches.push(newBatch);
  const newBalance = getGoodStockForProduct(state, product.id);

  state.stockCards.unshift({
    id: 'MOV-' + String(Date.now()).slice(-6),
    date: new Date().toISOString(),
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    type: 'MASUK',
    docRef,
    batchCode,
    qtyIn: qty,
    qtyOut: 0,
    balanceAfter: newBalance,
    notes: `Barang masuk dari ${supplier}`
  });

  writeState(state);
  return enrichState(state);
}

function recordOutbound(payload) {
  const state = readState();
  const today = todayIsoDate();
  const docNumber = String(payload.docNumber || '').trim().toUpperCase();
  const purpose = String(payload.purpose || 'Pengisian Rak Display').trim();
  const pic = String(payload.pic || 'Staf Gudang Firdaus').trim();
  const notes = String(payload.notes || '').trim();
  const items = Array.isArray(payload.items) ? payload.items : [];

  if (!docNumber) {
    throw new Error('Nomor Dokumen / Bon Keluar wajib diisi.');
  }
  if (state.outboundRecords.some((r) => r.docNumber.toUpperCase() === docNumber)) {
    throw new Error(`Nomor Dokumen ${docNumber} sudah pernah diproses (validasi anti-duplikasi).`);
  }
  if (items.length === 0) {
    throw new Error('Minimal pilih 1 barang untuk pencatatan barang keluar.');
  }

  // Merge duplicate product rows if user added same SKU twice
  const mergedMap = new Map();
  for (const rawItem of items) {
    const pid = rawItem.productId;
    const qty = Math.floor(Number(rawItem.qty));
    if (!pid || !Number.isFinite(qty) || qty <= 0) {
      throw new Error('Setiap baris barang keluar harus memiliki jumlah unit minimal 1.');
    }
    mergedMap.set(pid, (mergedMap.get(pid) || 0) + qty);
  }

  // Validate stock availability across all items BEFORE mutating state
  const plannedItems = [];
  for (const [productId, requestedQty] of mergedMap.entries()) {
    const product = state.products.find((p) => p.id === productId);
    if (!product) {
      throw new Error(`Produk dengan ID ${productId} tidak ditemukan.`);
    }
    const eligibleBatches = state.batches
      .filter(
        (b) =>
          b.productId === productId &&
          b.status === 'ACTIVE' &&
          b.remainingQty > 0 &&
          b.expiryDate >= today
      )
      .sort((a, b) => {
        const expCmp = a.expiryDate.localeCompare(b.expiryDate);
        if (expCmp !== 0) return expCmp;
        return a.receivedDate.localeCompare(b.receivedDate);
      });

    const availableGood = eligibleBatches.reduce((sum, b) => sum + b.remainingQty, 0);
    if (requestedQty > availableGood) {
      throw new Error(
        `Stok layak edar ${product.name} tidak mencukupi (diminta ${requestedQty} ${product.unit}, tersedia ${availableGood} ${product.unit}).`
      );
    }

    let remainingToCut = requestedQty;
    const allocations = [];
    for (const batch of eligibleBatches) {
      if (remainingToCut <= 0) break;
      const take = Math.min(batch.remainingQty, remainingToCut);
      allocations.push({
        batchId: batch.id,
        batchCode: batch.batchCode,
        expiryDate: batch.expiryDate,
        deducted: take
      });
      remainingToCut -= take;
    }

    plannedItems.push({
      product,
      qty: requestedQty,
      allocations
    });
  }

  // Commit FEFO deductions and update Kartu Stok
  let totalUnits = 0;
  const recordItems = [];
  const nowIso = new Date().toISOString();

  for (const plan of plannedItems) {
    for (const alloc of plan.allocations) {
      const targetBatch = state.batches.find((b) => b.id === alloc.batchId);
      targetBatch.remainingQty -= alloc.deducted;
    }
    const newBalance = getGoodStockForProduct(state, plan.product.id);
    const batchSummary = plan.allocations
      .map((a) => `${a.batchCode} (${a.deducted})`)
      .join(', ');

    state.stockCards.unshift({
      id: 'MOV-' + String(Date.now() + Math.floor(Math.random() * 999)).slice(-6),
      date: nowIso,
      productId: plan.product.id,
      sku: plan.product.sku,
      productName: plan.product.name,
      type: 'KELUAR_FEFO',
      docRef: docNumber,
      batchCode: batchSummary,
      qtyIn: 0,
      qtyOut: plan.qty,
      balanceAfter: newBalance,
      notes: `${purpose}${notes ? ' - ' + notes : ''}`
    });

    totalUnits += plan.qty;
    recordItems.push({
      productId: plan.product.id,
      sku: plan.product.sku,
      productName: plan.product.name,
      unit: plan.product.unit,
      qty: plan.qty,
      allocations: plan.allocations
    });
  }

  state.outboundRecords.unshift({
    id: 'OUT-' + String(Date.now()).slice(-6),
    docNumber,
    date: nowIso,
    purpose,
    pic,
    notes,
    totalUnits,
    items: recordItems
  });

  writeState(state);
  return enrichState(state);
}

function recordStockOpname(payload) {
  const state = readState();
  const today = todayIsoDate();
  const product = state.products.find((p) => p.id === payload.productId);
  if (!product) {
    throw new Error('Barang tidak ditemukan.');
  }

  const physicalQty = Math.floor(Number(payload.physicalQty));
  if (!Number.isFinite(physicalQty) || physicalQty < 0) {
    throw new Error('Hasil hitungan stok fisik harus berupa angka 0 atau lebih.');
  }

  const reason = String(payload.reason || 'Pemeriksaan berkala rak & gudang').trim();
  const pic = String(payload.pic || 'Kepala Toko Firdaus').trim();
  const docNumber = String(
    payload.docNumber || 'OPN-TF-' + String(Date.now()).slice(-5)
  )
    .trim()
    .toUpperCase();

  if (state.opnameRecords.some((o) => o.docNumber.toUpperCase() === docNumber)) {
    throw new Error(`Nomor Berita Acara Opname ${docNumber} sudah digunakan.`);
  }

  const systemQty = getGoodStockForProduct(state, product.id);
  const variance = physicalQty - systemQty;
  const nowIso = new Date().toISOString();

  if (variance < 0) {
    let toDeduct = Math.abs(variance);
    const eligibleBatches = state.batches
      .filter(
        (b) =>
          b.productId === product.id &&
          b.status === 'ACTIVE' &&
          b.remainingQty > 0 &&
          b.expiryDate >= today
      )
      .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate));

    const cutBatches = [];
    for (const batch of eligibleBatches) {
      if (toDeduct <= 0) break;
      const take = Math.min(batch.remainingQty, toDeduct);
      batch.remainingQty -= take;
      toDeduct -= take;
      cutBatches.push(`${batch.batchCode} (-${take})`);
    }

    state.stockCards.unshift({
      id: 'MOV-' + String(Date.now()).slice(-6),
      date: nowIso,
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      type: 'OPNAME_MINUS',
      docRef: docNumber,
      batchCode: cutBatches.join(', ') || '-',
      qtyIn: 0,
      qtyOut: Math.abs(variance),
      balanceAfter: physicalQty,
      notes: `Stock Opname (Selisih Kurang): ${reason}`
    });
  } else if (variance > 0) {
    const activeBatches = state.batches
      .filter(
        (b) =>
          b.productId === product.id &&
          b.status === 'ACTIVE' &&
          b.expiryDate >= today
      )
      .sort((a, b) => b.expiryDate.localeCompare(a.expiryDate));

    let targetBatchCode = '';
    if (activeBatches.length > 0) {
      activeBatches[0].remainingQty += variance;
      targetBatchCode = activeBatches[0].batchCode;
    } else {
      targetBatchCode = 'B-OPN-' + String(Date.now()).slice(-4);
      state.batches.push({
        id: 'BCH-' + String(Date.now()).slice(-6),
        productId: product.id,
        batchCode: targetBatchCode,
        expiryDate: addDaysIso(120),
        initialQty: variance,
        remainingQty: variance,
        receivedDate: today,
        supplier: product.supplier,
        docRef: docNumber,
        status: 'ACTIVE'
      });
    }

    state.stockCards.unshift({
      id: 'MOV-' + String(Date.now()).slice(-6),
      date: nowIso,
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      type: 'OPNAME_PLUS',
      docRef: docNumber,
      batchCode: targetBatchCode,
      qtyIn: variance,
      qtyOut: 0,
      balanceAfter: physicalQty,
      notes: `Stock Opname (Selisih Lebih): ${reason}`
    });
  } else {
    state.stockCards.unshift({
      id: 'MOV-' + String(Date.now()).slice(-6),
      date: nowIso,
      productId: product.id,
      sku: product.sku,
      productName: product.name,
      type: 'OPNAME_COCOK',
      docRef: docNumber,
      batchCode: '-',
      qtyIn: 0,
      qtyOut: 0,
      balanceAfter: physicalQty,
      notes: `Stock Opname Sesuai (0 selisih): ${reason}`
    });
  }

  state.opnameRecords.unshift({
    id: 'OPN-' + String(Date.now()).slice(-6),
    docNumber,
    date: nowIso,
    productId: product.id,
    sku: product.sku,
    productName: product.name,
    unit: product.unit,
    systemQty,
    physicalQty,
    variance,
    reason,
    pic
  });

  writeState(state);
  return enrichState(state);
}

function writeOffBatch(batchId, reason) {
  const state = readState();
  const today = todayIsoDate();
  const batch = state.batches.find((b) => b.id === batchId);
  if (!batch) {
    throw new Error('Batch barang tidak ditemukan.');
  }
  if (batch.status === 'WRITTEN_OFF' || batch.remainingQty <= 0) {
    throw new Error('Batch ini sudah ditarik atau stoknya sudah nol.');
  }
  if (batch.expiryDate >= today) {
    throw new Error(
      `Batch ${batch.batchCode} belum melewati tanggal kedaluwarsa (${batch.expiryDate}). Gunakan menu Barang Keluar atau Stock Opname jika barang rusak.`
    );
  }

  const product = state.products.find((p) => p.id === batch.productId);
  const removedQty = batch.remainingQty;
  batch.remainingQty = 0;
  batch.status = 'WRITTEN_OFF';

  const goodBalance = product ? getGoodStockForProduct(state, product.id) : 0;
  const cleanReason = String(reason || 'Pemusnahan / Retur barang kedaluwarsa').trim();

  state.stockCards.unshift({
    id: 'MOV-' + String(Date.now()).slice(-6),
    date: new Date().toISOString(),
    productId: batch.productId,
    sku: product ? product.sku : '-',
    productName: product ? product.name : 'Barang',
    type: 'WRITE_OFF',
    docRef: 'WO-' + batch.batchCode,
    batchCode: batch.batchCode,
    qtyIn: 0,
    qtyOut: removedQty,
    balanceAfter: goodBalance,
    notes: `Penarikan Kedaluwarsa (${batch.expiryDate}): ${cleanReason}`
  });

  writeState(state);
  return enrichState(state);
}

function resetDemoState() {
  const seed = generateSeedState();
  writeState(seed);
  return enrichState(seed);
}

function generateStockCsv() {
  const enriched = enrichState(readState());
  const header = [
    'Kode_SKU',
    'Nama_Barang',
    'Kategori',
    'Pemasok',
    'Satuan',
    'Stok_Layak_Edar',
    'Stok_Kedaluwarsa',
    'Stok_Minimum',
    'Target_Stok_Ideal',
    'Status_Stok',
    'Kedaluwarsa_Terdekat'
  ];
  const rows = enriched.products.map((p) => [
    p.sku,
    `"${p.name.replace(/"/g, '""')}"`,
    `"${p.category}"`,
    `"${p.supplier}"`,
    p.unit,
    p.goodStock,
    p.expiredStock,
    p.minStock,
    p.idealStock,
    p.needsReorder ? 'PERLU_BELANJA_ULANG' : 'AMAN',
    p.nearestExpiry || '-'
  ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

function generateReorderCsv() {
  const enriched = enrichState(readState());
  const header = [
    'Pemasok',
    'Kode_SKU',
    'Nama_Barang',
    'Kategori',
    'Stok_Saat_Ini',
    'Stok_Minimum',
    'Target_Ideal',
    'Saran_Jumlah_Order',
    'Satuan'
  ];
  const rows = enriched.products
    .filter((p) => p.needsReorder)
    .map((p) => [
      `"${p.supplier}"`,
      p.sku,
      `"${p.name.replace(/"/g, '""')}"`,
      `"${p.category}"`,
      p.goodStock,
      p.minStock,
      p.idealStock,
      p.suggestedOrder,
      p.unit
    ]);
  return [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
}

module.exports = {
  readState,
  enrichState,
  addProduct,
  receiveBatch,
  recordOutbound,
  recordStockOpname,
  writeOffBatch,
  resetDemoState,
  generateStockCsv,
  generateReorderCsv
};
