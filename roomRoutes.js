import { Router } from 'express';
import { createRoom, getRooms, getRoom, updateRoom, deleteRoom } from '../controllers/roomController.js';

const router = Router();
router.route('/').get(getRooms).post(createRoom);
router.route('/:id').get(getRoom).put(updateRoom).delete(deleteRoom);
export default router;
