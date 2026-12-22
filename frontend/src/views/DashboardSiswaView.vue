<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../api';

const router = useRouter();
const token = ref(localStorage.getItem('token'));
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

if (!token.value || !user.value) {
  router.replace('/login');
}

const pilihanEkskul = ref([]);
const riwayatList = ref([]);
const ekskulId = ref('');
const alasan = ref('');
const daftarMessage = ref('');

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.clear();

  token.value = null;
  user.value = null;
  pilihanEkskul.value = [];
  riwayatList.value = [];
  ekskulId.value = '';
  alasan.value = '';
  daftarMessage.value = '';

  router.replace('/login');
}

async function loadPilihanEkskul() {
  const result = await apiFetch('/ekskul');
  if (result.status === 'success') {
    pilihanEkskul.value = result.data;
  }
}

async function loadRiwayat() {
  const result = await apiFetch('/pendaftaran/saya');
  if (result.status === 'success') {
    riwayatList.value = result.data;
  }
}

async function handleDaftar() {
  try {
    const result = await apiFetch('/pendaftaran', {
      method: 'POST',
      body: JSON.stringify({
        ekskul_id: ekskulId.value,
        alasan: alasan.value,
      }),
    });

    daftarMessage.value = result.message;
    if (result.status === 'success') {
      ekskulId.value = '';
      alasan.value = '';
      loadRiwayat();
    }
  } catch (err) {
    daftarMessage.value = 'Gagal mengirim pendaftaran.';
  }
}

onMounted(() => {
  if (token.value && user.value) {
    loadPilihanEkskul();
    loadRiwayat();
  }
});
</script>

<template>
  <nav>
    <h1>Dashboard Siswa</h1>
    <div>
      <span v-if="user">Halo, {{ user.nama }} ({{ user.nis }})</span>
      <button id="logout-btn" @click="logout">Logout</button>
    </div>
  </nav>

  <main>
    <section>
      <h2>Daftar Ekstrakurikuler Baru</h2>
      <form @submit.prevent="handleDaftar">
        <div>
          <label for="ekskul-select">Pilih Ekskul</label>
          <select id="ekskul-select" v-model="ekskulId" required>
            <option value="">-- Pilih Ekstrakurikuler --</option>
            <option v-for="item in pilihanEkskul" :key="item.id" :value="item.id">
              {{ item.nama_ekskul }} ({{ item.jadwal }})
            </option>
          </select>
        </div>
        <div>
          <label for="alasan">Alasan Bergabung</label>
          <textarea
            id="alasan"
            v-model="alasan"
            rows="3"
            placeholder="Tulis alasanmu bergabung..."
            required
          ></textarea>
        </div>
        <button type="submit">Kirim Pendaftaran</button>
      </form>
      <p id="daftar-message">{{ daftarMessage }}</p>
    </section>

    <hr />

    <section>
      <h2>Status Pendaftaran Saya</h2>
      <p v-if="riwayatList.length === 0">Kamu belum mendaftar ekstrakurikuler apa pun.</p>
      <div v-else id="riwayat-list">
        <div class="card" v-for="item in riwayatList" :key="item.id">
          <h3>{{ item.nama_ekskul }}</h3>
          <p><strong>Jadwal:</strong> {{ item.jadwal || '-' }}</p>
          <p><strong>Pembina:</strong> {{ item.pembina || '-' }}</p>
          <p><strong>Alasan:</strong> {{ item.alasan || '-' }}</p>
          <p>
            <strong>Status:</strong>
            <span :class="['status', item.status]">{{ item.status.toUpperCase() }}</span>
          </p>
        </div>
      </div>
    </section>
  </main>
</template>