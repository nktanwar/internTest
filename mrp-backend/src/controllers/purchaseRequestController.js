const PurchaseRequest = require('../models/PurchaseRequest');

// Create new request
exports.createRequest = async (req, res) => {
  try {
    const { item, quantity } = req.body;
    const request = await PurchaseRequest.create({
      item,
      quantity,
      requestedBy: req.user.id
    });
    res.status(201).json(request);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get all requests
exports.getRequests = async (req, res) => {
  try {
    const requests = await PurchaseRequest.find().populate('item');
    res.json(requests);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update request status
exports.updateStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await PurchaseRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
