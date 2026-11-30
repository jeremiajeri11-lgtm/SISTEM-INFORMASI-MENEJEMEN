const express = require('express');
const path = require('path');
const store = require('./src/store');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: '1mb' }));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    service: 'Ruang Stok v3.0 - Sistem Informasi Inventaris Toko Firdaus',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/state', (req, res) => {
  try {
    const state = store.enrichState(store.readState());
    res.json({ ok: true, data: state });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/products', (req, res) => {
  try {
    const data = store.addProduct(req.body || {});
    res.status(201).json({ ok: true, data });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/batches', (req, res) => {
  try {
    const data = store.receiveBatch(req.body || {});
    res.status(201).json({ ok: true, data });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/outbound', (req, res) => {
  try {
    const data = store.recordOutbound(req.body || {});
    res.status(201).json({ ok: true, data });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/opname', (req, res) => {
  try {
    const data = store.recordStockOpname(req.body || {});
    res.status(201).json({ ok: true, data });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.post('/api/batches/:id/write-off', (req, res) => {
  try {
    const data = store.writeOffBatch(req.params.id, (req.body || {}).reason);
    res.json({ ok: true, data });
  } catch (err) {
    res.status(400).json({ ok: false, error: err.message });
  }
});

app.get('/api/export/stock.csv', (req, res) => {
  try {
    const csv = store.generateStockCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="laporan-stok-toko-firdaus.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/export/reorder.csv', (req, res) => {
  try {
    const csv = store.generateReorderCsv();
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="daftar-belanja-ulang-toko-firdaus.csv"');
    res.send(csv);
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.post('/api/reset', (req, res) => {
  try {
    const data = store.resetDemoState();
    res.json({ ok: true, data });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Ruang Stok v3.0 (Toko Firdaus) berjalan di http://localhost:${PORT}`);
});
