require('dotenv').config();  
const express = require('express');
const cors = require('cors');


const customerRoutes = require('./routes/customer.routes');
const loginRoutes = require('./routes/login.routes');
const invoiceRoutes = require('./routes/invoice.routes');
const paymentRoutes = require('./routes/payment.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const authRoutes = require('./routes/auth.routes');
const ticketRoutes = require('./routes/ticket.routes');



const app = express();
app.use(cors());
app.use(express.json());

app.use('/auth', authRoutes);

app.use('/customers', customerRoutes);
app.use('/invoices', invoiceRoutes);
app.use('/payments', paymentRoutes);
app.use('/dashboard', dashboardRoutes);
app.use('/tickets', ticketRoutes);

app.listen(3000, () => {
  console.log('🚀 Backend running on http://localhost:3000');
});
