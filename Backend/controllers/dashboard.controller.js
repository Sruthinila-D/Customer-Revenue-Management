const pool = require('../db');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalRevenue = await pool.query(
      "SELECT COALESCE(SUM(total_amount),0) FROM invoices WHERE status = 'Paid'"
    );

    const outstanding = await pool.query(
      "SELECT COALESCE(SUM(total_amount),0) FROM invoices WHERE status = 'Pending'"
    );

    const activeClients = await pool.query(
      "SELECT COUNT(*) FROM customers WHERE status = 'active'"
    );

    res.json({
      totalRevenue: totalRevenue.rows[0].coalesce,
      outstandingBalance: outstanding.rows[0].coalesce,
      activeClients: activeClients.rows[0].count
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
