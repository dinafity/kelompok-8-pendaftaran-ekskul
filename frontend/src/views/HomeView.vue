<script setup>
import { ref, onMounted } from 'vue';
import { apiFetch } from '../api';

const ekskulList = ref([]);
const loading = ref(true);
const errorMsg = ref('');

onMounted(async () => {
  try {
    const result = await apiFetch('/ekskul');
    if (result.status === 'success') {
      ekskulList.value = result.data;
    } else {
      errorMsg.value = result.message || 'Gagal memuat data.';
    }
  } catch (err) {
    errorMsg.value = 'Gagal terhubung ke server backend.';
  } finally {
    loading.value = false;
  }
});
</script>

<template>
  <nav>
    <h1>Ekskul Sekolah</h1>
    <div>
      <router-link to="/login">Login</router-link>
      <router-link to="/register">Daftar Akun</router-link>
    </div>
  </nav>

  <main>
    <h2>Daftar Ekstrakurikuler</h2>
    <p v-if="loading">Memuat data...</p>
    <p v-else-if="errorMsg">{{ errorMsg }}</p>
    <p v-else-if="ekskulList.length === 0">Belum ada data ekstrakurikuler.</p>
    <div v-else id="ekskul-list">
      <div class="card" v-for="item in ekskulList" :key="item.id">
        <h3>{{ item.nama_ekskul }}</h3>
        <p>{{ item.deskripsi || 'Tidak ada deskripsi' }}</p>
        <p><strong>Jadwal:</strong> {{ item.jadwal || '-' }}</p>
        <p><strong>Pembina:</strong> {{ item.pembina || '-' }}</p>
        <p><strong>Kuota:</strong> {{ item.kuota }} siswa</p>
      </div>
    </div>
  </main>
</template>