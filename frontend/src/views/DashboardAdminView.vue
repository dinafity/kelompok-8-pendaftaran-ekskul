<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../api';

const router = useRouter();
const token = ref(localStorage.getItem('token'));
const user = ref(JSON.parse(localStorage.getItem('user') || 'null'));

if (!token.value || !user.value) {
  router.replace('/login');
} else if (user.value.role !== 'admin') {
  alert('Akses ditolak! Halaman ini khusus Admin.');
  router.replace('/dashboard-siswa');
}

const ekskulList = ref([]);
const pendaftaranList = ref([]);

const editId = ref(null);
const namaEkskul = ref('');
const deskripsi = ref('');
const jadwal = ref('');
const pembina = ref('');
const kuota = ref(30);
const ekskulMessage = ref('');

function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.clear();

  token.value = null;
  user.value = null;
  ekskulList.value = [];
  pendaftaranList.value = [];
  resetForm();
  ekskulMessage.value = '';

  router.replace('/login');
}

async function loadEkskulAdmin() {
  const result = await apiFetch('/ekskul');
  if (result.status === 'success') {
    ekskulList.value = result.data;
  }
}

async function loadPendaftaran() {
  const result = await apiFetch('/pendaftaran');
  if (result.status === 'success') {
    pendaftaranList.value = result.data;
  }
}

function resetForm() {
  editId.value = null;
  namaEkskul.value = '';
  deskripsi.value = '';
  jadwal.value = '';
  pembina.value = '';
  kuota.value = 30;
}

function mulaiEdit(item) {
  editId.value = item.id;
  namaEkskul.value = item.nama_ekskul;
  deskripsi.value = item.deskripsi || '';
  jadwal.value = item.jadwal || '';
  pembina.value = item.pembina || '';
  kuota.value = item.kuota;
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

async function handleSimpanEkskul() {
  const payload = {
    nama_ekskul: namaEkskul.value,
    deskripsi: deskripsi.value,
    jadwal: jadwal.value,
    pembina: pembina.value,
    kuota: Number(kuota.value),
  };

  const endpoint = editId.value ? `/ekskul/${editId.value}` : '/ekskul';
  const method = editId.value ? 'PUT' : 'POST';

  const result = await apiFetch(endpoint, {
    method,
    body: JSON.stringify(payload),
  });

  ekskulMessage.value = result.message;
  if (result.status === 'success') {
    resetForm();
    loadEkskulAdmin();
  }
}

async function hapusEkskul(id) {
  if (!confirm('Yakin ingin menghapus ekstrakurikuler ini?')) return;
  const result = await apiFetch(`/ekskul/${id}`, { method: 'DELETE' });
  alert(result.message);
  if (result.status === 'success') {
    loadEkskulAdmin();
  }
}

async function ubahStatus(id, status) {
  const result = await apiFetch(`/pendaftaran/${id}`, {
    method: 'PUT',
    body: JSON.stringify({ status }),
  });
  if (result.status === 'success') {
    loadPendaftaran();
  } else {
    alert(result.message);
  }
}

onMounted(() => {
  if (token.value && user.value && user.value.role === 'admin') {
    loadEkskulAdmin();
    loadPendaftaran();
  }
});
</script>

<template>
  <nav>
    <h1>Dashboard Admin</h1>
    <div>
      <span v-if="user">Admin: {{ user.nama }}</span>
      <button id="logout-btn" @click="logout">Logout</button>
    </div>
  </nav>

  <main>
    <section>
      <h2>{{ editId ? 'Edit Ekstrakurikuler' : 'Tambah Ekstrakurikuler Baru' }}</h2>
      <form @submit.prevent="handleSimpanEkskul">
        <div>
          <label for="nama_ekskul">Nama Ekskul</label>
          <input id="nama_ekskul" v-model="namaEkskul" type="text" required />
        </div>
        <div>
          <label for="deskripsi">Deskripsi</label>
          <textarea id="deskripsi" v-model="deskripsi" rows="2"></textarea>
        </div>
        <div>
          <label for="jadwal">Jadwal</label>
          <input id="jadwal" v-model="jadwal" type="text" placeholder="Contoh: Senin, 15.30 WIB" />
        </div>
        <div>
          <label for="pembina">Pembina</label>
          <input id="pembina" v-model="pembina" type="text" placeholder="Contoh: Pak Budi" />
        </div>
        <div>
          <label for="kuota">Kuota Siswa</label>
          <input id="kuota" v-model="kuota" type="number" min="1" required />
        </div>
        <div class="form-actions">
          <button type="submit">{{ editId ? 'Perbarui Ekskul' : 'Simpan Ekskul' }}</button>
          <button
            v-if="editId"
            type="button"
            style="background-color: #6b7280;"
            @click="resetForm"
          >
            Batal Edit
          </button>
        </div>
      </form>
      <p id="ekskul-message">{{ ekskulMessage }}</p>
    </section>

    <hr />

    <section>
      <h2>Daftar Ekstrakurikuler</h2>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nama Ekskul</th>
              <th>Jadwal</th>
              <th>Pembina</th>
              <th>Kuota</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="ekskulList.length === 0">
              <td colspan="5">Belum ada data ekskul.</td>
            </tr>
            <tr v-for="item in ekskulList" :key="item.id">
              <td><strong>{{ item.nama_ekskul }}</strong></td>
              <td>{{ item.jadwal || '-' }}</td>
              <td>{{ item.pembina || '-' }}</td>
              <td>{{ item.kuota }}</td>
              <td>
                <div class="action-buttons">
                  <button class="btn-sm" @click="mulaiEdit(item)">Edit</button>
                  <button class="btn-sm btn-danger" @click="hapusEkskul(item.id)">Hapus</button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <hr />

    <section>
      <h2>Verifikasi Pendaftaran Siswa</h2>
      <div class="table-wrapper">
        <table>
          <thead>
            <tr>
              <th>Nama Siswa</th>
              <th>NIS</th>
              <th>Ekskul</th>
              <th>Alasan</th>
              <th>Status</th>
              <th>Aksi</th>
            </tr>
          </thead>
          <tbody>
            <tr v-if="pendaftaranList.length === 0">
              <td colspan="6">Belum ada siswa yang mendaftar.</td>
            </tr>
            <tr v-for="item in pendaftaranList" :key="item.id">
              <td>{{ item.nama_siswa }}</td>
              <td>{{ item.nis }}</td>
              <td>{{ item.nama_ekskul }}</td>
              <td class="col-alasan">{{ item.alasan || '-' }}</td>
              <td>
                <span :class="['status', item.status]">{{ item.status.toUpperCase() }}</span>
              </td>
              <td>
                <div class="action-buttons">
                  <button class="btn-sm btn-success" @click="ubahStatus(item.id, 'diterima')">
                    Terima
                  </button>
                  <button class="btn-sm btn-danger" @click="ubahStatus(item.id, 'ditolak')">
                    Tolak
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>