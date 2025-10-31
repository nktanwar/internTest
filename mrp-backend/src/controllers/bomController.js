//controllers/bomController.js
const BOM = require('../models/BOM');

exports.createBOM = async (req, res) => {
  try {
    const { productId, components } = req.body;

    // ✅ Check if product exists
    const productExists = await Product.findOne({ productId });
    if (!productExists) {
      return res.status(400).json({ message: `No product found with ID ${productId}` });
    }

    // ✅ Optionally check if BOM already exists for this product
    const existingBOM = await BOM.findOne({ productId });
    if (existingBOM) {
      return res.status(400).json({ message: `BOM already exists for Product ID ${productId}` });
    }

    const newBOM = new BOM({
      productId,
      components,
    });

    await newBOM.save();

    res.status(201).json({ message: 'BOM created successfully', bom: newBOM });
  } catch (error) {
    console.error('Error creating BOM:', error);
    res.status(500).json({ message: 'Server error while creating BOM' });
  }
};

// Get all BOMs
exports.getAllBOMs = async (req, res) => {
  try {
    const boms = await BOM.find();
    res.json(boms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Get BOM by ID
exports.getBOMById = async (req, res) => {
  try {
    const bom = await BOM.findById(req.params.id);
    if (!bom) return res.status(404).json({ message: 'BOM not found' });
    res.json(bom);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Update BOM
exports.updateBOM = async (req, res) => {
  try {
    const updated = await BOM.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'BOM not found' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

// Delete BOM
exports.deleteBOM = async (req, res) => {
  try {
    const deleted = await BOM.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'BOM not found' });
    res.json({ message: 'BOM deleted' });
  } catch (err) {
    print(err.message)
    res.status(500).json({ message: err.message });
  }
};

// controllers/bomController.js
exports.getBOMByProductId = async (req, res) => {
  try {
    const bom = await BOM.findOne({ productId: req.params.productId });
    if (!bom) return res.status(404).json({ message: 'BOM not found for this product' });
    res.json(bom);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
