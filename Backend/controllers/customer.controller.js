const pool = require('../db');

exports.getCustomers = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM customers ORDER BY cust_id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.addCustomer = async (req, res) => {
  try {
    const {
      name, email, phone, address, city, state,
      gst_number, customer_type, status
    } = req.body;

    const result = await pool.query(
      `INSERT INTO customers
       (name, email, phone, address, city, state, gst_number, customer_type, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *`,
      [name, email, phone, address, city, state, gst_number, customer_type, status]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCustomerById = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM customers WHERE cust_id = $1',
      [req.params.id]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name, email, phone, address, city, state,
      gst_number, customer_type, status
    } = req.body;

    await pool.query(
      `UPDATE customers SET
        name=$1, email=$2, phone=$3, address=$4,
        city=$5, state=$6, gst_number=$7,
        customer_type=$8, status=$9
       WHERE cust_id=$10`,
      [name, email, phone, address, city, state, gst_number, customer_type, status, id]
    );

    res.json({ message: 'Customer updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getCustomerByEmail = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT cust_id, name FROM customers WHERE email = $1`,
      [req.params.email]
    );

    if (!result.rows.length) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.checkCustomerExists = async (req, res) => {
  try {
    const { name = '', email = '', phone = '', excludeId = null } = req.query;

    const result = await pool.query(
      `
      SELECT
        EXISTS (
          SELECT 1 FROM customers
          WHERE LOWER(name) = LOWER($1)
          AND ($4::int IS NULL OR cust_id <> $4)
        ) AS name_exists,

        EXISTS (
          SELECT 1 FROM customers
          WHERE LOWER(email) = LOWER($2)
          AND ($4::int IS NULL OR cust_id <> $4)
        ) AS email_exists,

        EXISTS (
          SELECT 1 FROM customers
          WHERE phone = $3
          AND ($4::int IS NULL OR cust_id <> $4)
        ) AS phone_exists
      `,
      [name, email, phone, excludeId]
    );

    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getNextCustomerId = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT COALESCE(MAX(cust_id), 0) + 1 AS next_cust_id FROM customers`
    );

    res.json({ next_cust_id: result.rows[0].next_cust_id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.deleteCustomer = async (req, res) => {
  try {
    const { custId } = req.params;

    const result = await pool.query(
      'DELETE FROM customers WHERE cust_id = $1 RETURNING *',
      [custId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Customer not found' });
    }

    res.json({ message: 'Customer deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
