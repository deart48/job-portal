const { pool, testConnection } = require('../config/database');
const bcrypt = require('bcryptjs');

const createAdmin = async () => {
  try {
    const connected = await testConnection();
    if (!connected) process.exit(1);

    const email = 'admin@example.com';
    const password = 'admin123';
    const username = 'SuperAdmin';
    const role = 'admin';

    const [rows] = await pool.query('SELECT * FROM User WHERE email = ?', [email]);
    if (rows.length > 0) {
      console.log('Admin user already exists.');
      process.exit(0);
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    await pool.query(
      `INSERT INTO User (username, email, password_hash, role, status)
       VALUES (?, ?, ?, ?, 'active')`,
      [username, email, password_hash, role]
    );

    console.log(`Admin user created successfully.\nEmail: ${email}\nPassword: ${password}`);
    process.exit(0);

  } catch (error) {
    console.error('Error creating admin:', error);
    process.exit(1);
  }
};

createAdmin();
