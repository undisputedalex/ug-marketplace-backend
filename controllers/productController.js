const pool = require("../config/db");

// CREATE PRODUCT (Protected)
exports.createProduct = async (req, res) => {
  try {
    const { title, description, price, category, image_url } = req.body;
    const seller_id = req.user.id; // from auth middleware

    if (!title || !description || !price) {
      return res.status(400).json({
        success: false,
        message: "Title, description and price are required",
      });
    }

    const newProduct = await pool.query(
      `INSERT INTO products (title, description, price, category, image_url, seller_id)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [title, description, price, category, image_url, seller_id]
    );

    res.status(201).json({
      success: true,
      product: newProduct.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// GET ALL PRODUCTS (Public)
exports.getAllProducts = async (req, res) => {
  try {
    const products = await pool.query(`
      SELECT products.*, users.name AS seller_name
      FROM products
      JOIN users ON products.seller_id = users.id
      ORDER BY created_at DESC
    `);

    res.status(200).json({
      success: true,
      products: products.rows,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// GET SINGLE PRODUCT
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await pool.query(
      `SELECT products.*, users.name AS seller_name
       FROM products
       JOIN users ON products.seller_id = users.id
       WHERE products.id = $1`,
      [id]
    );

    if (product.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    res.status(200).json({
      success: true,
      product: product.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error",
    });
  }
};

// DELETE PRODUCT (Owner Only)
exports.deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    // Check if product exists
    const product = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [id]
    );

    if (product.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Check ownership
    if (product.rows[0].seller_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to delete this product"
      });
    }

    await pool.query(
      "DELETE FROM products WHERE id = $1",
      [id]
    );

    res.json({
      success: true,
      message: "Product deleted successfully"
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};

// UPDATE PRODUCT (Owner Only)
exports.updateProduct = async (req, res) => {
  const { id } = req.params;
  const { title, description, price, category, image_url } = req.body;

  try {
    // Check if product exists
    const product = await pool.query(
      "SELECT * FROM products WHERE id = $1",
      [id]
    );

    if (product.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found"
      });
    }

    // Check ownership
    if (product.rows[0].seller_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "Not authorized to update this product"
      });
    }

    // Update product
    const updatedProduct = await pool.query(
      `UPDATE products
       SET title = $1,
           description = $2,
           price = $3,
           category = $4,
           image_url = $5
       WHERE id = $6
       RETURNING *`,
      [title, description, price, category, image_url, id]
    );

    res.json({
      success: true,
      product: updatedProduct.rows[0]
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};
