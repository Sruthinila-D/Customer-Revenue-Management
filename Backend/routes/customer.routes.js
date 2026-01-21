const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customer.controller');

// 🔴 DEBUG (temporary)
console.log('Customer controller:', customerController);

// STATIC routes first
router.get('/next-id', customerController.getNextCustomerId);
router.get('/check', customerController.checkCustomerExists);
router.get('/profile/:email', customerController.getCustomerByEmail);
router.get('/', customerController.getCustomers);

// Dynamic routes last
router.get('/:id', customerController.getCustomerById);
router.post('/', customerController.addCustomer);
router.put('/:id', customerController.updateCustomer);
router.delete('/:custId', customerController.deleteCustomer);

module.exports = router;
