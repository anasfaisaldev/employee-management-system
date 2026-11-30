import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Token ke andar sirf id aur role rakhte hain, password kabhi nahi
function signToken(user) {
  return jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '1d' });
}
const publicUser = (user) => ({ id: user._id, name: user.name, email: user.email, role: user.role });

// POST /api/auth/login  (public)
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    // Email ya password galat: same message, taake attacker ko pata na chale ke email exist karti hai
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }
    res.json({ success: true, message: 'Logged in successfully.', data: { token: signToken(user), user: publicUser(user) } });
  } catch (error) { next(error); }
}

// GET /api/auth/me  (logged-in) - page refresh pe token se user wapas milta hai
export function me(req, res) {
  res.json({ success: true, data: { user: publicUser(req.user) } });
}

// POST /api/auth/register  (sirf Admin) - naya login user banata hai
export async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.body;
    const errors = {};
    if (typeof name !== 'string' || name.trim().length < 2) errors.name = 'Please enter a name with at least 2 characters.';
    if (typeof email !== 'string' || !emailPattern.test(email.trim())) errors.email = 'Please enter a valid email address.';
    if (typeof password !== 'string' || password.length < 6) errors.password = 'Password must be at least 6 characters.';
    if (role && !['Admin', 'Employee'].includes(role)) errors.role = 'Role must be Admin or Employee.';
    if (Object.keys(errors).length) return res.status(400).json({ success: false, message: 'Please check the user details.', errors });

    const user = await User.create({ name, email, password, role: role || 'Employee' });
    res.status(201).json({ success: true, message: 'User created successfully.', data: { user: publicUser(user) } });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ success: false, message: 'A user with this email address already exists.' });
    next(error);
  }
}
