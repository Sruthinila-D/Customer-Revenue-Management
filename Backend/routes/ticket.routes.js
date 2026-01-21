const express = require('express');
const router = express.Router();
const pool = require('../db');

/**
 * CREATE TICKET (Customer)
 */
router.post('/', async (req, res) => {
  console.log('TICKET BODY:', req.body);
  const { customer_id, subject, description } = req.body;

  try {
    const result = await pool.query(
      `
      INSERT INTO tickets (customer_id, subject, description, status)
      VALUES ($1, $2, $3, 'Open')
      RETURNING *
      `,
      [customer_id, subject, description]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to create ticket' });
  }
});

/**
 * GET TICKETS BY CUSTOMER
 */
router.get('/customer/:customerId', async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT *
      FROM tickets
      WHERE customer_id = $1
      ORDER BY created_at DESC
      `,
      [req.params.customerId]
    );

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch tickets' });
  }
});

/**
 * GET SINGLE TICKET
 */
router.get('/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `
      SELECT
        t.*,
        r.response AS employee_response,
        r.responded_at
      FROM tickets t
      LEFT JOIN ticket_responses r
        ON t.id = r.ticket_id
      WHERE t.id = $1
      `,
      [req.params.id]
    );

    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch ticket' });
  }
});

/**
 * GET ALL TICKETS (EMPLOYEE)
 */
router.get('/', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT
        t.id,
        t.subject,
        t.description,
        t.status,
        t.created_at,
        c.name AS customer_name
      FROM tickets t
      JOIN customers c ON c.id = t.customer_id
      ORDER BY t.created_at DESC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to fetch tickets' });
  }
});

/**
 * SOLVE TICKET
 */
router.post('/:id/solve', async (req, res) => {
  const { id } = req.params;
  const { response } = req.body;

  try {
    await pool.query(
      `
      INSERT INTO ticket_responses (ticket_id, response)
      VALUES ($1, $2)
      `,
      [id, response]
    );

    await pool.query(
      `
      UPDATE tickets
      SET status = 'Solved',
          solved_at = NOW()
      WHERE id = $1
      `,
      [id]
    );

    res.json({ message: 'Ticket solved' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Failed to solve ticket' });
  }
});

module.exports = router;
