const KEY = 'sumedang_laporan_v2', VOTE_KEY = 'sumedang_dukungan_v2';
const KATEGORI = {
  jalan: 'Jalan rusak / berlubang', penerangan: 'Lampu jalan (PJU) mati', sampah: 'Sampah / drainase tersumbat',
  banjir: 'Banjir / longsor', air: 'Air bersih bermasalah', listrik: 'Gangguan listrik',
  layanan: 'Pelayanan publik', lainnya: 'Masalah lainnya'
};
const KECAMATAN = ['Buahdua','Cibugel','Cimalaka','Cimanggung','Cisarua','Cisitu','Conggeang','Darmaraja','Ganeas','Jatigede','Jatinangor','Jatinunggal','Pamulihan','Paseh','Rancakalong','Situraja','Sukasari','Sumedang Selatan','Sumedang Utara','Surian','Tanjungkerta','Tanjungmedar','Tanjungsari','Tomo','Ujungjaya','Wado'];
const STATUS = {
  pending: { label: 'Menunggu respon', cls: 'st-pending' },
  proses: { label: 'Sedang diproses', cls: 'st-proses' },
  selesai: { label: 'Sudah diperbaiki', cls: 'st-selesai' }
};
const PETUGAS = location.hash === '#petugas'; // hanya menyembunyikan kontrol, BUKAN keamanan sungguhan

const contoh = [
  { id: 1, tiket: 'SMD-0001', nama: 'Asep Supriatna', anonim: false, kategori: 'jalan', kecamatan: 'Tanjungsari', lokasi: 'Jl. Raya Tanjungsari - Jatinangor', deskripsi: 'Banyak lubang dalam setelah hujan deras. Berbahaya bagi pengendara motor di malam hari karena tidak ada rambu.', foto: null, tanggal: '2026-10-18T08:00:00', dukungan: 14, status: 'proses', contoh: true, riwayat: [{ s: 'pending', t: '2026-10-18T08:00:00' }, { s: 'proses', t: '2026-10-20T09:00:00' }] },
  { id: 2, tiket: 'SMD-0002', nama: 'Siti Nurhayati', anonim: false, kategori: 'penerangan', kecamatan: 'Sumedang Utara', lokasi: 'Kawasan Situ Cilembang', deskripsi: 'Lampu jalan padam sepanjang kurang lebih 500 meter. Jalan sangat gelap dan rawan kejahatan.', foto: null, tanggal: '2026-10-18T19:00:00', dukungan: 8, status: 'pending', contoh: true, riwayat: [{ s: 'pending', t: '2026-10-18T19:00:00' }] }
];

const $ = id => document.getElementById(id);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) || d; } catch { return d; } };
let laporan = load(KEY, contoh), sudahDukung = load(VOTE_KEY, []);
let fKat = 'all', fStatus = 'all', q = '', urut = 'baru';

function simpan() {
  try { localStorage.setItem(KEY, JSON.stringify(laporan)); localStorage.setItem(VOTE_KEY, JSON.stringify(sudahDukung)); return true; }
  catch { alert('Penyimpanan browser penuh. Coba laporan tanpa foto atau hapus data situs ini.'); return false; }
}
const esc = t => String(t ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[m]));
const tgl = iso => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
const pelapor = i => i.anonim ? 'Warga (anonim)' : i.nama;

// Isi dropdown & chip
Object.entries(KATEGORI).forEach(([v, l]) => $('kategori').add(new Option(l, v)));
KECAMATAN.forEach(k => $('kecamatan').add(new Option(k, k)));
$('chips').innerHTML = '<button class="chip active" data-k="all">Semua</button>' +
  Object.entries(KATEGORI).map(([v, l]) => `<button class="chip" data-k="${v}">${l.split(' /')[0]}</button>`).join('');

