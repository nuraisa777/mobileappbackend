const mongoose = require('mongoose');


const PriceSchema = new mongoose.Schema({
  // Use lowercase/trim to match your Ingredient name logic
  ingredientName: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  storeName: {
    type: String,
    required: true,
    trim: true
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  unit: {
    type: String,
    default: 'pcs'
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});


// This ensures the same store doesn't have duplicate prices for the same item
PriceSchema.index({ ingredientName: 1, storeName: 1 }, { unique: true });


module.exports = mongoose.model('Price', PriceSchema);
