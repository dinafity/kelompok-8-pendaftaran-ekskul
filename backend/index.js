const express = require('express');
const cors = require('cors');
require('dotenv').config();
const db = require('./config/db');
const authRoutes = require('./routes/authRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Sistem Pendaftaran Ekskul Kelompok 8 aktif!' });
});

app.use('/api/auth', authRoutes);

app.get('/api/ekskul', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ekstrakurikuler');
    res.json({ status: 'success', data: rows });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});