function render() {
  const hit = laporan.filter(i => {
    const teks = [pelapor(i), i.lokasi, i.kecamatan, i.deskripsi, i.tiket, KATEGORI[i.kategori]].join(' ').toLowerCase();
    return (fKat === 'all' || i.kategori === fKat) && (fStatus === 'all' || i.status === fStatus) && teks.includes(q.toLowerCase());
  });
  const rank = { pending: 0, proses: 1, selesai: 2 };
  hit.sort((a, b) => urut === 'dukung' ? b.dukungan - a.dukungan
    : urut === 'belum' ? rank[a.status] - rank[b.status] || b.dukungan - a.dukungan
    : new Date(b.tanggal) - new Date(a.tanggal));

  $('judulDaftar').textContent = fStatus === 'selesai' ? 'Masalah yang sudah diperbaiki' : 'Laporan warga';
  $('daftarLaporan').innerHTML = hit.length ? '' : '<div class="empty">Belum ada laporan yang cocok. Jadilah yang pertama melapor di atas.</div>';

  hit.forEach(i => {
    const st = STATUS[i.status], voted = sudahDukung.includes(i.id);
    const c = document.createElement('div');
    c.className = 'card k-' + i.kategori;
    c.tabIndex = 0;
    c.innerHTML = `
      <div class="ch"><span><span class="cat">${esc(KATEGORI[i.kategori])}</span>${i.contoh ? '<span class="tag">contoh</span>' : ''}<br><span class="tiket">${esc(i.tiket)} · ${esc(pelapor(i))}</span></span>
        <span class="badge ${st.cls}">${st.label}</span></div>
      <div class="loc">📍 ${esc(i.lokasi)}, ${esc(i.kecamatan)}</div>
      <div class="desc">${esc(i.deskripsi)}</div>
      ${i.foto ? `<img src="${i.foto}" alt="Foto laporan ${esc(i.tiket)}">` : ''}
      <div class="cf"><div class="acts">
        <button class="sm" data-a="vote" ${voted ? 'disabled' : ''}>${voted ? '✔ Anda sudah mendukung' : '👍 Dukung'} (${i.dukungan})</button>
        <button class="sm wa" data-a="wa">Bagikan WhatsApp</button>
        ${PETUGAS ? `<select class="sm" data-a="status">${Object.entries(STATUS).map(([v, s]) => `<option value="${v}" ${v === i.status ? 'selected' : ''}>${s.label}</option>`).join('')}</select>` : ''}
      </div><span>${tgl(i.tanggal)}</span></div>`;
    c.addEventListener('click', e => {
      const a = e.target.dataset.a;
      if (a === 'vote') return dukung(i.id);
      if (a === 'wa') return bagikan(i);
      if (a === 'status') return;
      detail(i);
    });
    c.addEventListener('change', e => { if (e.target.dataset.a === 'status') ubahStatus(i.id, e.target.value); });
    c.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target === c) detail(i); });
    $('daftarLaporan').appendChild(c);
  });

  $('statTotal').textContent = laporan.length;
  ['pending', 'proses', 'selesai'].forEach(s => $('stat' + s[0].toUpperCase() + s.slice(1)).textContent = laporan.filter(i => i.status === s).length);
}

function dukung(id) {
  const i = laporan.find(x => x.id === id);
  if (!i || sudahDukung.includes(id)) return;
  i.dukungan++; sudahDukung.push(id); simpan(); render();
}
function ubahStatus(id, s) {
  const i = laporan.find(x => x.id === id);
  if (!i) return;
  i.status = s; (i.riwayat = i.riwayat || []).push({ s, t: new Date().toISOString() }); simpan(); render();
}
function bagikan(i) {
  const teks = `Laporan warga Sumedang (${i.tiket}): ${KATEGORI[i.kategori]} di ${i.lokasi}, ${i.kecamatan}. Sudah didukung ${i.dukungan} warga. Ayo dukung dan ikut melapor: ${location.href.split('#')[0]}`;
  window.open('https://wa.me/?text=' + encodeURIComponent(teks), '_blank', 'noopener');
}
function detail(i) {
  const st = STATUS[i.status];
  $('modalTitle').textContent = KATEGORI[i.kategori];
  $('modalBody').innerHTML = `
    <p><strong>Tiket:</strong> ${esc(i.tiket)}</p>
    <p><strong>Pelapor:</strong> ${esc(pelapor(i))}</p>
    <p><strong>Lokasi:</strong> ${esc(i.lokasi)}, ${esc(i.kecamatan)}</p>
    <p><strong>Status:</strong> <span class="badge ${st.cls}">${st.label}</span></p>
    <p><strong>Dukungan:</strong> ${i.dukungan} warga</p>
    <p><strong>Riwayat:</strong></p>
    <ul class="riwayat">${(i.riwayat || []).map(r => `<li>${tgl(r.t)}: ${STATUS[r.s].label}</li>`).join('')}</ul>
    <p><strong>Cerita lengkap:</strong></p><p style="white-space:pre-line">${esc(i.deskripsi)}</p>
    ${i.foto ? `<img src="${i.foto}" alt="Foto laporan">` : '<p><em>Tidak ada foto.</em></p>'}`;
  $('modalDetail').style.display = 'flex';
  $('closeModal').focus();
}
const tutup = () => { $('modalDetail').style.display = 'none'; };
$('closeModal').onclick = tutup;
$('modalDetail').onclick = e => { if (e.target === $('modalDetail')) tutup(); };
document.addEventListener('keydown', e => { if (e.key === 'Escape') tutup(); });

