require('dotenv').config({ path: __dirname + '/.env' }); // MUST be first

const express = require('express');
const cors = require('cors');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const authRoutes = require("./routes/authRoutes");
const productRoutes = require('./routes/productRoutes');
const testRoutes = require('./routes/testRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/test', testRoutes);

// Root
app.get('/', (req, res) => {
  res.send('UG Marketplace API is running');
});

const PORT = process.env.PORT || 5000;

console.log("JWT_SECRET loaded:", process.env.JWT_SECRET); // debug check

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// app.use('/api/auth', authRoutes);
// app.use('/api/products', productRoutes);
// app.use('/api/test', testRoutes);
