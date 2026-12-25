const express = require('express');
const router = express.Router();
const db = require('../config/db');
const { verifyToken, isAdmin } = require('../middleware/authMiddleware');

const formatEkskul = (row) => {
  const kuota = Number(row.kuota);
  const terisi = Number(row.terisi);
  const sisa_kuota = Math.max(kuota - terisi, 0);

  return {
    ...row,
    kuota,
    terisi,
    sisa_kuota,
    penuh: sisa_kuota === 0
  };
};

router.get('/', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
        e.id,
        e.nama_ekskul,
        e.deskripsi,
        e.jadwal,
        e.kuota,
        e.pembina,
        e.created_at,
        COUNT(p.id) AS terisi
       FROM ekstrakurikuler e
       LEFT JOIN pendaftaran p
         ON p.ekskul_id = e.id AND p.status = 'diterima'
       GROUP BY e.id, e.nama_ekskul, e.deskripsi, e.jadwal, e.kuota, e.pembina, e.created_at
       ORDER BY e.id DESC`
    );

    res.json({ status: 'success', data: rows.map(formatEkskul) });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT
        e.id,
        e.nama_ekskul,
        e.deskripsi,
        e.jadwal,
        e.kuota,
        e.pembina,
        e.created_at,
        COUNT(p.id) AS terisi
       FROM ekstrakurikuler e
       LEFT JOIN pendaftaran p
         ON p.ekskul_id = e.id AND p.status = 'diterima'
       WHERE e.id = ?
       GROUP BY e.id, e.nama_ekskul, e.deskripsi, e.jadwal, e.kuota, e.pembina, e.created_at`,
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ status: 'error', message: 'Ekstrakurikuler tidak ditemukan!' });
    }

    res.json({ status: 'success', data: formatEkskul(rows[0]) });
  } catch (error) {
    res.status(500).json({ status: 'error', message: error.message });
  }
});

router.post('/', verifyToken, isAdmin, async (req, res) => {
  const { nama_ekskul, deskripsi, jadwal, kuota, pembina } = req.body;

  if (!nama_ekskul) {
    return res.status(400).json({ status: 'error', message: 'Nama ekstrakurikuler wajib diisi!' });
  }

  const parsedKuota =
    kuota === undefined || kuota === null || kuota === '' ? 30 : Number(kuota);

  if (!Number.isInteger(parsedKuota) || parsedKuota < 1) {
    return res.status(400).json({
      status: 'error',
      message: 'Kuota harus berupa bilangan bulat minimal 1!'
    });
  }

  try {
    const [result] = await db.query(
      'INSERT INTO ekstrakurikuler (nama_ekskul, deskripsi, jadwal, kuota, pembina) VALUES (?, ?, ?, ?, ?)',
      [nama_ekskul, deskripsi || '', jadwal || '', parsedKuota, pembina || '']
    );

    res.status(201).json({
      status: 'success',
      message: 'Ekstrakurikuler berhasil ditambahkan!',
      data: {
        id: result.insertId,
        nama_ekskul,
        deskripsi: deskripsi || '',
        jadwal: jadwal || '',
        kuota: parsedKuota,
        terisi: 0,
        sisa_kuota: parsedKuota,
        penuh: false,
        pembina: pembina || ''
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

    let finalKuota = Number(existing[0].kuota);

    if (kuota !== undefined && kuota !== null && kuota !== '') {
      const parsedKuota = Number(kuota);
      if (!Number.isInteger(parsedKuota) || parsedKuota < 1) {
        return res.status(400).json({
          status: 'error',
          message: 'Kuota harus berupa bilangan bulat minimal 1!'
        });
      }

      const [diterima] = await db.query(
        "SELECT COUNT(*) AS total FROM pendaftaran WHERE ekskul_id = ? AND status = 'diterima'",
        [req.params.id]
      );
      const totalDiterima = Number(diterima[0].total);

      if (parsedKuota < totalDiterima) {
        return res.status(400).json({
          status: 'error',
          message: `Kuota tidak boleh lebih kecil dari jumlah siswa yang sudah diterima (${totalDiterima} siswa)!`
        });
      }

      finalKuota = parsedKuota;
    }

    const updatedData = {
      nama_ekskul: nama_ekskul || existing[0].nama_ekskul,
      deskripsi: deskripsi !== undefined ? deskripsi : existing[0].deskripsi,
      jadwal: jadwal !== undefined ? jadwal : existing[0].jadwal,
      kuota: finalKuota,
      pembina: pembina !== undefined ? pembina : existing[0].pembina
    };

    await db.query(
      'UPDATE ekstrakurikuler SET nama_ekskul = ?, deskripsi = ?, jadwal = ?, kuota = ?, pembina = ? WHERE id = ?',
      [
        updatedData.nama_ekskul,
        updatedData.deskripsi,
        updatedData.jadwal,
        updatedData.kuota,
        updatedData.pembina,
        req.params.id
      ]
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