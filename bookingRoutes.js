import { Router } from 'express';
import { createBooking, getBookings, getBooking, updateBooking, deleteBooking } from '../controllers/bookingController.js';

const router = Router();
router.route('/').get(getBookings).post(createBooking);
router.route('/:id').get(getBooking).put(updateBooking).delete(deleteBooking);
export default router;
