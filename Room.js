import mongoose from 'mongoose';

// One document = one hotel room
const roomSchema = new mongoose.Schema({
  roomNumber: { type: String, required: [true, 'Room number is required'], unique: true, trim: true },
  roomType: { type: String, required: true, enum: { values: ['Single', 'Double', 'Deluxe', 'Suite'], message: 'Invalid room type' } },
  capacity: { type: Number, required: true, min: [1, 'Capacity must be at least 1'], max: [10, 'Capacity cannot exceed 10'] },
  status: { type: String, enum: { values: ['Available', 'Booked', 'Maintenance'], message: 'Invalid status' }, default: 'Available' },
  pricePerNight: { type: Number, required: true, min: [0, 'Price cannot be negative'] }
}, { timestamps: true });
roomSchema.index({ status: 1 });

export default mongoose.model('Room', roomSchema);
