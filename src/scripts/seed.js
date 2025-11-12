import dotenv from 'dotenv';
import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';

dotenv.config();

const seed = async () => {
  try {
    await connectDB();

    console.log('Seeding database...');

    // Sample categories
    const categoriesData = [
      { name: 'Electronics', description: 'Gadgets and devices' },
      { name: 'Books', description: 'Printed and digital books' },
      { name: 'Clothing', description: 'Apparel and accessories' },
    ];

    // Upsert categories
    const categories = [];
    for (const c of categoriesData) {
      const cat = await Category.findOneAndUpdate({ name: c.name }, c, { upsert: true, new: true, setDefaultsOnInsert: true });
      categories.push(cat);
    }

    // Sample products
    const productsData = [
      { name: 'Wireless Headphones', description: 'Noise-cancelling over-ear headphones', price: 99.99, image: null, inStock: true, categoryName: 'Electronics' },
      { name: 'Smartphone', description: 'Latest model smartphone', price: 699.0, image: null, inStock: true, categoryName: 'Electronics' },
      { name: 'Science Fiction Novel', description: 'A popular sci-fi book', price: 14.99, image: null, inStock: true, categoryName: 'Books' },
      { name: 'T-Shirt', description: '100% cotton t-shirt', price: 19.99, image: null, inStock: true, categoryName: 'Clothing' },
    ];

    // Upsert products
    for (const p of productsData) {
      const cat = categories.find((c) => c.name === p.categoryName);
      const payload = {
        name: p.name,
        description: p.description,
        price: p.price,
        inStock: p.inStock,
        category: cat ? cat._id : null,
        image: p.image || null,
      };

      await Product.findOneAndUpdate({ name: p.name }, payload, { upsert: true, new: true, setDefaultsOnInsert: true });
    }

    // Create admin user if not exists
    const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'admin123';

    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(adminPassword, salt);
      const admin = new User({ name: 'Admin', email: adminEmail, password: hashed, role: 'admin' });
      await admin.save();
      console.log(`Created admin user: ${adminEmail} / ${adminPassword}`);
    } else {
      console.log('Admin user already exists:', adminEmail);
    }

    console.log('Seeding complete.');
    process.exit(0);
  } catch (err) {
    console.error('Seeding failed:', err);
    process.exit(1);
  }
};

seed();
