const Sweet = require('../models/sweet.model');
const mongoose = require("mongoose")
// Add Sweet (Admin)
exports.addSweet = async (req, res) => {
  try {
    const sweet = await Sweet.create(req.body);
    res.status(201).json(sweet);
  } catch (error) {
    res.status(500).json({ message: 'Failed to add sweet', error: error.message });
  }
};

// Get All Sweets
exports.getAllSweets = async (req, res) => {
  try {
    const sweets = await Sweet.find();
    res.json(sweets);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch sweets', error: error.message });
  }
};

// Search Sweets
exports.searchSweets = async (req, res) => {
  try {
    const { name, category, minPrice, maxPrice } = req.query;
    const filter = {};

    if (name) filter.name = new RegExp(name, 'i');
    if (category) filter.category = category;

    if (minPrice || maxPrice) {
      filter.price = {
        $gte: minPrice ? Number(minPrice) : 0,
        $lte: maxPrice ? Number(maxPrice) : Infinity
      };
    }

    const sweets = await Sweet.find(filter);
    res.json(sweets);
  } catch (error) {
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
};

// Update Sweet (Admin)
exports.updateSweet = async (req, res) => {
  try {
    const sweet = await Sweet.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!sweet) {
      return res.status(404).json({ message: 'Sweet not found' });
    }

    res.json(sweet);
  } catch (error) {
    res.status(500).json({ message: 'Failed to update sweet', error: error.message });
  }
};

// Delete Sweet (Admin)
exports.deleteSweet = async (req, res) => {
  try {
    
    const sweet = await Sweet.findByIdAndDelete(req.params.id);
    console.log(req.params.id);
    

    if (!sweet) {
      return res.status(404).json({ message: 'Sweet not found' });
    }

    res.json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete sweet', error: error.message });
  }
};

// Purchase Sweet
// exports.purchaseSweet = async (req, res) => {
//   try {
//     const sweet = await Sweet.findById(req.params.id);

//     if (!sweet) {
//       return res.status(404).json({ message: 'Sweet not found' });
//     }

//     if (sweet.quantity <= 0) {
//       return res.status(400).json({ message: 'Out of stock' });
//     }

//     sweet.quantity -= 1;
//     await sweet.save();

//     res.json(sweet);
//   } catch (error) {
//     res.status(500).json({ message: 'Purchase failed', error: error.message });
//   }
// };





exports.purchaseSweet = async (req, res) => {
  try {
    const id = req.params.id;

    // 1️⃣ Validate MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid sweet id",
      });
    }

    // 2️⃣ Atomic purchase (prevents race condition)
    const sweet = await Sweet.findOneAndUpdate(
      { _id: id, quantity: { $gt: 0 } },
      { $inc: { quantity: -1 } },
      { new: true }
    );

    // 3️⃣ Sweet not found or out of stock
    if (!sweet) {
      return res.status(400).json({
        message: "Sweet not found or out of stock",
      });
    }

    // 4️⃣ Success
    return res.status(200).json({
      message: "Purchase successful",
      sweet,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Purchase failed",
      error: error.message,
    });
  }
};



// Restock Sweet (Admin)
exports.restockSweet = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Invalid restock amount' });
    }

    const sweet = await Sweet.findById(req.params.id);

    if (!sweet) {
      return res.status(404).json({ message: 'Sweet not found' });
    }

    sweet.quantity += amount;
    await sweet.save();

    res.json(sweet);
  } catch (error) {
    res.status(500).json({ message: 'Restock failed', error: error.message });
  }
};
