CREATE DATABASE IF NOT EXISTS db_ekskul_kelompok8;
USE db_ekskul_kelompok8;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(100) NOT NULL,
  nis VARCHAR(30) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('siswa', 'admin') DEFAULT 'siswa',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE ekstrakurikuler (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama_ekskul VARCHAR(100) NOT NULL,
  deskripsi TEXT,
  jadwal VARCHAR(100),
  kuota INT DEFAULT 30,
  pembina VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE pendaftaran (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  ekskul_id INT NOT NULL,
  alasan TEXT,
  status ENUM('pending', 'diterima', 'ditolak') DEFAULT 'pending',
  tanggal_daftar TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (ekskul_id) REFERENCES ekstrakurikuler(id) ON DELETE CASCADE
  UNIQUE KEY unique_user_ekskul (user_id, ekskul_id)
);

INSERT INTO ekstrakurikuler (nama_ekskul, deskripsi, jadwal, kuota, pembina) VALUES
('Basket', 'Latihan teknik dasar dan strategi pertandingan bola basket.', 'Selasa & Kamis, 15.30 WIB', 25, 'Pak Budi'),
('Robotika', 'Perakitan mikrokontroler dan pemrograman dasar robot.', 'Rabu, 15.30 WIB', 20, 'Bu Sari');