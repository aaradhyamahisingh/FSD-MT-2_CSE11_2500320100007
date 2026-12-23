import { Router } from 'express';
import { createCustomer, getCustomers, getCustomer, updateCustomer, deleteCustomer } from '../controllers/customerController.js';

const router = Router();
router.route('/').get(getCustomers).post(createCustomer);
router.route('/:id').get(getCustomer).put(updateCustomer).delete(deleteCustomer);
export default router;
