const express = require('express');
const router = express.Router();
const Ingredient = require('../models/Ingredient');
const Price = require('./Price');

// 1. UPDATE INGREDIENT (Existing logic)
router.put('/:id', async (req, res) => {
  try {
    const { name, quantity, expiryDate } = req.body;
    const updatedIngredient = await Ingredient.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          name: name.toLowerCase().trim(),
          quantity: Number(quantity),
          expiryDate
        }
      },
      { new: true, runValidators: true }
    );

    if (!updatedIngredient) {
      return res.status(404).json({ message: "Item not found" });
    }
    res.json(updatedIngredient);
  } catch (err) {
    console.error("Update Error:", err);
    res.status(400).json({ message: "Update failed: " + err.message });
  }
});

// 2. GET ALL INGREDIENTS
router.get('/', async (req, res) => {
  try {
    const ingredients = await Ingredient.find().sort({ name: 1 });
    res.json(ingredients);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// 3. IMPROVED ADD NEW INGREDIENT (No Duplicates)
router.post('/', async (req, res) => {
  try {
    const { name, quantity, expiryDate } = req.body;
    
    // Normalize name to prevent "Egg" vs "egg" duplicates
    const normalizedName = name.toLowerCase().trim();

    // Find if the item already exists
    const existingItem = await Ingredient.findOne({ name: normalizedName });

    if (existingItem) {
      // UPDATE: Add the new quantity to the existing total
      existingItem.quantity += Number(quantity);
      
      // Optional: Update expiry date if a new one is provided
      if (expiryDate) existingItem.expiryDate = expiryDate;

      await existingItem.save();
      console.log(`➕ Added ${quantity} to existing item: ${normalizedName}`);
      return res.json(existingItem);
    } else {
      // CREATE: New item if it doesn't exist
      const newItem = new Ingredient({
        name: normalizedName,
        quantity: Number(quantity),
        expiryDate
      });
      await newItem.save();
      console.log(`✨ Created new item: ${normalizedName}`);
      return res.json(newItem);
    }

  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

module.exports = router;
