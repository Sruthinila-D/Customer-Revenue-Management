const pool = require('../db');

exports.getInvoices = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM invoices ORDER BY id ASC');
    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getInvoiceById = async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM invoices WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createInvoice = async (req, res) => {
  try {
    const {
      customer_id,
      billing_reason,
      due_date,
      subtotal,
      tax_amount,
      discount,
      total_amount,
      payment_method,
      status
    } = req.body;

    if (!customer_id || !billing_reason) {
      return res.status(400).json({ message: 'Customer and billing reason required' });
    }

    const insertResult = await pool.query(
      `
      INSERT INTO invoices (
  cust_id,
  invoice_date,
  due_date,
  billing_reason,
  subtotal,
  tax_amount,
  discount,
  total_amount,
  paid_amount,
  payment_method,
  status
)
VALUES (
  $1,
  CURRENT_DATE,
  $2,
  $3,
  $4,
  $5,
  $6,
  $7,
  0,
  $8,
  $9
)

      RETURNING invoice_id
      `,
      [
        Number(customer_id),
        due_date,
        billing_reason,
        Number(subtotal),
        Number(tax_amount),
        Number(discount),
        Number(total_amount),
        payment_method,
        status
      ]
    );

    const invoiceId = insertResult.rows[0].invoice_id;
    const invoiceNumber = `INV-${invoiceId.toString().padStart(5, '0')}`;

    await pool.query(
      `UPDATE invoices SET invoice_number = $1 WHERE invoice_id = $2`,
      [invoiceNumber, invoiceId]
    );

    const finalResult = await pool.query(
      `SELECT * FROM invoices WHERE invoice_id = $1`,
      [invoiceId]
    );

    res.status(201).json(finalResult.rows[0]);

  } catch (error) {
    console.error('INVOICE CREATE ERROR:', error);
    res.status(500).json({ error: error.message });
  }
};



exports.markAsPaid = async (req, res) => {
  try {
    const { id } = req.params;

    await pool.query(
      `
      UPDATE invoices
      SET
        status = 'Paid',
        paid_amount = total_amount,
        payment_method = 'UPI'
      WHERE id = $1
      `,
      [id]
    );

    res.json({ message: 'Invoice marked as Paid' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getRecentInvoices = async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        id,
        invoice_number,
        customer_id,
        total_amount,
        status
      FROM invoices
      ORDER BY id DESC
      LIMIT 3
      `
    );

    res.json(result.rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getInvoicesByCustomer = async (req, res) => {
  const { customerId } = req.params;

  try {
    const result = await pool.query(
      `SELECT *
       FROM invoices
       WHERE cust_id = $1
       ORDER BY invoice_date DESC`,
      [customerId]
    );

    res.json(result.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Failed to fetch invoices' });
  }


};

exports.updateInvoice = async (req, res) => {
  try {
    const { id } = req.params;

    const {
      cust_id,
      billing_reason,
      subtotal,
      tax_amount,
      discount,
      total_amount,
      payment_method,
      status
    } = req.body;

    const result = await pool.query(
      `
      UPDATE invoices
      SET
        cust_id = $1,
        billing_reason = $2,
        subtotal = $3,
        tax_amount = $4,
        discount = $5,
        total_amount = $6,
        payment_method = $7,
        status = $8
      WHERE id = $9
      RETURNING *
      `,
      [
        cust_id,
        billing_reason,
        subtotal,
        tax_amount,
        discount,
        total_amount,
        payment_method,
        status,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Invoice not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error('INVOICE UPDATE ERROR:', error);
    res.status(500).json({ error: error.message });
  }
};

exports.getNextInvoiceId = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT COALESCE(MAX(invoice_id), 0) + 1 AS next_invoice_id
      FROM invoices
    `);

    res.json({ next_invoice_id: result.rows[0].next_invoice_id });
  } catch (error) {
    console.error('NEXT INVOICE ID ERROR:', error);
    res.status(500).json({ error: error.message });
  }
};
