import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import User from '../models/User.js';
import { generateToken } from '../utils/auth.js';

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const email = process.env.TOKEN_EMAIL || process.argv[2] || 'admin@example.com';
    const user = await User.findOne({ email });
    if (!user) {
      console.error('No user found with email:', email);
      process.exit(1);
    }

    const token = generateToken(user);
    console.log('JWT for', email, ':');
    console.log(token);
    process.exit(0);
  } catch (err) {
    console.error('Error generating token:', err);
    process.exit(1);
  }
};

run();
