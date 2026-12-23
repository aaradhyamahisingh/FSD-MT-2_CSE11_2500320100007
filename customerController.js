import Booking from '../models/Booking.js';
import Customer from '../models/Customer.js';

const notFound = () => Object.assign(new Error('Customer not found'), { status: 404 });
// only these fields can be set from the request body
const pick = (b) => Object.fromEntries(Object.entries({
  customerName: b.customerName, email: b.email, address: b.address, idProofType: b.idProofType, registrationDate: b.registrationDate || undefined
}).filter(([, v]) => v !== undefined));

// POST /api/customers
export const createCustomer = async (req, res) => res.status(201).json(await Customer.create(pick(req.body)));

// GET /api/customers?search=&idProofType=
export const getCustomers = async (req, res) => {
  const { search, idProofType } = req.query;
  const filter = {};
  if (idProofType) filter.idProofType = String(idProofType);
  if (search) {
    const text = new RegExp(String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ customerName: text }, { email: text }];
  }
  res.json(await Customer.find(filter).sort('-registrationDate'));
};

// GET /api/customers/:id
export const getCustomer = async (req, res) => {
  const customer = await Customer.findById(req.params.id);
  if (!customer) throw notFound();
  res.json(customer);
};

// PUT /api/customers/:id
export const updateCustomer = async (req, res) => {
  const customer = await Customer.findByIdAndUpdate(req.params.id, pick(req.body), { new: true, runValidators: true });
  if (!customer) throw notFound();
  res.json(customer);
};

// DELETE /api/customers/:id
export const deleteCustomer = async (req, res) => {
  if (await Booking.exists({ customer: req.params.id })) throw Object.assign(new Error('This customer has bookings and cannot be deleted'), { status: 400 });
  if (!(await Customer.findByIdAndDelete(req.params.id))) throw notFound();
  res.json({ message: 'Customer deleted' });
};
