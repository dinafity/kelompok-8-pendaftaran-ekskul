const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', async (req, res) => {
  const { nama, nis, password, role } = req.body;

  if (!nama || !nis || !password) {
    return res.status(400).json({ status: 'error', message: 'Nama, NIS, dan password wajib diisi!' });
  }

  try {
    const [existing] = await db.query('SELECT id FROM users WHERE nis = ?', [nis]);
    if (existing.length > 0) {
      return res.status(400).json({ status: 'error', message: 'NIS sudah terdaftar!' });
    }

    // Acak password sebelum masuk database
    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'siswa';

    const [result] = await db.query(
      'INSERT INTO users (nama, nis, password, role) VALUES (?, ?, ?, ?)',
      [nama, nis, hashedPassword, userRole]
    );

    res.status(201).json({
      status: 'success',
      message: 'Registrasi berhasil!',
      data: { id: result.insertId, nama, nis, role: userRole }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/login', async (req, res) => {
  const { nis, password } = req.body;

  if (!nis || !password) {
    return res.status(400).json({ status: 'error', message: 'NIS dan password wajib diisi!' });
  }

  try {
    const [rows] = await db.query('SELECT * FROM users WHERE nis = ?', [nis]);
    if (rows.length === 0) {
      return res.status(401).json({ status: 'error', message: 'NIS tidak ditemukan!' });
    }

    const user = rows[0];
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ status: 'error', message: 'Password salah!' });
    }

    const token = jwt.sign(
      { id: user.id, nama: user.nama, nis: user.nis, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      status: 'success',
      message: 'Login berhasil!',
      token,
      user: {
        id: user.id,
        nama: user.nama,
        nis: user.nis,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/me', verifyToken, (req, res) => {
  res.json({
    status: 'success',
    user: req.user
  });
});

module.exports = router;