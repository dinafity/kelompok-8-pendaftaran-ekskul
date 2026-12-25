const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const ekskulRoutes = require('./routes/ekskulRoutes');
const pendaftaranRoutes = require('./routes/pendaftaranRoutes');

const app = express();

const allowedOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.length === 0 || allowedOrigins.includes(origin.replace(/\/$/, ''))) {
        return callback(null, true);
      }
      return callback(new Error(`Origin ${origin} tidak diizinkan oleh CORS`));
    }
  })
);

app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Sistem Pendaftaran Ekskul Kelompok 8 aktif!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/ekskul', ekskulRoutes);
app.use('/api/pendaftaran', pendaftaranRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server berjalan di port ${PORT}`);
});