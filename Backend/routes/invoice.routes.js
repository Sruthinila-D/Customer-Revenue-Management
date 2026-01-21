const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoice.controller');


router.get('/', invoiceController.getInvoices);
router.get('/recent', invoiceController.getRecentInvoices);
router.get('/next-invoice-id', invoiceController.getNextInvoiceId);

router.get('/:id', invoiceController.getInvoiceById);
router.post('/', invoiceController.createInvoice);
router.put('/:id/pay', invoiceController.markAsPaid);
router.get('/customer/:customerId', invoiceController.getInvoicesByCustomer);
router.put('/:id', invoiceController.updateInvoice);

module.exports = router;
