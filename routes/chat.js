const express = require("express");
const router = express.Router();
const Message = require("../models/Message");

// 1. Buyer sends expected price
router.post("/buyer/expected-price", async (req, res) => {
  try {
    const { buyerId, supplierId, rfqNumber, materialNo, expectedPrice } =
      req.body;

    if (
      !buyerId ||
      !supplierId ||
      !rfqNumber ||
      !materialNo ||
      !expectedPrice
    ) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    const message = new Message({
      buyerId,
      supplierId,
      rfqNumber,
      materialNo,
      messageContent: `Expected price: ${expectedPrice}`,
      expectedPrice,
      readByBuyer: true, // Buyer sent it, so buyer has read it
      readBySeller: false,
    });

    await message.save();

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// 2. Seller sends best offer
router.post("/seller/best-offer", async (req, res) => {
  try {
    const { buyerId, supplierId, rfqNumber, materialNo, bestOffer } = req.body;

    if (!buyerId || !supplierId || !rfqNumber || !materialNo || !bestOffer) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    const message = new Message({
      buyerId,
      supplierId,
      rfqNumber,
      materialNo,
      messageContent: `Best offer: ${bestOffer}`,
      bestOffer,
      readByBuyer: false,
      readBySeller: true, // Seller sent it, so seller has read it
    });

    await message.save();

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// 3. Buyer accepts seller's best offer
router.post("/buyer/accept", async (req, res) => {
  try {
    const { messageId } = req.body;

    if (!messageId) {
      return res.status(400).json({
        success: false,
        error: "Message ID required",
      });
    }

    // Find the message with best offer
    const message = await Message.findById(messageId);
    if (!message || !message.bestOffer) {
      return res.status(404).json({
        success: false,
        error: "Best offer message not found",
      });
    }

    // Update with accepted status and set quotation price to the best offer
    const updatedMessage = await Message.findByIdAndUpdate(
      messageId,
      {
        status: "accepted",
        readByBuyer: true,
        quotationPrice: message.bestOffer, // Set quotation to the accepted best offer
      },
      { new: true }
    );

    res.json({
      success: true,
      message: updatedMessage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});


router.post("/buyer/bestOffer/message",async (req,res)=>{
  try {
    const { buyerId, supplierId, rfqNumber, materialNo,} =
      req.body;

    if (
      !buyerId ||
      !supplierId ||
      !rfqNumber ||
      !materialNo
     
    ) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields",
      });
    }

    const message = new Message({
      buyerId,
      supplierId,
      rfqNumber,
      materialNo,
      messageContent: `Give me your best offer`,
      readByBuyer: true, // Buyer sent it, so buyer has read it
      readBySeller: false,
    });

    await message.save();

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
})


// 4. Seller accepts buyer's expected price
router.post("/seller/accept", async (req, res) => {
  try {
    const { messageId } = req.body;

    if (!messageId) {
      return res.status(400).json({
        success: false,
        error: "Message ID required",
      });
    }

    // Find the message with expected price
    const message = await Message.findById(messageId);
    if (!message || !message.expectedPrice) {
      return res.status(404).json({
        success: false,
        error: "Expected price message not found",
      });
    }

    // Update with accepted status and set quotation price to the expected price
    const updatedMessage = await Message.findByIdAndUpdate(
      messageId,
      {
        status: "accepted",
        readBySeller: true,
        quotationPrice: message.expectedPrice, // Set quotation to the accepted expected price
      },
      { new: true }
    );

    res.json({
      success: true,
      message: updatedMessage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// 5. Reject offer (buyer rejects)
router.post("/buyer/reject", async (req, res) => {
  try {
    const { messageId } = req.body;

    if (!messageId) {
      return res.status(400).json({
        success: false,
        error: "Message ID required",
      });
    }

    const message = await Message.findByIdAndUpdate(
      messageId,
      {
        status: "rejected",
        readByBuyer: true,
      },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        error: "Message not found",
      });
    }

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// 6. Reject offer (seller rejects)
router.post("/seller/reject", async (req, res) => {
  try {
    const { messageId } = req.body;

    if (!messageId) {
      return res.status(400).json({
        success: false,
        error: "Message ID required",
      });
    }

    const message = await Message.findByIdAndUpdate(
      messageId,
      {
        status: "rejected",
        readBySeller: true,
      },
      { new: true }
    );

    if (!message) {
      return res.status(404).json({
        success: false,
        error: "Message not found",
      });
    }

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get conversation messages
router.get("/messages", async (req, res) => {
  try {
    const { buyerId, supplierId, rfqNumber, materialNo } = req.query;

    if (!buyerId || !supplierId || !rfqNumber || !materialNo) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters",
      });
    }

    const messages = await Message.find({
      buyerId,
      supplierId,
      rfqNumber,
      materialNo,
    }).sort({ timestamp: 1 });

    res.json({
      success: true,
      messages,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get latest record for a conversation
router.get("/latest", async (req, res) => {
  try {
    const { buyerId, supplierId, rfqNumber, materialNo } = req.query;

    if (!buyerId || !supplierId || !rfqNumber || !materialNo) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters",
      });
    }

    const latestMessage = await Message.findOne({
      buyerId,
      supplierId,
      rfqNumber,
      materialNo,
    }).sort({ timestamp: -1 });

    if (!latestMessage) {
      return res.status(404).json({
        success: false,
        error: "No messages found for this conversation",
      });
    }

    res.json({
      success: true,
      message: latestMessage,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// Get single record by ID
router.get("/message", async (req, res) => {
  try {
    const { buyerId, supplierId, rfqNumber, materialNo } = req.query;

    if (!buyerId || !supplierId || !rfqNumber || !materialNo) {
      return res.status(400).json({
        success: false,
        error: "Missing required parameters: buyerId, supplierId, rfqNumber, materialNo",
      });
    }

    const message = await Message.findOne({
      buyerId,
      supplierId,
      rfqNumber,
      materialNo,
    });

    if (!message) {
      return res.status(404).json({
        success: false,
        error: "Message not found for the given criteria",
      });
    }

    res.json({
      success: true,
      message,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

module.exports = router;
