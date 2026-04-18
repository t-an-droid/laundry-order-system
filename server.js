const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ─── In-memory store ───────────────────────────────────────────────────────
let orders = [];

// Price per item in rupees (configurable here)
const PRICES = {
  shirt:  30,
  pants:  40,
  saree:  80,
  kurta:  50,
  jacket: 100,
  tshirt: 25,
  suit:   150,
};

const STATUSES = ['RECEIVED', 'PROCESSING', 'READY', 'DELIVERED'];

// ─── Helper ────────────────────────────────────────────────────────────────
function calculateBill(garments) {
  return garments.reduce((total, g) => {
    const price = PRICES[g.type.toLowerCase()] || 40; // default ₹40
    return total + price * g.quantity;
  }, 0);
}

// ─── Routes ────────────────────────────────────────────────────────────────

// GET /prices — return price list (for frontend display)
app.get('/prices', (req, res) => {
  res.json(PRICES);
});

// POST /orders — create a new order
app.post('/orders', (req, res) => {
  const { customerName, phone, garments } = req.body;

  if (!customerName || !phone || !garments || garments.length === 0) {
    return res.status(400).json({ error: 'customerName, phone, and garments are required.' });
  }

  for (const g of garments) {
    if (!g.type || !g.quantity || g.quantity < 1) {
      return res.status(400).json({ error: 'Each garment must have a type and quantity >= 1.' });
    }
  }

  const totalAmount = calculateBill(garments);

  const order = {
    id: uuidv4(),
    customerName: customerName.trim(),
    phone: phone.trim(),
    garments,
    totalAmount,
    status: 'RECEIVED',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  orders.push(order);
  res.status(201).json(order);
});

// GET /orders — list all orders, with optional filters
// Query params: ?status=READY  or  ?search=Rahul
app.get('/orders', (req, res) => {
  const { status, search } = req.query;
  let result = [...orders];

  if (status) {
    result = result.filter(o => o.status === status.toUpperCase());
  }

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      o => o.customerName.toLowerCase().includes(q) || o.phone.includes(q)
    );
  }

  // newest first
  result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json(result);
});

// GET /orders/:id — get single order
app.get('/orders/:id', (req, res) => {
  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });
  res.json(order);
});

// PATCH /orders/:id/status — update order status
app.patch('/orders/:id/status', (req, res) => {
  const { status } = req.body;

  if (!STATUSES.includes(status)) {
    return res.status(400).json({ error: `Status must be one of: ${STATUSES.join(', ')}` });
  }

  const order = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found.' });

  order.status = status;
  order.updatedAt = new Date().toISOString();
  res.json(order);
});

// GET /dashboard — stats summary
app.get('/dashboard', (req, res) => {
  const totalOrders = orders.length;
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  const ordersByStatus = {};
  STATUSES.forEach(s => {
    ordersByStatus[s] = orders.filter(o => o.status === s).length;
  });

  res.json({ totalOrders, totalRevenue, ordersByStatus });
});

// ─── Start server ──────────────────────────────────────────────────────────
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Laundry server running at http://localhost:${PORT}`);
});