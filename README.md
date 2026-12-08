# Sistem Pendaftaran Ekstrakurikuler — Kelompok 8

Aplikasi web untuk mengelola informasi ekstrakurikuler dan proses pendaftaran siswa secara daring. Proyek ini dibangun dengan arsitektur terpisah antara Backend (REST API) dan Frontend.

## Anggota Kelompok 8
| Nama | NIM | Peran |
| :--- | :--- | :--- |
| Mauliddina H.L | IF0224019 | Backend Developer & Database |
| Muhammad Husni Mubarok | IF0222048 | Frontend Developer |

## Teknologi yang Digunakan
* **Backend:** Node.js, Express.js
* **Database:** MySQL (Laragon)
* **Autentikasi:** JSON Web Token (JWT) & Bcrypt
* **Frontend:** Vue.js *(dalam pengembangan)*

## Struktur Proyek
```text
kelompok-8-pendaftaran-ekskul/
├── backend/
│   ├── config/
│   │   └── db.js                 # Konfigurasi koneksi pool MySQL
│   ├── middleware/
│   │   └── authMiddleware.js     # Proteksi token JWT & hak akses Admin
│   ├── routes/
│   │   ├── authRoutes.js         # Endpoint register, login, profil user
│   │   ├── ekskulRoutes.js       # Endpoint CRUD data ekstrakurikuler
│   │   └── pendaftaranRoutes.js  # Endpoint pendaftaran siswa & verifikasi admin
│   ├── database.sql              # Skema tabel database & data awal
│   ├── index.js                  # Entry point server Express.js
│   └── package.json              # Daftar dependensi backend
└── README.md