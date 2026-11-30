import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const departments = ['Engineering', 'Human Resources', 'Design', 'Marketing', 'Sales', 'Finance', 'Operations'];
const emptyEmployee = { name: '', email: '', phone: '', department: '', designation: '', status: 'Active' };

export default function EmployeeModal({ employee, onClose, onSave, saving }) {
  const [form, setForm] = useState(emptyEmployee);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    setForm(employee ? { ...emptyEmployee, ...employee } : emptyEmployee);
    setErrors({});
  }, [employee]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: '' }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (form.name.trim().length < 2) nextErrors.name = 'Enter at least 2 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) nextErrors.email = 'Enter a valid email.';
    if (form.phone.trim().length < 7) nextErrors.phone = 'Enter a valid phone number.';
    if (!form.department) nextErrors.department = 'Choose a department.';
    if (!form.designation.trim()) nextErrors.designation = 'Enter a designation.';
    if (Object.keys(nextErrors).length) return setErrors(nextErrors);
    onSave({ ...form, name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), designation: form.designation.trim() });
  }

  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
    <section className="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-heading"><div><span className="eyebrow">EMPLOYEE DETAILS</span><h2 id="modal-title">{employee ? 'Edit employee' : 'Add a new employee'}</h2><p>Fill in the details below to keep your team records up to date.</p></div><button className="icon-button" onClick={onClose} aria-label="Close"><X size={19} /></button></div>
      <form onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <label className="field"><span>Full name <b>*</b></span><input name="name" value={form.name} onChange={updateField} placeholder="e.g. Ayesha Khan" />{errors.name && <small>{errors.name}</small>}</label>
          <label className="field"><span>Email address <b>*</b></span><input name="email" type="email" value={form.email} onChange={updateField} placeholder="name@company.com" />{errors.email && <small>{errors.email}</small>}</label>
          <label className="field"><span>Phone number <b>*</b></span><input name="phone" value={form.phone} onChange={updateField} placeholder="+92 300 1234567" />{errors.phone && <small>{errors.phone}</small>}</label>
          <label className="field"><span>Department <b>*</b></span><select name="department" value={form.department} onChange={updateField}><option value="">Select department</option>{departments.map((department) => <option key={department}>{department}</option>)}</select>{errors.department && <small>{errors.department}</small>}</label>
          <label className="field"><span>Designation <b>*</b></span><input name="designation" value={form.designation} onChange={updateField} placeholder="e.g. Frontend Developer" />{errors.designation && <small>{errors.designation}</small>}</label>
          <label className="field"><span>Employment status</span><select name="status" value={form.status} onChange={updateField}><option>Active</option><option>Inactive</option></select></label>
        </div>
        <div className="modal-actions"><button type="button" className="button button-light" onClick={onClose}>Cancel</button><button type="submit" className="button button-primary" disabled={saving}>{saving ? 'Saving...' : employee ? 'Save changes' : 'Add employee'}</button></div>
      </form>
    </section>
  </div>;
}
