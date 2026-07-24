const { getDB } = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'supersecretkey', { expiresIn: '30d' });
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    const db = getDB();
    
    const user = await db.get(`SELECT * FROM users WHERE email = ?`, [email]);
    
    if (user && (await bcrypt.compare(password, user.password))) {
      res.json({
        _id: user.id,
        email: user.email,
        role: user.role,
        token: generateToken(user.id),
      });
    } else {
      res.status(401).json({ error: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.seedAdmin = async () => {
  try {
    const db = getDB();
    const adminExists = await db.get(`SELECT * FROM users WHERE email = ?`, ['admin@cms.com']);
    
    if (!adminExists) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('Password123!', salt);
      
      await db.run(
        `INSERT INTO users (email, password, role) VALUES (?, ?, ?)`,
        ['admin@cms.com', hashedPassword, 'admin']
      );
      console.log('Default Admin Seeded: admin@cms.com / Password123!');
    }
  } catch (error) {
    console.error('Seeding error:', error.message);
  }
};