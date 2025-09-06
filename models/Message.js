const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    supplierId: {
      type: String,
      required: true,
    },
    buyerId: {
      type: String,
      required: true,
    },
    rfqNumber: {
      type: String,
      required: true,
    },
    materialNo: {
      type: String,
      required: true,
    },
    messageContent: {
      type: String,
      required: true,
    },
    expectedPrice: {
      type: Number,
      default: null,
    },
    bestOffer: {
      type: Number,
      default: null,
    },
    quotationPrice: {
      type: Number,
      default: null,
    },
    readByBuyer: {
      type: Boolean,
      default: false,
    },
    readBySeller: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected"],
      default: "pending",
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// Index for efficient querying
messageSchema.index({ supplierId: 1, rfqNumber: 1, materialNo: 1 });
messageSchema.index({ buyerId: 1, rfqNumber: 1, materialNo: 1 });
messageSchema.index({ timestamp: -1 });

module.exports = mongoose.model("Aisp_Chat_Tool", messageSchema);