// Filter
$('chips').onclick = e => {
  if (!e.target.dataset.k) return;
  fKat = e.target.dataset.k;
  document.querySelectorAll('.chip').forEach(b => b.classList.toggle('active', b === e.target));
  render();
};
document.querySelectorAll('.stat').forEach(b => b.onclick = () => {
  fStatus = b.dataset.status;
  document.querySelectorAll('.stat').forEach(x => x.classList.toggle('active', x === b));
  render();
});
$('inputCari').oninput = e => { q = e.target.value; render(); };
$('urut').onchange = e => { urut = e.target.value; render(); };

// GPS
$('btnGps').onclick = () => {
  const info = $('gpsInfo');
  if (!navigator.geolocation) { info.textContent = 'Browser tidak mendukung lokasi. Ketik alamat secara manual.'; return; }
  info.textContent = 'Mencari lokasi...';
  navigator.geolocation.getCurrentPosition(p => {
    const { latitude: la, longitude: lo } = p.coords;
    const tautan = `https://maps.google.com/?q=${la.toFixed(6)},${lo.toFixed(6)}`;
    $('lokasi').value = ($('lokasi').value ? $('lokasi').value + ' ' : '') + `(${tautan})`;
    info.textContent = 'Koordinat ditambahkan. Tambahkan nama jalan atau patokan agar lebih jelas.';
  }, () => { info.textContent = 'Lokasi tidak diizinkan atau gagal. Ketik alamat secara manual.'; }, { enableHighAccuracy: true, timeout: 10000 });
};

// Kompres foto agar muat di penyimpanan browser
function kompres(file) {
  return new Promise(res => {
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const s = Math.min(1, 800 / Math.max(img.width, img.height));
        const cv = document.createElement('canvas');
        cv.width = img.width * s; cv.height = img.height * s;
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        res(cv.toDataURL('image/jpeg', 0.7));
      };
      img.onerror = () => res(null);
      img.src = r.result;
    };
    r.onerror = () => res(null);
    r.readAsDataURL(file);
  });
}

// Kirim laporan
$('formLapor').addEventListener('submit', async e => {
  e.preventDefault();
  const f = $('foto').files[0];
  if (f && !f.type.startsWith('image/')) { alert('File harus berupa gambar.'); return; }
  $('btnKirim').disabled = true; $('btnKirim').textContent = 'Mengirim...';
  const foto = f ? await kompres(f) : null;
  const nomor = String(Math.max(0, ...laporan.map(i => parseInt((i.tiket || '').slice(4)) || 0)) + 1).padStart(4, '0');
  const now = new Date().toISOString();
  const baru = {
    id: Date.now(), tiket: 'SMD-' + nomor, nama: $('nama').value.trim(), anonim: $('anonim').checked,
    kategori: $('kategori').value, kecamatan: $('kecamatan').value, lokasi: $('lokasi').value.trim(),
    deskripsi: $('deskripsi').value.trim(), foto, tanggal: now, dukungan: 1, status: 'pending',
    riwayat: [{ s: 'pending', t: now }]
  };
  laporan.unshift(baru); sudahDukung.push(baru.id);
  if (!simpan()) { laporan.shift(); sudahDukung.pop(); }
  else {
    $('formLapor').reset(); $('gpsInfo').textContent = '';
    $('sukses').hidden = false;
    $('sukses').innerHTML = `Laporan terkirim. Nomor tiket Anda: <b>${baru.tiket}</b><br>Simpan nomor ini lalu cari di kolom pencarian untuk memantau status. <a href="#" id="bagikanBaru">Ajak warga lain mendukung lewat WhatsApp</a>`;
    $('bagikanBaru').onclick = ev => { ev.preventDefault(); bagikan(baru); };
    render();
  }
  $('btnKirim').disabled = false; $('btnKirim').textContent = 'Kirim laporan';
});

render();
