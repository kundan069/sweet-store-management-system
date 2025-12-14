const router = require("express").Router();
const auth = require("../middlewares/auth.middleware");
const admin = require("../middlewares/admin.middleware");

const {
  addSweet,
  getAllSweets,
  searchSweets,
  updateSweet,
  deleteSweet,
  purchaseSweet,
  restockSweet,
} = require("../controllers/sweet.controller");

router
  .post("/", auth, admin, addSweet)
  .get("/", auth, getAllSweets)
  .get("/search", auth, searchSweets)
  .put("/:id", auth, admin, updateSweet)
  .delete("/:id", auth, admin, deleteSweet)
  .post("/:id/purchase", auth, purchaseSweet)
  .post("/:id/restock", auth, admin, restockSweet);

module.exports = router;
