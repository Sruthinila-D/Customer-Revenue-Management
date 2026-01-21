const pool = require('../db');

// GET all payments
exports.getPayments = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM payments ORDER BY id ASC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// GET payment by ID (VIEW)
exports.getPaymentById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM payments WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


exports.markPaymentAsPaid = async (req, res) => {
  try {
    const { id } = req.params;
    const paymentResult = await pool.query(
      `
      UPDATE payments
      SET
        status = 'Paid',
        updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
      `,
      [id]
    );

    if (paymentResult.rows.length === 0) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const payment = paymentResult.rows[0];
    await pool.query(
      `
      UPDATE invoices
      SET paid_amount = COALESCE((
        SELECT SUM(amount)
        FROM payments
        WHERE invoice_id = $1
          AND status = 'Paid'
      ), 0)
      WHERE id = $1
      `,
      [payment.invoice_id]
    );

    res.json({ message: 'Payment marked as Paid' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

