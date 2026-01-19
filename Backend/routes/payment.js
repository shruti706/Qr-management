// routes/payment.js
const express = require("express");
const QRCode = require("qrcode");
const Transaction = require("../models/Transaction");
const router = express.Router();

// Your UPI Configuration
const MERCHANT_UPI = "amod.sinha@okicici";
const MERCHANT_NAME = "Amod Sihna";

router.post("/create-payment", async (req, res) => {
  try {
    const { amount } = req.body;

    const txnId = Date.now().toString();

    const txn = await Transaction.create({
      txnId,
      amount
    });

    const upiUrl = `upi://pay?pa=${MERCHANT_UPI}&pn=${MERCHANT_NAME}&am=${amount}&cu=INR&tn=${txnId}`;

    const qrCodeImage = await QRCode.toDataURL(upiUrl);

    res.json({
      txnId,
      amount,
      status: txn.status,
      qrCodeImage,
      merchantUpi: MERCHANT_UPI,
      merchantName: MERCHANT_NAME
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Check payment status
router.get("/payment-status/:txnId", async (req, res) => {
  try {
    const txn = await Transaction.findOne({ txnId: req.params.txnId });
    if (!txn) return res.status(404).json({ message: "Transaction not found" });

    res.json({ 
      txnId: txn.txnId,
      amount: txn.amount,
      status: txn.status
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Test endpoint - simulate successful payment (for testing purposes)
router.post("/complete-payment/:txnId", async (req, res) => {
  try {
    const txn = await Transaction.findOneAndUpdate(
      { txnId: req.params.txnId },
      { status: "SUCCESS" },
      { new: true }
    );
    if (!txn) return res.status(404).json({ message: "Transaction not found" });

    res.json({ message: "Payment marked as successful", transaction: txn });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
