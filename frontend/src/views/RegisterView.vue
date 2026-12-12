<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../api';

const router = useRouter();
const nama = ref('');
const nis = ref('');
const password = ref('');
const message = ref('');

async function handleRegister() {
  try {
    const result = await apiFetch('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        nama: nama.value,
        nis: nis.value,
        password: password.value,
      }),
    });

    if (result.status === 'success') {
      message.value = 'Registrasi berhasil! Mengalihkan ke halaman login...';
      setTimeout(() => router.push('/login'), 1500);
    } else {
      message.value = result.message || 'Registrasi gagal.';
    }
  } catch (err) {
    message.value = 'Gagal terhubung ke server.';
  }
}
</script>

<template>
  <main class="auth-container">
    <h2>Daftar Akun Siswa</h2>
    <form @submit.prevent="handleRegister">
      <div>
        <label for="nama">Nama Lengkap</label>
        <input id="nama" v-model="nama" type="text" required />
      </div>
      <div>
        <label for="nis">NIS</label>
        <input id="nis" v-model="nis" type="text" required />
      </div>
      <div>
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" required />
      </div>
      <button type="submit">Daftar</button>
    </form>
    <p id="message">{{ message }}</p>
    <p>Sudah punya akun? <router-link to="/login">Login di sini</router-link></p>
  </main>
</template>