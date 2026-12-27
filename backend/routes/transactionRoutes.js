
const express = require("express");

const {
  getTransactions,
  createTransaction
} = require("../controllers/transactionController");

const {
  protect,
  authorizeRoles
} = require("../middleware/authMiddleware");

const router = express.Router();

router.get(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  getTransactions
);

router.post(
  "/",
  protect,
  authorizeRoles("admin", "librarian"),
  createTransaction
);

module.exports = router;
