import mongoose from 'mongoose';
import Employee from '../models/Employee.js';

const departments = ['Engineering', 'Human Resources', 'Design', 'Marketing', 'Sales', 'Finance', 'Operations'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateEmployee(data) {
  const errors = {};
  if (!data.name?.trim() || data.name.trim().length < 2) errors.name = 'Please enter a name with at least 2 characters.';
  if (!data.email?.trim() || !emailPattern.test(data.email.trim())) errors.email = 'Please enter a valid email address.';
  if (!data.phone?.trim() || data.phone.trim().length < 7) errors.phone = 'Please enter a valid phone number.';
  if (!departments.includes(data.department)) errors.department = 'Please select a department.';
  if (!data.designation?.trim()) errors.designation = 'Please enter a designation.';
  if (data.status && !['Active', 'Inactive'].includes(data.status)) errors.status = 'Status must be Active or Inactive.';
  return errors;
}

export async function getEmployees(req, res, next) {
  try {
    const { search = '', department = '' } = req.query;
    const filter = {};
    if (search.trim()) filter.name = { $regex: search.trim(), $options: 'i' };
    if (department && department !== 'All departments') filter.department = department;
    const employees = await Employee.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: employees.length, data: employees });
  } catch (error) { next(error); }
}

export async function createEmployee(req, res, next) {
  try {
    const errors = validateEmployee(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ success: false, message: 'Please check the employee details.', errors });
    const employee = await Employee.create(req.body);
    res.status(201).json({ success: true, message: 'Employee added successfully.', data: employee });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'An employee with this email address already exists.' });
    next(error);
  }
}

export async function updateEmployee(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
    const errors = validateEmployee(req.body);
    if (Object.keys(errors).length) return res.status(400).json({ success: false, message: 'Please check the employee details.', errors });
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found.' });
    res.json({ success: true, message: 'Employee updated successfully.', data: employee });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'An employee with this email address already exists.' });
    next(error);
  }
}

export async function deleteEmployee(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ success: false, message: 'Invalid employee ID.' });
    const employee = await Employee.findByIdAndDelete(req.params.id);
    if (!employee) return res.status(404).json({ success: false, message: 'Employee not found.' });
    res.json({ success: true, message: 'Employee deleted successfully.' });
  } catch (error) { next(error); }
}
