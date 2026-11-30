import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Users, UserCheck, UserX, UserPlus, Search, SlidersHorizontal, Pencil, Trash2, ChevronDown, BriefcaseBusiness, Menu, X, RefreshCw, LogOut } from 'lucide-react';
import EmployeeModal from '../components/EmployeeModal.jsx';
import { employeeApi } from '../services/api.js';

const departments = ['All departments', 'Engineering', 'Human Resources', 'Design', 'Marketing', 'Sales', 'Finance', 'Operations'];
const initials = (name = '') => name.split(' ').filter(Boolean).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
const colors = ['avatar-blue', 'avatar-violet', 'avatar-orange', 'avatar-green', 'avatar-pink'];

export default function Dashboard({ user, onLogout }) {
  const isAdmin = user.role === 'Admin'; // sirf Admin ko delete button dikhega
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('All departments');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const loadEmployees = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (search.trim()) params.set('search', search.trim());
      if (department !== 'All departments') params.set('department', department);
      const query = params.toString();
      const result = await employeeApi.getAll(query ? `?${query}` : '');
      setEmployees(result.data);
    } catch (err) {
      setError(err.message || 'Could not load employees. Check that the API is running.');
    } finally { setLoading(false); }
  }, [search, department]);

  useEffect(() => { loadEmployees(); }, [loadEmployees]);
  useEffect(() => {
    if (!notice) return undefined;
    const timeout = setTimeout(() => setNotice(''), 3200);
    return () => clearTimeout(timeout);
  }, [notice]);

  const stats = useMemo(() => ({
    total: employees.length,
    active: employees.filter((employee) => employee.status === 'Active').length,
    inactive: employees.filter((employee) => employee.status === 'Inactive').length
  }), [employees]);

  async function saveEmployee(formData) {
    setSaving(true);
    try {
      if (selectedEmployee) await employeeApi.update(selectedEmployee._id, formData);
      else await employeeApi.create(formData);
      setModalOpen(false);
      setSelectedEmployee(null);
      setNotice(selectedEmployee ? 'Employee details updated.' : 'Employee added to your team.');
      await loadEmployees();
    } catch (err) { setNotice(err.message); }
    finally { setSaving(false); }
  }

  async function deleteEmployee(employee) {
    const confirmed = window.confirm(`Are you sure you want to delete ${employee.name}? This action cannot be undone.`);
    if (!confirmed) return;
    try {
      await employeeApi.remove(employee._id);
      setNotice(`${employee.name} has been removed.`);
      await loadEmployees();
    } catch (err) { setNotice(err.message); }
  }

  function openAddModal() { setSelectedEmployee(null); setModalOpen(true); }
  function openEditModal(employee) { setSelectedEmployee(employee); setModalOpen(true); }

  return <div className="app-shell">
    <aside className={`sidebar ${mobileMenuOpen ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><BriefcaseBusiness size={19} strokeWidth={2.3} /></div><span>people<span className="brand-accent">desk</span></span><button className="mobile-close" onClick={() => setMobileMenuOpen(false)}><X size={19} /></button></div>
      <div className="workspace-label">WORKSPACE</div>
      <button className="nav-item nav-active"><Users size={18} /><span>Employees</span><span className="nav-count">{employees.length}</span></button>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">?</div><strong>Need a hand?</strong><p>Keep your team information organised in one place.</p></div><div className="profile"><div className="profile-avatar">{initials(user.name)}</div><div><strong>{user.name}</strong><span>{user.role}</span></div><button className="action-button profile-chevron" title="Log out" aria-label="Log out" onClick={onLogout}><LogOut size={16} /></button></div></div>
    </aside>
    {mobileMenuOpen && <button className="mobile-scrim" aria-label="Close menu" onClick={() => setMobileMenuOpen(false)} />}
    <main className="main-content">
      <header className="topbar"><button className="mobile-menu" onClick={() => setMobileMenuOpen(true)} aria-label="Open menu"><Menu size={20} /></button><div className="breadcrumb">Workspace <span>/</span> <strong>Employees</strong></div><div className="topbar-right"><span className="today-label">TEAM DIRECTORY</span><div className="top-avatar">{initials(user.name)}</div></div></header>
      <div className="page-wrap">
        <div className="page-heading"><div><div className="eyebrow">PEOPLE &amp; CULTURE</div><h1>Employee directory</h1><p>A clear view of the people who make your team work.</p></div><button className="button button-primary add-button" onClick={openAddModal}><UserPlus size={17} /> Add employee</button></div>
        {error && <div className="error-banner"><span>{error}</span><button onClick={loadEmployees}><RefreshCw size={15} /> Try again</button></div>}
        <section className="stats-grid" aria-label="Employee summary">
          <article className="stat-card"><div className="stat-top"><span>Total employees</span><div className="stat-icon icon-blue"><Users size={18} /></div></div><strong>{loading ? '—' : stats.total}</strong><small>People in your directory</small></article>
          <article className="stat-card"><div className="stat-top"><span>Active employees</span><div className="stat-icon icon-green"><UserCheck size={18} /></div></div><strong>{loading ? '—' : stats.active}</strong><small>Currently active</small></article>
          <article className="stat-card"><div className="stat-top"><span>Inactive employees</span><div className="stat-icon icon-amber"><UserX size={18} /></div></div><strong>{loading ? '—' : stats.inactive}</strong><small>Not currently active</small></article>
        </section>
        <section className="directory-card">
          <div className="directory-heading"><div><h2>All employees</h2><p>Manage your employee records and details.</p></div><span className="record-count">{employees.length} {employees.length === 1 ? 'record' : 'records'}</span></div>
          <div className="toolbar"><label className="search-box"><Search size={17} /><input aria-label="Search employees by name" placeholder="Search by employee name..." value={search} onChange={(event) => setSearch(event.target.value)} /></label><label className="filter-box"><SlidersHorizontal size={16} /><select aria-label="Filter by department" value={department} onChange={(event) => setDepartment(event.target.value)}>{departments.map((item) => <option key={item}>{item}</option>)}</select><ChevronDown size={14} /></label></div>
          <div className="table-wrap"><table><thead><tr><th>EMPLOYEE</th><th>DEPARTMENT</th><th>DESIGNATION</th><th>STATUS</th><th className="actions-heading">ACTIONS</th></tr></thead><tbody>
            {loading ? <tr><td colSpan="5"><div className="loading-state"><span className="spinner" /> Loading employee records...</div></td></tr> : employees.length === 0 ? <tr><td colSpan="5"><div className="empty-state"><div className="empty-icon"><Users size={24} /></div><strong>{search || department !== 'All departments' ? 'No matching employees' : 'Your directory is empty'}</strong><p>{search || department !== 'All departments' ? 'Try changing your search or department filter.' : 'Add your first employee to start building your team directory.'}</p>{!search && department === 'All departments' && <button className="button button-primary" onClick={openAddModal}><UserPlus size={16} /> Add first employee</button>}</div></td></tr> : employees.map((employee, index) => <tr key={employee._id}><td><div className="employee-cell"><div className={`employee-avatar ${colors[index % colors.length]}`}>{initials(employee.name)}</div><div><strong>{employee.name}</strong><span>{employee.email}</span></div></div></td><td><span className="department-label">{employee.department}</span></td><td className="designation-cell">{employee.designation}</td><td><span className={`status-pill ${employee.status === 'Active' ? 'status-active' : 'status-inactive'}`}><i />{employee.status}</span></td><td><div className="row-actions"><button className="action-button" title="Edit employee" aria-label={`Edit ${employee.name}`} onClick={() => openEditModal(employee)}><Pencil size={16} /></button>{isAdmin && <button className="action-button action-delete" title="Delete employee" aria-label={`Delete ${employee.name}`} onClick={() => deleteEmployee(employee)}><Trash2 size={16} /></button>}</div></td></tr>)}
          </tbody></table></div>
          <div className="table-footer"><span>Showing {loading ? '—' : employees.length} employees</span><span><i className="live-dot" /> Connected to your directory</span></div>
        </section>
        <footer className="page-footer">PeopleDesk <span>·</span> A simple way to look after your team.</footer>
      </div>
    </main>
    {notice && <div className="toast" role="status">{notice}</div>}
    {modalOpen && <EmployeeModal employee={selectedEmployee} onClose={() => { setModalOpen(false); setSelectedEmployee(null); }} onSave={saveEmployee} saving={saving} />}
  </div>;
}
