import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mutateData, readData, resetDemoData } from "./src/store.js";

const app = express();
const port = Number(process.env.PORT) || 3000;
const rootDirectory = path.dirname(fileURLToPath(import.meta.url));
const publicDirectory = path.join(rootDirectory, "public");
const dayInMilliseconds = 24 * 60 * 60 * 1000;

app.disable("x-powered-by");
app.use(express.json({ limit: "150kb" }));

function appError(message, status = 400, code = "VALIDATION_ERROR") {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function dayStart(value) {
  const date = new Date(`${value}T12:00:00`);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function daysUntil(value) {
  const today = new Date().toISOString().slice(0, 10);
  return Math.round((dayStart(value) - dayStart(today)) / dayInMilliseconds);
}

function isExpired(batch) {
  return Boolean(batch.expiryAt) && daysUntil(batch.expiryAt) < 0;
}

function availableStock(product) {
  return product.batches.reduce((total, batch) => total + (isExpired(batch) ? 0 : batch.qty), 0);
}

function statusFor(product) {
  const stock = availableStock(product);
  if (product.reorder > 0 && stock <= Math.ceil(product.reorder / 2)) return "critical";
  if (product.reorder > 0 && stock <= product.reorder) return "reorder";
  return "safe";
}

function stockSnapshot(data) {
  return {
    ...data,
    products: data.products.map((product) => ({
      ...product,
      availableStock: availableStock(product),
      stockStatus: statusFor(product)
    }))
  };
}

function requireString(value, field, { min = 1, max = 80, pattern } = {}) {
  if (typeof value !== "string") throw appError(`${field} wajib berupa teks.`);
  const result = value.trim();
  if (result.length < min || result.length > max) {
    throw appError(`${field} harus berisi ${min} sampai ${max} karakter.`);
  }
  if (pattern && !pattern.test(result)) {
    throw appError(`${field} hanya boleh menggunakan karakter yang diizinkan.`);
  }
  return result;
}

function requireNonNegativeInteger(value, field) {
  if (!Number.isInteger(value) || value < 0) {
    throw appError(`${field} harus bilangan bulat 0 atau lebih.`);
  }
  return value;
}

function requirePositiveInteger(value, field) {
  if (!Number.isInteger(value) || value <= 0) {
    throw appError(`${field} harus bilangan bulat lebih dari 0.`);
  }
  return value;
}

function validDate(value, field) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(dayStart(value).getTime())) {
    throw appError(`${field} harus memakai format YYYY-MM-DD.`);
  }
  return value;
}

