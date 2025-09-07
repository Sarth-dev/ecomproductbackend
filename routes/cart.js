const express = require("express");
const auth = require("../middleware/authMiddleware");
const User = require("../models/User");
const router = express.Router();

router.use(auth);

// Get cart items for logged user
router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("cart.product");
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Add product to cart or increment qty
router.post("/add", async (req, res) => {
  const { productId, qty } = req.body;
  try {
    const user = await User.findById(req.user.id);

    const index = user.cart.findIndex((c) => c.product.toString() === productId);
    if (index > -1) {
      user.cart[index].qty += qty;
    } else {
      user.cart.push({ product: productId, qty });
    }
    await user.save();
    await user.populate("cart.product");
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Remove product from cart
router.post("/remove", async (req, res) => {
  const { productId } = req.body;
  try {
    const user = await User.findById(req.user.id);
    user.cart = user.cart.filter((c) => c.product.toString() !== productId);
    await user.save();
    await user.populate("cart.product");
    res.json(user.cart);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update qty
router.post("/update", async (req, res) => {
  const { productId, qty } = req.body;
  try {
    const user = await User.findById(req.user.id);
    const cartItem = user.cart.find((c) => c.product.toString() === productId);
    if (cartItem) {
      cartItem.qty = qty;
      await user.save();
      await user.populate("cart.product");
      res.json(user.cart);
    } else {
      res.status(404).json({ message: "Item not found" });
    }
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
