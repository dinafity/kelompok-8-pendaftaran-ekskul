<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../api';

const router = useRouter();
const nis = ref('');
const password = ref('');
const message = ref('');

async function handleLogin() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');

  try {
    const result = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        nis: nis.value,
        password: password.value,
      }),
    });

    if (result.status === 'success') {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));

      if (result.user.role === 'admin') {
        router.replace('/dashboard-admin');
      } else {
        router.replace('/dashboard-siswa');
      }
    } else {
      message.value = result.message || 'Login gagal.';
    }
  } catch (err) {
    message.value = 'Gagal terhubung ke server.';
  }
}
</script>

<template>
  <main class="auth-container">
    <h2>Login</h2>
    <form @submit.prevent="handleLogin">
      <div>
        <label for="nis">NIS</label>
        <input id="nis" v-model="nis" type="text" required />
      </div>
      <div>
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" required />
      </div>
      <button type="submit">Masuk</button>
    </form>
    <p id="message">{{ message }}</p>
    <p>Belum punya akun? <router-link to="/register">Daftar di sini</router-link></p>
  </main>
</template>