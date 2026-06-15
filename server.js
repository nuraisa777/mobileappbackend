const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ Connected to MongoDB'))
  .catch(err => console.error('❌ Connection error:', err));

// --- MODELS ---

const Ingredient = mongoose.model('Ingredient', new mongoose.Schema({
  name: { type: String, lowercase: true, required: true },
  quantity: { type: Number, default: 0 },
  unit: { type: String, default: 'pcs' },
  expiryDate: { type: String, default: '' },
  minThreshold: { type: Number, default: 5 }
}));

const Price = mongoose.model('Price', new mongoose.Schema({
  ingredientName: { type: String, lowercase: true, required: true },
  storeName: { type: String, required: true },
  price: { type: Number, required: true },
  date: { type: Date, default: Date.now }
}));

const Log = mongoose.model('Log', new mongoose.Schema({
  itemName: String,
  amount: { type: Number, default: 1 },
  timestamp: { type: Date, default: Date.now }
}));

// --- INGREDIENT ROUTES ---

app.get('/api/ingredients', async (req, res) => {
  const data = await Ingredient.find().sort({ name: 1 });
  res.json(data);
});

app.post('/api/ingredients', async (req, res) => {
  try {
    const newItem = new Ingredient(req.body);
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

// Update & Auto-Log History
app.put('/api/ingredients/:id', async (req, res) => {
  try {
    const oldItem = await Ingredient.findById(req.params.id);
    const updated = await Ingredient.findByIdAndUpdate(req.params.id, req.body, { new: true });

    // If quantity was reduced, create a History Log
    if (oldItem && req.body.quantity < oldItem.quantity) {
      const diff = oldItem.quantity - req.body.quantity;
      await new Log({ itemName: updated.name, amount: diff }).save();
      console.log(`📜 History Logged: ${updated.name} (-${diff})`);
    }

    res.json(updated);
  } catch (err) { res.status(500).json(err); }
});

app.delete('/api/ingredients/:id', async (req, res) => {
  try {
    await Ingredient.findByIdAndDelete(req.params.id);
    res.json({ message: "Deleted" });
  } catch (err) { res.status(500).json(err); }
});

// --- PRICE ROUTES ---

app.get('/api/prices/:name', async (req, res) => {
  try {
    const history = await Price.find({ ingredientName: req.params.name.toLowerCase() }).sort({ date: -1 });
    res.json(history);
  } catch (err) { res.status(500).json(err); }
});

app.post('/api/prices', async (req, res) => {
  try {
    const newPrice = new Price(req.body);
    await newPrice.save();
    res.status(201).json(newPrice);
  } catch (err) { res.status(400).json(err); }
});

// --- HISTORY LOGS ROUTE ---

app.get('/api/logs', async (req, res) => {
  try {
    const logs = await Log.find().sort({ timestamp: -1 }).limit(50);
    res.json(logs);
  } catch (err) { res.status(500).json(err); }
});

const PORT = 5000;
app.listen(PORT, '0.0.0.0', () => console.log(`🚀 Server on http://192.168.100.5:${PORT}`));