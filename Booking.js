import mongoose from 'mongoose';

// One document = one room booking by one customer
const bookingSchema = new mongoose.Schema({
  room: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: [true, 'Room is required'] },
  customer: { type: mongoose.Schema.Types.ObjectId, ref: 'Customer', required: [true, 'Customer is required'] },
  checkInDate: { type: Date, required: [true, 'Check-in date is required'] },
  checkOutDate: { type: Date, required: [true, 'Check-out date is required'] },
  numberOfGuests: { type: Number, required: true, min: [1, 'At least 1 guest is required'] },
  totalAmount: { type: Number, min: 0 },   // calculated by the server
  bookingStatus: { type: String, enum: { values: ['Pending', 'Confirmed', 'Cancelled', 'Completed'], message: 'Invalid booking status' }, default: 'Pending' },
  bookingDate: { type: Date, default: Date.now }
}, { timestamps: true });
bookingSchema.index({ room: 1, checkInDate: 1 });

export default mongoose.model('Booking', bookingSchema);
