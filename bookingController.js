import Booking from '../models/Booking.js';
import Room from '../models/Room.js';
import Customer from '../models/Customer.js';

const fail = (status, message) => { throw Object.assign(new Error(message), { status }); };
const populate = (q) => q.populate('room', 'roomNumber roomType pricePerNight capacity').populate('customer', 'customerName email');

// Checks the rules and works out the total. Used by both create and update.
async function prepare(body, id) {
  const { room, customer, checkInDate, checkOutDate, numberOfGuests, bookingStatus } = body;
  const [r, c] = await Promise.all([Room.findById(room), Customer.findById(customer)]);
  if (!r) fail(400, 'Room not found');
  if (!c) fail(400, 'Customer not found');
  const nights = Math.round((new Date(checkOutDate) - new Date(checkInDate)) / 864e5);
  if (!(nights >= 1)) fail(400, 'Check-out must be at least one day after check-in');
  if (numberOfGuests > r.capacity) fail(400, `Room ${r.roomNumber} holds only ${r.capacity} guests`);
  const clash = await Booking.exists({
    _id: { $ne: id }, room, bookingStatus: { $in: ['Pending', 'Confirmed'] },
    checkInDate: { $lt: new Date(checkOutDate) }, checkOutDate: { $gt: new Date(checkInDate) }
  });
  if (clash && ['Pending', 'Confirmed', undefined].includes(bookingStatus)) fail(409, 'Room is already booked for these dates');
  return { room, customer, checkInDate, checkOutDate, numberOfGuests, bookingStatus, totalAmount: nights * r.pricePerNight };
}
const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

// POST /api/bookings
export const createBooking = async (req, res) => {
  const booking = await Booking.create(clean(await prepare(req.body)));
  res.status(201).json(await populate(Booking.findById(booking._id)));
};

// GET /api/bookings?status=
export const getBookings = async (req, res) => {
  const filter = req.query.status ? { bookingStatus: String(req.query.status) } : {};
  res.json(await populate(Booking.find(filter).sort('-bookingDate')));
};

// GET /api/bookings/:id
export const getBooking = async (req, res) => {
  const booking = await populate(Booking.findById(req.params.id));
  if (!booking) fail(404, 'Booking not found');
  res.json(booking);
};

// PUT /api/bookings/:id
export const updateBooking = async (req, res) => {
  const data = clean(await prepare(req.body, req.params.id));
  const booking = await populate(Booking.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true }));
  if (!booking) fail(404, 'Booking not found');
  res.json(booking);
};

// DELETE /api/bookings/:id
export const deleteBooking = async (req, res) => {
  if (!(await Booking.findByIdAndDelete(req.params.id))) fail(404, 'Booking not found');
  res.json({ message: 'Booking deleted' });
};
