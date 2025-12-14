const mongoose = require("mongoose");

const sweetSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,

  },
  price: {
    type: Number,
    required: true,

  },
  quantity: {
    type: Number,
    required: true,
   
  },
 
  category: {
    type: String,
    ref: "Category",
    required: true,
  },
});

const Sweet = mongoose.model("Sweet", sweetSchema);

module.exports = Sweet;
