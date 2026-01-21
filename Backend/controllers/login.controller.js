const pool = require('../db');

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await pool.query(
      `
      SELECT id, name, email, role, customer_id
      FROM login
      WHERE email = $1 AND password = $2
      `,
      [email, password]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }
 const user = result.rows[0];

    res.json({
      token: 'dummy-token-for-now',
      role: user.role,
      name: user.name,
      email: user.email,          // ✅ ADD THIS
      customer_id: user.customer_id // ✅ ADD THIS
    });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
