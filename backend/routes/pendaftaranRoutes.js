const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.post('/', verifyToken, async (req, res) => {
  const { ekskul_id, alasan } = req.body;
  const user_id = req.user.id;

  if (!ekskul_id) {
    return res.status(400).json({ status: 'error', message: 'Pilih ekstrakurikuler terlebih dahulu!' });
  }

  try {
    const [ekskul] = await db.query('SELECT * FROM ekstrakurikuler WHERE id = ?', [ekskul_id]);
    if (ekskul.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Ekstrakurikuler tidak ditemukan!' });
    }

    const [sudahDaftar] = await db.query(
      'SELECT id FROM pendaftaran WHERE user_id = ? AND ekskul_id = ?',
      [user_id, ekskul_id]
    );
    if (sudahDaftar.length > 0) {
      return res.status(400).json({
        status: 'error',
        message: 'Kamu sudah pernah mendaftar di ekstrakurikuler ini!'
      });
    }

    const [diterima] = await db.query(
      "SELECT COUNT(*) AS total FROM pendaftaran WHERE ekskul_id = ? AND status = 'diterima'",
      [ekskul_id]
    );
    if (Number(diterima[0].total) >= Number(ekskul[0].kuota)) {
      return res.status(400).json({
        status: 'error',
        message: 'Maaf, kuota ekstrakurikuler ini sudah penuh!'
      });
    }

    const [result] = await db.query(
      'INSERT INTO pendaftaran (user_id, ekskul_id, alasan) VALUES (?, ?, ?)',
      [user_id, ekskul_id, alasan || '']
    );

    res.status(201).json({
      status: 'success',
      message: 'Pendaftaran berhasil dikirim! Menunggu persetujuan admin.',
      data: {
        id: result.insertId,
        user_id,
        ekskul_id,
        alasan: alasan || '',
        status: 'pending'
      }
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({
        status: 'error',
        message: 'Kamu sudah pernah mendaftar di ekstrakurikuler ini!'
      });
    }
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/saya', verifyToken, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.id, p.ekskul_id, e.nama_ekskul, e.jadwal, e.pembina, p.alasan, p.status, p.tanggal_daftar
       FROM pendaftaran p
       JOIN ekstrakurikuler e ON p.ekskul_id = e.id
       WHERE p.user_id = ?
       ORDER BY p.tanggal_daftar DESC`,
      [req.user.id]
    );
    res.json({ status: 'success', data: rows });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/', verifyToken, isAdmin, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.id, p.ekskul_id, u.nama AS nama_siswa, u.nis, e.nama_ekskul, e.kuota, p.alasan, p.status, p.tanggal_daftar
       FROM pendaftaran p
       JOIN users u ON p.user_id = u.id
       JOIN ekstrakurikuler e ON p.ekskul_id = e.id
       ORDER BY p.tanggal_daftar DESC`
    );
    res.json({ status: 'success', data: rows });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  const { status } = req.body;
  const statusValid = ['pending', 'diterima', 'ditolak'];

  if (!status || !statusValid.includes(status)) {
    return res.status(400).json({
      status: 'error',
      message: 'Status tidak valid! Gunakan: pending, diterima, atau ditolak.'
    });
  }

  try {
    const [existing] = await db.query(
      `SELECT p.id, p.ekskul_id, p.status, e.nama_ekskul, e.kuota
       FROM pendaftaran p
       JOIN ekstrakurikuler e ON p.ekskul_id = e.id
       WHERE p.id = ?`,
      [req.params.id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Data pendaftaran tidak ditemukan!' });
    }

    const current = existing[0];

    if (status === 'diterima' && current.status !== 'diterima') {
      const [diterima] = await db.query(
        "SELECT COUNT(*) AS total FROM pendaftaran WHERE ekskul_id = ? AND status = 'diterima'",
        [current.ekskul_id]
      );
      const totalDiterima = Number(diterima[0].total);

      if (totalDiterima >= Number(current.kuota)) {
        return res.status(400).json({
          status: 'error',
          message: `Gagal menerima! Kuota ${current.nama_ekskul} sudah penuh (${totalDiterima}/${current.kuota}).`
        });
      }
    }

    await db.query('UPDATE pendaftaran SET status = ? WHERE id = ?', [status, req.params.id]);

    res.json({
      status: 'success',
      message: `Status pendaftaran berhasil diubah menjadi "${status}".`
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;