const PurchaseOrder = require('../models/PurchaseOrderModel');
const PurchaseRequest = require('../models/PurchaseRequest');
const Inventory = require('../models/Inventory');

// Create Purchase Order from approved request
exports.createPurchaseOrder = async (req, res) => {
  try {
    const { requestId, supplierName, expectedDelivery, remarks } = req.body;

    const purchaseRequest = await PurchaseRequest.findById(requestId);
    if (!purchaseRequest) {
      return res.status(404).json({ message: 'Purchase Request not found' });
    }

    if (purchaseRequest.status !== 'APPROVED') {
      return res.status(400).json({ message: 'Only approved requests can become purchase orders' });
    }

    const newOrder = new PurchaseOrder({
      requestId,
      items: purchaseRequest.items,
      supplierName,
      expectedDelivery,
      remarks
    });

    await newOrder.save();

    purchaseRequest.status = 'ORDERED';
    await purchaseRequest.save();

    res.status(201).json(newOrder);
  } catch (error) {
    res.status(500).json({ message: 'Error creating purchase order', error: error.message });
  }
};

// Get all Purchase Orders
exports.getAllPurchaseOrders = async (req, res) => {
  try {
    const orders = await PurchaseOrder.find()
      .populate('requestId', 'requestNumber status')
      .populate('items.material', 'name');
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching purchase orders', error: error.message });
  }
};

// Update status (with inventory auto-update)
exports.updatePurchaseOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await PurchaseOrder.findById(id).populate('items.material');
    if (!order) return res.status(404).json({ message: 'Purchase Order not found' });

    order.status = status;
    await order.save();

    // ✅ If order received, update inventory quantities
    if (status === 'RECEIVED') {
      for (const item of order.items) {
        const existingInventory = await Inventory.findOne({ material: item.material._id });
        if (existingInventory) {
          existingInventory.quantity += item.quantity;
          await existingInventory.save();
        } else {
          await Inventory.create({
            material: item.material._id,
            quantity: item.quantity
          });
        }
      }
    }

    res.json({ message: 'Purchase order updated successfully', order });
  } catch (error) {
    res.status(500).json({ message: 'Error updating order', error: error.message });
  }
};
