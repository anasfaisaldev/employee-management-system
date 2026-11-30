import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

// Login karne wale users (Admin / Employee). Ye "employee records" se alag collection hai.
const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true, minlength: [2, 'Name must contain at least 2 characters'] },
  email: {
    type: String,
    required: [true, 'Email address is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please enter a valid email address']
  },
  // select:false => query me password default se nahi aata (galti se bhi response me leak nahi hoga)
  password: { type: String, required: [true, 'Password is required'], minlength: [6, 'Password must be at least 6 characters'], select: false },
  role: { type: String, enum: ['Admin', 'Employee'], default: 'Employee' }
}, { timestamps: true });

// Save se pehle password hash karo. Plain password database me kabhi store nahi hota.
userSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 10);
});

// Login ke waqt plain password ko stored hash se compare karta hai
userSchema.methods.matchPassword = function (plainPassword) {
  return bcrypt.compare(plainPassword, this.password);
};

export default mongoose.model('User', userSchema);
