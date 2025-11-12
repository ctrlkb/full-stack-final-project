import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Product from '../models/Product.js';
import Category from '../models/Category.js';
import User from '../models/User.js';

dotenv.config();

const run = async () => {
  try {
    await connectDB();
    const pc = await Product.countDocuments();
    const cc = await Category.countDocuments();
    const uc = await User.countDocuments();
    console.log('Counts -> products:', pc, 'categories:', cc, 'users:', uc);
    const sample = await Product.find().limit(3).lean();
    console.log('Sample products:', sample.map(p => ({ name: p.name, price: p.price, category: p.category })));
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

run();
