import { useEffect, useState } from 'react';
import { FaCalendarCheck, FaCheckCircle, FaHourglassHalf, FaBan, FaPlus, FaEdit, FaTrash } from 'react-icons/fa';
import api, { errorText } from '../services/api.js';

const COLOR = { Pending: 'warning', Confirmed: 'success', Completed: 'primary', Cancelled: 'secondary' };
const empty = { room: '', customer: '', checkInDate: '', checkOutDate: '', numberOfGuests: 1, bookingStatus: 'Pending' };
const day = (d) => new Date(d).toLocaleDateString('en-IN');

export default function Bookings() {
  const [list, setList] = useState(null);
  const [all, setAll] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [status, setStatus] = useState('');
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (type, text) => { setToast({ type, text }); setTimeout(() => setToast(null), 3000); };
  const load = async () => {
    try {
      const [a, b, r, c] = await Promise.all([api.get('/bookings', { params: { status } }), api.get('/bookings'), api.get('/rooms'), api.get('/customers')]);
      setList(a.data); setAll(b.data); setRooms(r.data); setCustomers(c.data);
    } catch (e) { setList([]); notify('danger', errorText(e)); }
  };
  useEffect(() => { load(); }, [status]);

  const openForm = (b) => { setError(''); setForm(b ? { ...b, room: b.room._id, customer: b.customer._id, checkInDate: b.checkInDate.slice(0, 10), checkOutDate: b.checkOutDate.slice(0, 10) } : empty); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    try {
      if (form._id) await api.put(`/bookings/${form._id}`, form); else await api.post('/bookings', form);
      notify('success', form._id ? 'Booking updated' : 'Booking created'); setForm(null); load();
    } catch (err) { setError(errorText(err)); }
  };
  const remove = async () => {
    try { await api.delete(`/bookings/${toDelete._id}`); notify('success', 'Booking deleted'); load(); }
    catch (e) { notify('danger', errorText(e)); }
    setToDelete(null);
  };

  // live estimate shown in the form (the server calculates the real total)
  const room = form && rooms.find((r) => r._id === form.room);
  const nights = form?.checkInDate && form?.checkOutDate ? Math.round((new Date(form.checkOutDate) - new Date(form.checkInDate)) / 864e5) : 0;
  const count = (s) => all.filter((b) => b.bookingStatus === s).length;
  const cards = [['Total bookings', all.length, FaCalendarCheck], ['Confirmed', count('Confirmed'), FaCheckCircle], ['Pending', count('Pending'), FaHourglassHalf], ['Cancelled', count('Cancelled'), FaBan]];

  return (
    <>
      {toast && <div className={`toast-box alert alert-${toast.type}`}>{toast.text}</div>}
      <div className="d-flex align-items-center mb-3">
        <div className="me-auto"><h3 className="mb-0">Booking Management</h3><span className="text-secondary">Create and track room bookings</span></div>
        <button className="btn btn-primary" onClick={() => openForm()}><FaPlus /> New booking</button>
      </div>
      <div className="row g-3 mb-4">
        {cards.map(([label, n, Icon]) => <div key={label} className="col-6 col-lg-3"><div className="stat"><Icon className="stat-icon" /><div>{label}</div><h2>{n}</h2></div></div>)}
      </div>
      <div className="panel mb-3">
        <select className="form-select w-auto" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">All statuses</option>{Object.keys(COLOR).map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      {!list ? <div className="text-center p-5"><div className="spinner-border text-primary" /></div> : (
        <div className="table-responsive panel p-0">
          <table className="table table-hover mb-0 align-middle">
            <thead><tr><th>Customer</th><th>Room</th><th>Check-in</th><th>Check-out</th><th>Guests</th><th>Total</th><th>Status</th><th>Booked on</th><th></th></tr></thead>
            <tbody>
              {list.map((b) => (
                <tr key={b._id}>
                  <td className="fw-bold">{b.customer?.customerName}</td><td>{b.room?.roomNumber} ({b.room?.roomType})</td>
                  <td>{day(b.checkInDate)}</td><td>{day(b.checkOutDate)}</td><td>{b.numberOfGuests}</td>
                  <td>₹{b.totalAmount.toLocaleString('en-IN')}</td>
                  <td><span className={`badge rounded-pill text-bg-${COLOR[b.bookingStatus]}`}>{b.bookingStatus}</span></td>
                  <td>{day(b.bookingDate)}</td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openForm(b)}><FaEdit /> Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(b)}><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <div className="text-center text-secondary p-5"><FaCalendarCheck size={36} /><p className="mt-2 mb-0">No bookings found</p></div>}
        </div>
      )}

      {form && (
        <div className="modal d-block overlay"><div className="modal-dialog modal-dialog-centered">
          <form className="modal-content" onSubmit={save}>
            <div className="modal-header"><h5 className="mb-0">{form._id ? 'Edit booking' : 'New booking'}</h5></div>
            <div className="modal-body row g-3">
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <label className="col-12">Customer
                <select className="form-select" required value={form.customer} onChange={set('customer')}>
                  <option value="">Select customer</option>{customers.map((c) => <option key={c._id} value={c._id}>{c.customerName}</option>)}
                </select></label>
              <label className="col-12">Room
                <select className="form-select" required value={form.room} onChange={set('room')}>
                  <option value="">Select room</option>{rooms.map((r) => <option key={r._id} value={r._id}>{r.roomNumber} - {r.roomType} (₹{r.pricePerNight}/night, {r.capacity} guests)</option>)}
                </select></label>
              <label className="col-6">Check-in<input className="form-control" type="date" required value={form.checkInDate} onChange={set('checkInDate')} /></label>
              <label className="col-6">Check-out<input className="form-control" type="date" required value={form.checkOutDate} onChange={set('checkOutDate')} /></label>
              <label className="col-6">Guests<input className="form-control" type="number" min="1" required value={form.numberOfGuests} onChange={set('numberOfGuests')} /></label>
              <label className="col-6">Status
                <select className="form-select" value={form.bookingStatus} onChange={set('bookingStatus')}>{Object.keys(COLOR).map((s) => <option key={s}>{s}</option>)}</select></label>
              {room && nights > 0 && <div className="col-12 alert alert-info py-2 mb-0">{nights} night(s) × ₹{room.pricePerNight} = <b>₹{(nights * room.pricePerNight).toLocaleString('en-IN')}</b></div>}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn btn-primary">Save booking</button>
            </div>
          </form>
        </div></div>
      )}
      {toDelete && (
        <div className="modal d-block overlay"><div className="modal-dialog modal-dialog-centered"><div className="modal-content p-4">
          <h5>Delete this booking?</h5><p className="text-secondary">This cannot be undone.</p>
          <div className="text-end"><button className="btn btn-light me-2" onClick={() => setToDelete(null)}>Cancel</button><button className="btn btn-danger" onClick={remove}>Delete</button></div>
        </div></div></div>
      )}
    </>
  );
}