function findProduct(data, id) {
  const product = data.products.find((item) => item.id === id);
  if (!product) throw appError("Barang tidak ditemukan.", 404, "NOT_FOUND");
  return product;
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`.toUpperCase();
}

function fefoSort(a, b) {
  if (a.expiryAt && b.expiryAt) return daysUntil(a.expiryAt) - daysUntil(b.expiryAt);
  if (a.expiryAt) return -1;
  if (b.expiryAt) return 1;
  return new Date(a.receivedAt) - new Date(b.receivedAt);
}

app.get("/api/health", (_request, response) => {
  response.json({ ok: true, service: "ruang-stok-api", version: "2.0.0" });
});

app.get("/api/dashboard", async (_request, response, next) => {
  try {
    response.json(stockSnapshot(await readData()));
  } catch (error) {
    next(error);
  }
});

app.get("/api/products", async (request, response, next) => {
  try {
    const data = stockSnapshot(await readData());
    const query = String(request.query.q || "").trim().toLowerCase();
    const status = String(request.query.status || "all");
    const products = data.products.filter(
      (product) =>
        (!query || product.name.toLowerCase().includes(query) || product.sku.toLowerCase().includes(query)) &&
        (status === "all" || product.stockStatus === status)
    );
    response.json({ products });
  } catch (error) {
    next(error);
  }
});

app.get("/api/products/:id", async (request, response, next) => {
  try {
    const data = stockSnapshot(await readData());
    const product = findProduct(data, request.params.id);
    response.json({ product });
  } catch (error) {
    next(error);
  }
});

app.post("/api/products", async (request, response, next) => {
  try {
    const { data, result } = await mutateData((data) => {
      const sku = requireString(request.body.sku, "SKU", {
        min: 3,
        max: 20,
        pattern: /^[A-Za-z0-9-]+$/
      }).toUpperCase();
      const name = requireString(request.body.name, "Nama barang", {
        min: 3,
        max: 48,
        pattern: /^[A-Za-z0-9 .,&()/-]+$/
      });
      const unit = requireString(request.body.unit, "Satuan", {
        min: 2,
        max: 20,
        pattern: /^[A-Za-z0-9]+$/
      }).toLowerCase();
      const reorder = requireNonNegativeInteger(request.body.reorder, "Batas beli");
      const target = requireNonNegativeInteger(request.body.target, "Target stok");
      const openingStock = requireNonNegativeInteger(request.body.stock, "Stok awal");
      const costPrice = request.body.costPrice === undefined ? 0 : requireNonNegativeInteger(request.body.costPrice, "Harga modal");
      const sellPrice = request.body.sellPrice === undefined ? 0 : requireNonNegativeInteger(request.body.sellPrice, "Harga jual");
      const perishable = Boolean(request.body.perishable);

      if (target < reorder) {
        throw appError("Target stok harus sama atau lebih besar dari batas beli.");
      }
      if (perishable && openingStock > 0) {
        throw appError("Produk kedaluwarsa harus diterima melalui menu Terima Barang agar batch dan tanggal tercatat.");
      }
      if (data.products.some((product) => product.sku === sku)) {
        throw appError("SKU sudah terdaftar.", 409, "DUPLICATE_SKU");
      }

      const id = sku.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      const tones = ["leaf", "yellow", "warm"];
      const product = {
        id: data.products.some((item) => item.id === id) ? `${id}-${Date.now().toString().slice(-3)}` : id,
        sku,
        name,
        unit,
        reorder,
        target,
        costPrice,
        sellPrice,
        perishable,
        symbol: name.charAt(0).toUpperCase(),
        tone: tones[data.products.length % tones.length],
        batches: openingStock
          ? [
              {
                id: "STOK-AWAL",
                qty: openingStock,
                receivedAt: new Date().toISOString().slice(0, 10),
                expiryAt: null,
                price: costPrice
              }
            ]
          : []
      };
      data.products.push(product);
      return product;
    });
    response.status(201).json({ product: result, dashboard: stockSnapshot(data) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/stock-receipts", async (request, response, next) => {
  try {
    const { data, result } = await mutateData((data) => {
      const product = findProduct(data, request.body.productId);
      const quantity = requirePositiveInteger(request.body.quantity, "Jumlah masuk");
      const price =
        request.body.price === undefined || request.body.price === ""
          ? product.costPrice || 0
          : Number(request.body.price);
      if (!Number.isFinite(price) || price < 0) {
        throw appError("Harga modal tidak boleh negatif.");
      }
      const receivedDate = validDate(request.body.receivedDate, "Tanggal penerimaan");
      const expiryDate = request.body.expiryDate ? validDate(request.body.expiryDate, "Tanggal kedaluwarsa") : null;
      const batchId = request.body.batch
        ? requireString(request.body.batch, "Nomor batch", {
            min: 1,
            max: 24,
            pattern: /^[A-Za-z0-9-]+$/
          }).toUpperCase()
        : null;

      if (product.perishable && !expiryDate) {
        throw appError("Produk ini wajib memiliki tanggal kedaluwarsa.");
      }
      if (product.perishable && !batchId) {
        throw appError("Produk ini wajib memiliki nomor batch.");
      }
      if (expiryDate && dayStart(expiryDate) <= dayStart(receivedDate)) {
        throw appError("Tanggal kedaluwarsa harus setelah tanggal penerimaan.");
      }

      const batch = {
        id: batchId || makeId("IN"),
        qty: quantity,
        receivedAt: receivedDate,
        expiryAt: expiryDate,
        price: Math.round(price)
      };
      product.batches.push(batch);
      if (price > 0) {
        product.costPrice = Math.round(price);
      }

      const receipt = makeId("GR");
      const totalAmount = Math.round(price * quantity);
      data.events.unshift({
        id: makeId("E"),
        kind: "receive",
        at: "baru saja",
        timestamp: new Date().toISOString(),
        product: product.name,
        quantity,
        unit: product.unit,
        totalAmount,
        receipt,
        summary: `${product.name} (+${quantity} ${product.unit}, batch ${batch.id})`
      });
      data.events = data.events.slice(0, 80);
      data.lastSync = new Date().toISOString();
      return { product, batch, receipt };
    });
    response.status(201).json({ ...result, dashboard: stockSnapshot(data) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/pos-transactions", async (request, response, next) => {
  try {
    const { data, result } = await mutateData((data) => {
      const receiptId = requireString(request.body.receiptId, "Nomor nota", {
        min: 3,
        max: 32,
        pattern: /^[A-Za-z0-9-]+$/
      }).toUpperCase();

      if (data.receipts.includes(receiptId)) {
        throw appError(
          "Nomor nota ini sudah pernah diproses; stok tidak dikurangi dua kali.",
          409,
          "DUPLICATE_RECEIPT"
        );
      }

      const rawItems = Array.isArray(request.body.items) && request.body.items.length
        ? request.body.items
        : [{ productId: request.body.productId, quantity: request.body.quantity }];

      const aggregated = new Map();
      for (const entry of rawItems) {
        const product = findProduct(data, entry.productId);
        const qty = requirePositiveInteger(entry.quantity, `Jumlah terjual (${product.name})`);
        aggregated.set(product.id, (aggregated.get(product.id) || 0) + qty);
      }

      // Validasi seluruh item terlebih dahulu sebelum memotong stok (atomik)
      const validatedLines = [];
      for (const [productId, quantity] of aggregated.entries()) {
        const product = findProduct(data, productId);
        const stock = availableStock(product);
        if (quantity > stock) {
          throw appError(
            `Stok ${product.name} tidak mencukupi: diminta ${quantity} ${product.unit}, tersedia ${stock} ${product.unit}.`,
            409,
            "INSUFFICIENT_STOCK"
          );
        }
        validatedLines.push({ product, quantity });
      }

      let grandTotal = 0;
      let totalQty = 0;
      const lineResults = [];

      for (const { product, quantity } of validatedLines) {
        let remaining = quantity;
        const appliedBatches = [];
        product.batches
          .filter((batch) => batch.qty > 0 && !isExpired(batch))
          .sort(fefoSort)
          .forEach((batch) => {
            const used = Math.min(batch.qty, remaining);
            if (used > 0) {
              appliedBatches.push({ batchId: batch.id, quantity: used });
              batch.qty -= used;
              remaining -= used;
            }
          });

        const subtotal = (product.sellPrice || 0) * quantity;
        grandTotal += subtotal;
        totalQty += quantity;
        lineResults.push({
          productId: product.id,
          productName: product.name,
          quantity,
          unit: product.unit,
          subtotal,
          appliedBatches
        });
      }

      data.receipts.push(receiptId);
      const summaryText = lineResults
        .map((line) => `${line.productName} (${line.quantity} ${line.unit})`)
        .join(", ");

      data.events.unshift({
        id: makeId("E"),
        kind: "sale",
        at: "baru saja",
        timestamp: new Date().toISOString(),
        product: lineResults.length === 1 ? lineResults[0].productName : `${lineResults.length} jenis barang`,
        quantity: totalQty,
        unit: lineResults.length === 1 ? lineResults[0].unit : "item",
        totalAmount: grandTotal,
        receipt: receiptId,
        summary: summaryText
      });
      data.events = data.events.slice(0, 80);
      data.lastSync = new Date().toISOString();

      return { receiptId, totalAmount: grandTotal, lines: lineResults };
    });
    response.status(201).json({ ...result, dashboard: stockSnapshot(data) });
  } catch (error) {
    next(error);
  }
});

app.post("/api/batches/dispose", async (request, response, next) => {
  try {
    const { data, result } = await mutateData((data) => {
      const product = findProduct(data, request.body.productId);
      const batchId = requireString(request.body.batchId, "Nomor batch", {
        min: 1,
        max: 24,
        pattern: /^[A-Za-z0-9-]+$/
      }).toUpperCase();

      const batch = product.batches.find((item) => item.id === batchId && item.qty > 0);
      if (!batch) {
        throw appError("Batch tidak ditemukan atau stoknya sudah kosong.", 404, "BATCH_NOT_FOUND");
      }

      const disposedQty = batch.qty;
      batch.qty = 0;

      const receipt = makeId("WO");
      data.events.unshift({
        id: makeId("E"),
        kind: "dispose",
        at: "baru saja",
        timestamp: new Date().toISOString(),
        product: product.name,
        quantity: disposedQty,
        unit: product.unit,
        totalAmount: (batch.price || product.costPrice || 0) * disposedQty,
        receipt,
        summary: `Tarik batch ${batch.id} (${disposedQty} ${product.unit})`
      });
      data.events = data.events.slice(0, 80);
      data.lastSync = new Date().toISOString();
      return { product, batchId, disposedQty };
    });
    response.json({ ...result, dashboard: stockSnapshot(data) });
  } catch (error) {
    next(error);
  }
});

app.get("/api/purchase-list", async (_request, response, next) => {
  try {
    const data = stockSnapshot(await readData());
    const items = data.products
      .filter((product) => product.stockStatus !== "safe")
      .map((product) => {
        const suggestedQuantity = Math.max(0, product.target - product.availableStock);
        return {
          ...product,
          suggestedQuantity,
          estimatedCost: suggestedQuantity * (product.costPrice || 0)
        };
      });
    response.json({ items });
  } catch (error) {
    next(error);
  }
});

app.get("/api/expiring", async (_request, response, next) => {
  try {
    const data = await readData();
    const batches = data.products
      .flatMap((product) =>
        product.batches
          .filter((batch) => batch.qty > 0 && batch.expiryAt)
          .map((batch) => ({
            productId: product.id,
            productName: product.name,
            unit: product.unit,
            ...batch,
            daysRemaining: daysUntil(batch.expiryAt)
          }))
      )
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
    response.json({ batches });
  } catch (error) {
    next(error);
  }
});

app.post("/api/demo/reset", async (_request, response, next) => {
  try {
    const { data } = await resetDemoData();
    response.json({ dashboard: stockSnapshot(data) });
  } catch (error) {
    next(error);
  }
});

app.use(express.static(publicDirectory));
app.use((_request, response) => {
  response.sendFile(path.join(publicDirectory, "index.html"));
});

app.use((error, _request, response, _next) => {
  const status = error.status || 500;
  if (status >= 500) console.error(error);
  response.status(status).json({
    error: {
      code: error.code || "INTERNAL_ERROR",
      message: status >= 500 ? "Terjadi kesalahan pada server." : error.message
    }
  });
});

app.listen(port, () => {
  console.log(`Ruang Stok v2.0 berjalan di http://localhost:${port}`);
});
