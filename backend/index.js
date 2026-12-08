const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const ekskulRoutes = require('./routes/ekskulRoutes');
const pendaftaranRoutes = require('./routes/pendaftaranRoutes');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'API Sistem Pendaftaran Ekskul Kelompok 8 aktif!' });
});

app.use('/api/auth', authRoutes);
app.use('/api/ekskul', ekskulRoutes);
app.use('/api/pendaftaran', pendaftaranRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`);
});