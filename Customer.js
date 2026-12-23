import mongoose from 'mongoose';

// One document = one hotel customer
const customerSchema = new mongoose.Schema({
  customerName: { type: String, required: [true, 'Customer name is required'], trim: true, minlength: [2, 'Name is too short'] },
  email: { type: String, required: [true, 'Email is required'], unique: true, lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Enter a valid email'] },
  address: { type: String, required: [true, 'Address is required'], trim: true },
  idProofType: { type: String, required: true, enum: { values: ['Aadhaar', 'Passport', 'Driving Licence'], message: 'Invalid ID proof type' } },
  registrationDate: { type: Date, default: Date.now }
}, { timestamps: true });

export default mongoose.model('Customer', customerSchema);
