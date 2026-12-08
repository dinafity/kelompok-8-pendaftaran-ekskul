const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ekstrakurikuler ORDER BY id DESC');
    res.json({ status: 'success', data: rows });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM ekstrakurikuler WHERE id = ?', [req.params.id]);
    if (rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Ekstrakurikuler tidak ditemukan!' });
    }
    res.json({ status: 'success', data: rows[0] });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/', verifyToken, isAdmin, async (req, res) => {
  const { nama_ekskul, deskripsi, jadwal, kuota, pembina } = req.body;

  if (!nama_ekskul) {
    return res.status(400).json({ status: 'error', message: 'Nama ekstrakurikuler wajib diisi!' });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO ekstrakurikuler (nama_ekskul, deskripsi, jadwal, kuota, pembina) VALUES (?, ?, ?, ?, ?)',
      [nama_ekskul, deskripsi || '', jadwal || '', kuota || 30, pembina || '']
    );

    res.status(201).json({
      status: 'success',
      message: 'Ekstrakurikuler berhasil ditambahkan!',
      data: {
        id: result.insertId,
        nama_ekskul,
        deskripsi,
        jadwal,
        kuota: kuota || 30,
        pembina
      }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.put('/:id', verifyToken, isAdmin, async (req, res) => {
  const { nama_ekskul, deskripsi, jadwal, kuota, pembina } = req.body;

  try {
    const [existing] = await db.query('SELECT * FROM ekstrakurikuler WHERE id = ?', [req.params.id]);
    if (existing.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Ekstrakurikuler tidak ditemukan!' });
    }

    const updatedData = {
      nama_ekskul: nama_ekskul || existing[0].nama_ekskul,
      deskripsi: deskripsi !== undefined ? deskripsi : existing[0].deskripsi,
      jadwal: jadwal !== undefined ? jadwal : existing[0].jadwal,
      kuota: kuota !== undefined ? kuota : existing[0].kuota,
      pembina: pembina !== undefined ? pembina : existing[0].pembina
    };

    await db.query(
      'UPDATE ekstrakurikuler SET nama_ekskul = ?, deskripsi = ?, jadwal = ?, kuota = ?, pembina = ? WHERE id = ?',
      [updatedData.nama_ekskul, updatedData.deskripsi, updatedData.jadwal, updatedData.kuota, updatedData.pembina, req.params.id]
    );

    res.json({
      status: 'success',
      message: 'Data ekstrakurikuler berhasil diperbarui!',
      data: { id: Number(req.params.id), ...updatedData }
    });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.delete('/:id', verifyToken, isAdmin, async (req, res) => {
  try {
    const [result] = await db.query('DELETE FROM ekstrakurikuler WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ status: 'error', message: 'Ekstrakurikuler tidak ditemukan!' });
    }
    res.json({ status: 'success', message: 'Ekstrakurikuler berhasil dihapus!' });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

module.exports = router;