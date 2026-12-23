import { useEffect, useState } from 'react';
import { FaUsers, FaIdCard, FaPassport, FaCar, FaPlus, FaEdit, FaTrash, FaSearch } from 'react-icons/fa';
import api, { errorText } from '../services/api.js';

const PROOFS = ['Aadhaar', 'Passport', 'Driving Licence'];
const today = () => new Date().toISOString().slice(0, 10);
const empty = () => ({ customerName: '', email: '', address: '', idProofType: 'Aadhaar', registrationDate: today() });

export default function Customers() {
  const [list, setList] = useState(null);     // filtered list for the table
  const [all, setAll] = useState([]);         // full list for the statistic cards
  const [filters, setFilters] = useState({ search: '', idProofType: '' });
  const [form, setForm] = useState(null);     // null = closed
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [toast, setToast] = useState(null);

  const notify = (type, text) => { setToast({ type, text }); setTimeout(() => setToast(null), 3000); };
  const load = async () => {
    try {
      const [a, b] = await Promise.all([api.get('/customers', { params: filters }), api.get('/customers')]);
      setList(a.data); setAll(b.data);
    } catch (e) { setList([]); notify('danger', errorText(e)); }
  };
  useEffect(() => { load(); }, [filters]);

  const openForm = (c) => { setError(''); setForm(c ? { ...c, registrationDate: c.registrationDate.slice(0, 10) } : empty()); };
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const save = async (e) => {
    e.preventDefault();
    try {
      if (form._id) await api.put(`/customers/${form._id}`, form); else await api.post('/customers', form);
      notify('success', form._id ? 'Customer updated' : 'Customer added'); setForm(null); load();
    } catch (err) { setError(errorText(err)); }
  };
  const remove = async () => {
    try { await api.delete(`/customers/${toDelete._id}`); notify('success', 'Customer deleted'); load(); }
    catch (e) { notify('danger', errorText(e)); }
    setToDelete(null);
  };
  const count = (t) => all.filter((c) => c.idProofType === t).length;
  const cards = [['Total customers', all.length, FaUsers], ['Aadhaar', count('Aadhaar'), FaIdCard], ['Passport', count('Passport'), FaPassport], ['Driving Licence', count('Driving Licence'), FaCar]];
  const setF = (k) => (e) => setFilters({ ...filters, [k]: e.target.value });

  return (
    <>
      {toast && <div className={`toast-box alert alert-${toast.type}`}>{toast.text}</div>}
      <div className="d-flex align-items-center mb-3">
        <div className="me-auto"><h3 className="mb-0">Customer Management</h3><span className="text-secondary">Register and manage hotel guests</span></div>
        <button className="btn btn-primary" onClick={() => openForm()}><FaPlus /> Add customer</button>
      </div>

      <div className="row g-3 mb-4">
        {cards.map(([label, n, Icon]) => (
          <div key={label} className="col-6 col-lg-3"><div className="stat"><Icon className="stat-icon" /><div>{label}</div><h2>{n}</h2></div></div>
        ))}
      </div>

      <div className="panel d-flex flex-wrap gap-2 mb-3">
        <div className="input-group w-auto flex-grow-1"><span className="input-group-text"><FaSearch /></span>
          <input className="form-control" placeholder="Search name or email" value={filters.search} onChange={setF('search')} /></div>
        <select className="form-select w-auto" value={filters.idProofType} onChange={setF('idProofType')}>
          <option value="">All ID proofs</option>{PROOFS.map((p) => <option key={p}>{p}</option>)}
        </select>
      </div>

      {!list ? <div className="text-center p-5"><div className="spinner-border text-primary" /></div> : (
        <div className="table-responsive panel p-0">
          <table className="table table-hover mb-0 align-middle">
            <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>ID proof</th><th>Registered</th><th></th></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id}>
                  <td className="fw-bold">{c.customerName}</td><td>{c.email}</td><td>{c.address}</td>
                  <td><span className="badge rounded-pill text-bg-info">{c.idProofType}</span></td>
                  <td className="text-nowrap">{new Date(c.registrationDate).toLocaleDateString('en-IN')}</td>
                  <td className="text-end text-nowrap">
                    <button className="btn btn-sm btn-outline-primary me-1" onClick={() => openForm(c)}><FaEdit /> Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => setToDelete(c)}><FaTrash /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <div className="text-center text-secondary p-5"><FaUsers size={36} /><p className="mt-2 mb-0">No customers found</p></div>}
        </div>
      )}

      {form && (
        <div className="modal d-block overlay"><div className="modal-dialog modal-dialog-centered">
          <form className="modal-content" onSubmit={save}>
            <div className="modal-header"><h5 className="mb-0">{form._id ? 'Edit customer' : 'Add customer'}</h5></div>
            <div className="modal-body row g-3">
              {error && <div className="alert alert-danger py-2">{error}</div>}
              <label className="col-12">Customer name<input className="form-control" required value={form.customerName} onChange={set('customerName')} /></label>
              <label className="col-12">Email<input className="form-control" type="email" required value={form.email} onChange={set('email')} /></label>
              <label className="col-12">Address<textarea className="form-control" rows="2" required value={form.address} onChange={set('address')} /></label>
              <label className="col-6">ID proof type
                <select className="form-select" value={form.idProofType} onChange={set('idProofType')}>{PROOFS.map((p) => <option key={p}>{p}</option>)}</select></label>
              <label className="col-6">Registration date<input className="form-control" type="date" required value={form.registrationDate} onChange={set('registrationDate')} /></label>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-light" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn btn-primary">Save customer</button>
            </div>
          </form>
        </div></div>
      )}
      {toDelete && (
        <div className="modal d-block overlay"><div className="modal-dialog modal-dialog-centered"><div className="modal-content p-4">
          <h5>Delete {toDelete.customerName}?</h5><p className="text-secondary">This cannot be undone.</p>
          <div className="text-end"><button className="btn btn-light me-2" onClick={() => setToDelete(null)}>Cancel</button><button className="btn btn-danger" onClick={remove}>Delete</button></div>
        </div></div></div>
      )}
    </>
  );
}
