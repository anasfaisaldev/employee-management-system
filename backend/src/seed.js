// Pehle users banane ke liye:  npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';

const users = [
  { name: 'Admin User', email: 'admin@example.com', password: 'Admin@123', role: 'Admin' },
  { name: 'Employee User', email: 'employee@example.com', password: 'Employee@123', role: 'Employee' }
];

await mongoose.connect(process.env.MONGODB_URI);
for (const data of users) {
  if (await User.findOne({ email: data.email })) { console.log(`${data.email} already exists`); continue; }
  await User.create(data); // pre-save hook password hash kar deta hai
  console.log(`Created ${data.role}: ${data.email}`);
}
await mongoose.disconnect();
