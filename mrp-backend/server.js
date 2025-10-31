require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const connectDB = require('./src/config/db');

const app = express();

// Connect DB
connectDB();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));


app.use('/api/auth', require('./src/routes/auth'));
app.use('/api/admin', require('./src/routes/admin'));
app.use('/api/products', require('./src/routes/product'));
app.use('/api/boms', require('./src/routes/bom'));
app.use('/api/inventory', require('./src/routes/inventory'));
app.use('/api/purchase-request', require('./src/routes/purchaseRequest'));
app.use('/api/production-order', require('./src/routes/productionOrder'));
app.use('/api/dashboard', require('./src/routes/dashboard'));
app.use("/api/mrp", require("./src/routes/mrp"));
app.use("/api/procurement", require("./src/routes/procurementRoutes"));
app.use('/api/purchase-orders', require('./src/routes/purchaseOrder.js'));





// Example test route
app.get('/', (req, res) => {
  res.send('MRP Backend API is running 🚀');
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
