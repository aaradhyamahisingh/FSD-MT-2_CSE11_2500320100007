import Booking from '../models/Booking.js';
import Room from '../models/Room.js';

const notFound = () => Object.assign(new Error('Room not found'), { status: 404 });
// only these fields can be set from the request body
const pick = (b) => Object.fromEntries(Object.entries({
  roomNumber: b.roomNumber, roomType: b.roomType, capacity: b.capacity, status: b.status, pricePerNight: b.pricePerNight
}).filter(([, v]) => v !== undefined));

// POST /api/rooms
export const createRoom = async (req, res) => res.status(201).json(await Room.create(pick(req.body)));

// GET /api/rooms?search=&status=&roomType=
export const getRooms = async (req, res) => {
  const { search, status, roomType } = req.query;
  const filter = {};
  if (status) filter.status = String(status);
  if (roomType) filter.roomType = String(roomType);
  if (search) filter.roomNumber = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  res.json(await Room.find(filter).sort('roomNumber'));
};

// GET /api/rooms/:id
export const getRoom = async (req, res) => {
  const room = await Room.findById(req.params.id);
  if (!room) throw notFound();
  res.json(room);
};

// PUT /api/rooms/:id
export const updateRoom = async (req, res) => {
  const room = await Room.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!room) throw notFound();
  res.json(room);
};

// DELETE /api/rooms/:id
export const deleteRoom = async (req, res) => {
  if (await Booking.exists({ room: req.params.id })) throw Object.assign(new Error('This room has bookings and cannot be deleted'), { status: 400 });
  if (!(await Room.findByIdAndDelete(req.params.id))) throw notFound();
  res.json({ message: 'Room deleted' });
};
