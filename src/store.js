import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const sourceDirectory = path.dirname(fileURLToPath(import.meta.url));
const dataDirectory = path.resolve(sourceDirectory, "../data");
const dataFile = path.join(dataDirectory, "inventory.json");
let writeQueue = Promise.resolve();

function isoDateWithOffset(days) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.toISOString().slice(0, 10);
}

export function createDemoData() {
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
        batches: [
          { id: "A-031", qty: 12, receivedAt: isoDateWithOffset(-18), expiryAt: null, price: 2900 }
        ]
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
        batches: [
          { id: "A-611", qty: 9, receivedAt: isoDateWithOffset(-6), expiryAt: null, price: 2500 }
        ]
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
        batches: [
          { id: "B-2407", qty: 8, receivedAt: isoDateWithOffset(-20), expiryAt: isoDateWithOffset(4), price: 5800 }
        ]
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
        batches: [
          { id: "R-119", qty: 6, receivedAt: isoDateWithOffset(-2), expiryAt: isoDateWithOffset(1), price: 11500 }
        ]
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
        batches: [
          { id: "T-523", qty: 28, receivedAt: isoDateWithOffset(-8), expiryAt: null, price: 3200 }
        ]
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
        batches: [
          { id: "G-201", qty: 16, receivedAt: isoDateWithOffset(-10), expiryAt: null, price: 15800 }
        ]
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
        batches: [
          { id: "T-804", qty: 5, receivedAt: isoDateWithOffset(-3), expiryAt: isoDateWithOffset(6), price: 26500 }
        ]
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
        batches: [
          { id: "K-104", qty: 14, receivedAt: isoDateWithOffset(-5), expiryAt: null, price: 13500 }
        ]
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

async function ensureDataFile() {
  await mkdir(dataDirectory, { recursive: true });
  try {
    await readFile(dataFile, "utf8");
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    await writeFile(dataFile, JSON.stringify(createDemoData(), null, 2), "utf8");
  }
}

export async function readData() {
  await ensureDataFile();
  return JSON.parse(await readFile(dataFile, "utf8"));
}

export async function mutateData(mutator) {
  const job = writeQueue.then(async () => {
    const data = await readData();
    const result = await mutator(data);
    await writeFile(dataFile, JSON.stringify(data, null, 2), "utf8");
    return { data, result };
  });
  writeQueue = job.catch(() => undefined);
  return job;
}

export async function resetDemoData() {
  return mutateData((data) => {
    const freshData = createDemoData();
    Object.keys(data).forEach((key) => delete data[key]);
    Object.assign(data, freshData);
    return data;
  });
}
