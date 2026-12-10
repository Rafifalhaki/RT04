/**
 * ==============================================================================
 * APLIKASI UTAMA PORTAL WARTA PELAYANAN RT 04 (app.js)
 * ==============================================================================
 * Desain: Fresh, Modern & Humanis Civic (Nuansa Asri, Segar, Rapi & Terpadu)
 * Fitur:
 * 1. User Biasa (Warga): Akses langsung tanpa login (Read-Only).
 * 2. Admin Pengurus: Login dengan username & password (admin / adminrt04).
 * 3. Sistem CRUD Lengkap:
 *    - Papan Pengumuman & Agenda (Create, Read, Update, Delete)
 *    - Data Pengurus RT (Update jabatan, koordinator, kontak, sub-bidang & perwakilan blok)
 * 4. LocalStorage Persistence: Perubahan admin langsung aktif di browser.
 * 5. Sinkronisasi data.js: Ekspor/unduh 1-klik untuk di-push ke GitHub Pages.
 * ==============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  if (!window.RT_DATA) {
    console.error("Gagal memuat RT_DATA dari data.js");
    return;
  }

  // ----------------------------------------------------------------------------
  // STATE MANAGEMENT & LOCAL STORAGE PERSISTENCE
  // ----------------------------------------------------------------------------
  const STORAGE_KEY = 'RT04_DATA_OVERRIDE';
  const AUTH_KEY = 'RT04_ADMIN_AUTH';

  const loadData = () => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return Object.assign({}, window.RT_DATA, parsed);
      }
    } catch (e) {
      console.warn("Gagal membaca LocalStorage, menggunakan data bawaan data.js", e);
    }
    return JSON.parse(JSON.stringify(window.RT_DATA));
  };

  let currentData = loadData();
  let activePengurusTab = 'inti';

  const saveData = (newData) => {
    currentData = newData;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(currentData));
    } catch (e) {
      console.error("Gagal menyimpan ke LocalStorage", e);
    }
    renderAll();
  };

  const resetData = () => {
    if (confirm("Kembalikan seluruh data ke konfigurasi awal data.js? Perubahan lokal akan dihapus.")) {
      localStorage.removeItem(STORAGE_KEY);
      currentData = JSON.parse(JSON.stringify(window.RT_DATA));
      renderAll();
      showToast("Data dikembalikan ke konfigurasi awal.", "info");
    }
  };

  // ----------------------------------------------------------------------------
  // AUTHENTICATION STATE (WARGA BIASA VS ADMIN)
  // ----------------------------------------------------------------------------
  const isAdminLoggedIn = () => {
    return sessionStorage.getItem(AUTH_KEY) === 'true';
  };

  const setAdminAuth = (isLoggedIn) => {
    if (isLoggedIn) {
      sessionStorage.setItem(AUTH_KEY, 'true');
    } else {
      sessionStorage.removeItem(AUTH_KEY);
    }
    updateAuthUI();
    renderAll();
  };

  const updateAuthUI = () => {
    const isAuth = isAdminLoggedIn();
    const btnOpenLogin = document.getElementById('btn-open-login');
    const topbarAdminPill = document.getElementById('topbar-admin-pill');
    const adminToolbar = document.getElementById('admin-toolbar');
    const mobileLoginText = document.getElementById('mobile-login-text');
    const adminOnlyEls = document.querySelectorAll('.admin-only');

    if (btnOpenLogin) {
      btnOpenLogin.classList.toggle('hidden', isAuth);
    }

    if (topbarAdminPill) {
      topbarAdminPill.classList.toggle('hidden', !isAuth);
      topbarAdminPill.classList.toggle('inline-flex', isAuth);
    }

    if (adminToolbar) {
      adminToolbar.classList.toggle('hidden', !isAuth);
    }

    if (mobileLoginText) {
      mobileLoginText.textContent = isAuth ? 'Keluar Mode Pengurus' : 'Login Pengurus RT';
    }

    adminOnlyEls.forEach(el => {
      el.classList.toggle('hidden', !isAuth);
    });

    refreshIcons();
  };

  // ----------------------------------------------------------------------------
  // TOAST NOTIFICATIONS
  // ----------------------------------------------------------------------------
  const showToast = (message, type = 'success') => {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-[#14452F] border-[#0E3322]' : type === 'danger' ? 'bg-[#9C430E] border-[#7C340A]' : 'bg-[#181D1A] border-[#2F3933]';

    toast.className = `flex items-center gap-2.5 px-4 py-3 rounded-lg text-white text-xs font-semibold shadow-lg border ${bgColor} transition-all duration-200 transform translate-y-1 opacity-0 pointer-events-auto max-w-sm`;
    toast.innerHTML = `
      <i data-lucide="${type === 'success' ? 'check' : type === 'danger' ? 'alert-circle' : 'info'}" class="w-4 h-4 shrink-0 text-white"></i>
      <span class="flex-1 leading-snug">${message}</span>
    `;

    container.appendChild(toast);
    refreshIcons();

    setTimeout(() => {
      toast.classList.remove('translate-y-1', 'opacity-0');
    }, 10);

    setTimeout(() => {
      toast.classList.add('opacity-0', 'translate-x-3');
      setTimeout(() => toast.remove(), 250);
    }, 3200);
  };

  // ----------------------------------------------------------------------------
  // HELPER UTILITIES
  // ----------------------------------------------------------------------------
  const getIndonesianDayName = (date = new Date()) => {
    const days = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
    return days[date.getDay()];
  };

  const refreshIcons = () => {
    if (window.lucide) {
      window.lucide.createIcons();
    }
  };

  // ----------------------------------------------------------------------------
  // 1. IDENTITAS & STATISTIK RESMI
  // ----------------------------------------------------------------------------
  const initIdentityAndHero = () => {
    const { info, statistik, layananSurat } = currentData;

    document.title = `Portal Warta & Pelayanan Warga ${info.namaRT} / ${info.namaRW} Kelurahan ${info.kelurahan}`;

    const topbarInfo = document.getElementById('topbar-info');
    if (topbarInfo) {
      topbarInfo.textContent = `${info.namaRT} / ${info.namaRW} • ${info.perumahan || 'Pondok Tirta Mandala'} • ${info.kelurahan}, ${info.kecamatan}, ${info.kota}`;
    }

    const topbarWaLink = document.getElementById('topbar-wa-link');
    if (topbarWaLink && info.linkGrupWargaWA) {
      topbarWaLink.href = info.linkGrupWargaWA;
    }

    const navTitle = document.getElementById('nav-rt-title');
    const navSub = document.getElementById('nav-rt-sub');
    if (navTitle) navTitle.textContent = `${info.namaRT} / ${info.namaRW}`;
    if (navSub) navSub.textContent = `Kelurahan ${info.kelurahan}, Kecamatan ${info.kecamatan}, ${info.kota} ${info.kodePos || ''}`;

    const heroTitle = document.getElementById('hero-title');
    const heroDesc = document.getElementById('hero-desc');
    const heroPill = document.getElementById('hero-pill');

    if (heroTitle) {
      heroTitle.innerHTML = `Portal Warta & <span class="text-[#14452F]">Pelayanan Warga ${info.namaRT}</span>`;
    }
    if (heroDesc) heroDesc.textContent = info.deskripsi;
    if (heroPill) {
      const perumLabel = (info.perumahan || 'PONDOK TIRTA MANDALA').replace(/^Perumahan\s+/i, '').toUpperCase();
      heroPill.textContent = `PORTAL RESMI WARGA • ${perumLabel}`;
    }

    const statKK = document.getElementById('stat-kk');
    const statWarga = document.getElementById('stat-warga');
    const statWargaSub = document.getElementById('stat-warga-sub');
    const statSuratCount = document.getElementById('stat-surat-count');
    const statAgendaJudul = document.getElementById('stat-agenda-judul');
    const statAgendaTgl = document.getElementById('stat-agenda-tgl');

    if (statKK) statKK.textContent = statistik.totalKK;
    if (statWarga) statWarga.textContent = statistik.totalWarga;
    if (statWargaSub) statWargaSub.textContent = `${statistik.totalPria} Pria • ${statistik.totalWanita} Wanita`;
    if (statSuratCount && layananSurat) statSuratCount.textContent = layananSurat.length;
    if (statAgendaJudul) statAgendaJudul.textContent = statistik.agendaTerdekat;
    if (statAgendaTgl) statAgendaTgl.textContent = `${statistik.agendaTanggal} (${statistik.agendaWaktu || 'Pagi'})`;

    const footerTitle = document.getElementById('footer-rt-title');
    const footerSub = document.getElementById('footer-rt-sub');
    const footerDesc = document.getElementById('footer-rt-desc');
    const footerAlamat = document.getElementById('footer-alamat');
    const footerJam = document.getElementById('footer-jam');
    const footerJamOnline = document.getElementById('footer-jam-online');
    const footerEmail = document.getElementById('footer-email');
    const footerCopy = document.getElementById('footer-copy-name');
    const footerWaBtn = document.getElementById('footer-wa-btn');
    const footerMapsBtn = document.getElementById('footer-maps-btn');

    if (footerTitle) footerTitle.textContent = `${info.namaRT} / ${info.namaRW}`;
    if (footerSub) footerSub.textContent = `${info.perumahan || 'Pondok Tirta Mandala'}, Kel. ${info.kelurahan}, Kec. ${info.kecamatan}, ${info.kota}`;
    if (footerDesc) footerDesc.textContent = info.deskripsi;
    if (footerAlamat) footerAlamat.textContent = info.alamatSekretariat;
    if (footerJam) footerJam.textContent = info.jamPelayanan || '18.30 – 21.00 WIB';
    if (footerJamOnline && info.jamPelayananOnline) footerJamOnline.textContent = info.jamPelayananOnline;
    if (footerEmail) footerEmail.textContent = info.email;
    if (footerCopy) footerCopy.textContent = `${info.namaRT} / ${info.namaRW} ${info.perumahan || 'Pondok Tirta Mandala'}`;
    if (footerWaBtn && info.linkGrupWargaWA) footerWaBtn.href = info.linkGrupWargaWA;
    if (footerMapsBtn && info.linkGoogleMaps) footerMapsBtn.href = info.linkGoogleMaps;

    const ketua = (currentData.pengurusInti && currentData.pengurusInti[0]) || { nama: 'Agus Cholif', whatsapp: '6281200000000' };
    const heroKetua = document.getElementById('hero-ketua-nama');
    const heroSekretariat = document.getElementById('hero-sekretariat');
    const heroJam = document.getElementById('hero-jam-layanan');
    const heroWaBtn = document.getElementById('hero-wa-btn');

    if (heroKetua) heroKetua.textContent = ketua.nama;
    if (heroSekretariat) heroSekretariat.textContent = info.lokasiBalai || 'Balai Warga Blok B';
    if (heroJam) heroJam.textContent = info.jamPelayanan || '18.30 – 21.00 WIB';
    if (heroWaBtn && ketua.whatsapp) {
      const waText = encodeURIComponent(`Halo Bpk. ${ketua.nama} (Ketua RT 04), perkenalkan saya warga Pondok Tirta Mandala.`);
      heroWaBtn.href = `https://wa.me/${ketua.whatsapp}?text=${waText}`;
    }

    const copyrightYear = document.getElementById('copyright-year');
    if (copyrightYear) copyrightYear.textContent = new Date().getFullYear();
  };

  // ----------------------------------------------------------------------------
  // 2. PROFIL & STRUKTUR PENGURUS (DENGAN DUKUNGAN CRUD ADMIN)
  // ----------------------------------------------------------------------------
  const initProfilAndPengurus = () => {
    const { visiMisi, penasehat, pengurusInti, seksiKerja } = currentData;
    const isAuth = isAdminLoggedIn();

    const visiEl = document.getElementById('profil-visi');
    if (visiEl) visiEl.textContent = `"${visiMisi.visi}"`;

    const misiListEl = document.getElementById('profil-misi-list');
    if (misiListEl) {
      misiListEl.innerHTML = visiMisi.misi.map((m, idx) => `
        <li class="py-3 first:pt-0 last:pb-0 flex items-start gap-3">
          <span class="font-mono text-xs font-bold text-[#14452F] shrink-0 mt-0.5">0${idx + 1}.</span>
          <p class="text-sm text-[#525C56] leading-relaxed">${m}</p>
        </li>
      `).join('');
    }

    // Modal elements
    const modalPengurusForm = document.getElementById('modal-pengurus-form');
    const modalPengurusClose = document.getElementById('modal-pengurus-close');
    const btnCancelPengurus = document.getElementById('btn-cancel-pengurus');
    const formCrudPengurus = document.getElementById('form-crud-pengurus');
    const btnHapusPengurus = document.getElementById('btn-hapus-pengurus');
    const inputTipe = document.getElementById('pengurus-input-tipe');
    const inputNama = document.getElementById('pengurus-input-nama');
    const inputJabatan = document.getElementById('pengurus-input-jabatan');
    const inputWa = document.getElementById('pengurus-input-wa');
    const inputTugas = document.getElementById('pengurus-input-tugas');
    const inputSubbidang = document.getElementById('pengurus-input-subbidang');
    const inputBlok = document.getElementById('pengurus-input-blok');
    const wrapperWa = document.getElementById('wrapper-pengurus-wa');
    const wrapperTugas = document.getElementById('wrapper-pengurus-tugas');
    const wrapperSubbidang = document.getElementById('wrapper-pengurus-subbidang');
    const wrapperBlok = document.getElementById('wrapper-pengurus-blok');
    const editType = document.getElementById('pengurus-edit-type');
    const editId = document.getElementById('pengurus-edit-id');
    const modalTitle = document.getElementById('modal-pengurus-title');

    const updateFieldVisibility = () => {
      const tipe = inputTipe ? inputTipe.value : 'pengurusInti';
      if (tipe === 'penasehat') {
        if (wrapperWa) wrapperWa.classList.add('hidden');
        if (wrapperTugas) wrapperTugas.classList.add('hidden');
        if (wrapperSubbidang) wrapperSubbidang.classList.add('hidden');
        if (wrapperBlok) wrapperBlok.classList.add('hidden');
      } else if (tipe === 'pengurusInti') {
        if (wrapperWa) wrapperWa.classList.remove('hidden');
        if (wrapperTugas) wrapperTugas.classList.remove('hidden');
        if (wrapperSubbidang) wrapperSubbidang.classList.add('hidden');
        if (wrapperBlok) wrapperBlok.classList.add('hidden');
      } else if (tipe === 'seksiKerja') {
        if (wrapperWa) wrapperWa.classList.remove('hidden');
        if (wrapperTugas) wrapperTugas.classList.remove('hidden');
        if (wrapperSubbidang) wrapperSubbidang.classList.remove('hidden');
        if (wrapperBlok) wrapperBlok.classList.remove('hidden');
      }
    };

    if (inputTipe) {
      inputTipe.onchange = updateFieldVisibility;
    }

    const openPengurusModal = (mode, type, data, idx) => {
      if (!modalPengurusForm) return;

      if (mode === 'add') {
        if (modalTitle) modalTitle.textContent = 'Tambah Pengurus Baru';
        if (editType) editType.value = type || 'pengurusInti';
        if (editId) editId.value = '';
        if (inputTipe) {
          inputTipe.value = type || 'pengurusInti';
          inputTipe.disabled = false;
        }
        if (inputNama) inputNama.value = '';
        if (inputJabatan) inputJabatan.value = '';
        if (inputWa) inputWa.value = '';
        if (inputTugas) inputTugas.value = '';
        if (inputSubbidang) inputSubbidang.value = '';
        if (inputBlok) inputBlok.value = '';
        if (btnHapusPengurus) btnHapusPengurus.classList.add('hidden');
      } else {
        const titleName = data.nama || data.koordinator || 'Pengurus';
        if (modalTitle) modalTitle.textContent = `Edit Pengurus: ${titleName}`;
        if (editType) editType.value = type;
        if (editId) editId.value = String(idx !== undefined ? idx : '');
        if (inputTipe) {
          inputTipe.value = type;
          inputTipe.disabled = true;
        }
        if (btnHapusPengurus) btnHapusPengurus.classList.remove('hidden');

        if (type === 'penasehat') {
          if (inputNama) inputNama.value = data.nama || '';
          if (inputJabatan) inputJabatan.value = data.jabatan || '';
          if (inputWa) inputWa.value = '';
          if (inputTugas) inputTugas.value = '';
        } else if (type === 'pengurusInti') {
          if (inputNama) inputNama.value = data.nama || '';
          if (inputJabatan) inputJabatan.value = data.jabatan || '';
          if (inputWa) inputWa.value = data.whatsapp || '';
          if (inputTugas) inputTugas.value = data.tugas || '';
        } else if (type === 'seksiKerja') {
          if (inputNama) inputNama.value = data.koordinator || '';
          if (inputJabatan) inputJabatan.value = data.namaSeksi || '';
          if (inputWa) inputWa.value = data.whatsapp || '';
          if (inputTugas) inputTugas.value = data.keterangan || '';
          if (inputSubbidang) inputSubbidang.value = (data.subBidang || []).join('\n');
          if (inputBlok) {
            inputBlok.value = (data.perwakilanBlok || []).map(b => `${b.blok}: ${b.nama}`).join('\n');
          }
        }
      }

      updateFieldVisibility();
      modalPengurusForm.classList.add('active');
      document.body.style.overflow = 'hidden';
      refreshIcons();
    };

    const closePengurusModal = () => {
      if (!modalPengurusForm) return;
      modalPengurusForm.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (modalPengurusClose) modalPengurusClose.onclick = closePengurusModal;
    if (btnCancelPengurus) btnCancelPengurus.onclick = closePengurusModal;

    // Tombol Tambah Pengurus
    const btnTambahPengurus = document.getElementById('btn-tambah-pengurus');
    const toolbarBtnPengurus = document.getElementById('toolbar-btn-kelola-pengurus');
    if (btnTambahPengurus) {
      btnTambahPengurus.onclick = () => openPengurusModal('add', 'pengurusInti');
    }
    if (toolbarBtnPengurus) {
      toolbarBtnPengurus.onclick = () => openPengurusModal('add', 'pengurusInti');
    }

    // Submit handler
    if (formCrudPengurus) {
      formCrudPengurus.onsubmit = (e) => {
        e.preventDefault();
        const tipe = inputTipe ? inputTipe.value : 'pengurusInti';
        const rawIdx = editId ? editId.value : '';
        const isEditing = rawIdx !== '';
        const idx = isEditing ? parseInt(rawIdx, 10) : -1;

        const nama = inputNama.value.trim();
        const jabatan = inputJabatan.value.trim();
        const cleanWa = inputWa.value.trim().replace(/[^0-9]/g, '');
        const tugas = inputTugas.value.trim();

        if (!nama || !jabatan) {
          alert('Mohon isi nama dan jabatan.');
          return;
        }

        if (tipe === 'penasehat') {
          activePengurusTab = 'penasehat';
          if (isEditing && currentData.penasehat[idx]) {
            currentData.penasehat[idx].nama = nama;
            currentData.penasehat[idx].jabatan = jabatan;
          } else {
            if (!currentData.penasehat) currentData.penasehat = [];
            currentData.penasehat.push({ nama, jabatan });
          }
        } else if (tipe === 'pengurusInti') {
          activePengurusTab = 'inti';
          if (isEditing && currentData.pengurusInti[idx]) {
            currentData.pengurusInti[idx].nama = nama;
            currentData.pengurusInti[idx].jabatan = jabatan;
            currentData.pengurusInti[idx].whatsapp = cleanWa || '6281200000000';
            currentData.pengurusInti[idx].tugas = tugas;
          } else {
            if (!currentData.pengurusInti) currentData.pengurusInti = [];
            currentData.pengurusInti.push({
              id: 'pengurus-' + Date.now(),
              nama,
              jabatan,
              whatsapp: cleanWa || '6281200000000',
              tugas: tugas || 'Membantu pengelolaan organisasi RT 04.'
            });
          }
        } else if (tipe === 'seksiKerja') {
          activePengurusTab = 'seksi';
          const subBidang = (inputSubbidang ? inputSubbidang.value : '')
            .split('\n')
            .map(s => s.trim().replace(/^[-*•]\s*/, ''))
            .filter(Boolean);

          const perwakilanBlok = (inputBlok ? inputBlok.value : '')
            .split('\n')
            .map(line => {
              const parts = line.split(/[:=-]/);
              if (parts.length >= 2) {
                return {
                  blok: parts[0].trim(),
                  nama: parts.slice(1).join(':').trim()
                };
              }
              return null;
            })
            .filter(Boolean);

          const seksiObj = {
            namaSeksi: jabatan,
            koordinator: nama,
            whatsapp: cleanWa || '6281200000000',
            subBidang: subBidang.length > 0 ? subBidang : ['koordinasi warga'],
            perwakilanBlok: perwakilanBlok,
            keterangan: tugas || `Penanggung jawab bidang ${jabatan}`
          };

          if (isEditing && currentData.seksiKerja[idx]) {
            currentData.seksiKerja[idx] = seksiObj;
          } else {
            if (!currentData.seksiKerja) currentData.seksiKerja = [];
            currentData.seksiKerja.push(seksiObj);
          }
        }

        saveData(currentData);
        showToast(`Data pengurus "${nama}" berhasil disimpan.`);
        closePengurusModal();
        initProfilAndPengurus();
      };
    }

    // Tombol Hapus Pengurus
    if (btnHapusPengurus) {
      btnHapusPengurus.onclick = () => {
        const tipe = editType ? editType.value : '';
        const rawIdx = editId ? editId.value : '';
        const idx = parseInt(rawIdx, 10);

        if (isNaN(idx) || idx < 0) return;

        if (confirm("Apakah Anda yakin ingin menghapus data pengurus ini?")) {
          if (tipe === 'penasehat' && currentData.penasehat) {
            currentData.penasehat.splice(idx, 1);
          } else if (tipe === 'pengurusInti' && currentData.pengurusInti) {
            currentData.pengurusInti.splice(idx, 1);
          } else if (tipe === 'seksiKerja' && currentData.seksiKerja) {
            currentData.seksiKerja.splice(idx, 1);
          }
          saveData(currentData);
          showToast("Pengurus berhasil dihapus.", "danger");
          closePengurusModal();
          initProfilAndPengurus();
        }
      };
    }

    // 1. Dewan Penasehat (Clean single-layer hairline card)
    const penasehatGrid = document.getElementById('penasehat-grid');
    if (penasehatGrid && penasehat) {
      penasehatGrid.innerHTML = penasehat.map((p, idx) => `
        <div class="civic-card p-5 flex items-center justify-between gap-3">
          <div>
            <div class="font-mono text-[10px] uppercase font-bold text-[#14452F] tracking-wider mb-1">${p.jabatan}</div>
            <div class="font-heading text-base font-bold text-[#181D1A]">${p.nama}</div>
          </div>
          ${isAuth ? `
            <button type="button" class="btn-edit-penasehat min-w-[40px] min-h-[40px] rounded-lg border border-[#E2E6E1] hover:bg-[#F8F9F7] text-[#181D1A] flex items-center justify-center transition-colors cursor-pointer shrink-0" data-idx="${idx}" title="Ubah Nama/Jabatan">
              <i data-lucide="edit-3" class="w-4 h-4"></i>
            </button>
          ` : ''}
        </div>
      `).join('');

      if (isAuth) {
        penasehatGrid.querySelectorAll('.btn-edit-penasehat').forEach(btn => {
          btn.onclick = () => {
            const idx = parseInt(btn.dataset.idx, 10);
            openPengurusModal('edit', 'penasehat', currentData.penasehat[idx], idx);
          };
        });
      }
    }

    // 2. Pengurus Inti (Flat editorial card without nested inner cards)
    const pengurusGrid = document.getElementById('pengurus-grid');
    if (pengurusGrid && pengurusInti) {
      pengurusGrid.innerHTML = pengurusInti.map((p, idx) => {
        const waText = encodeURIComponent(`Halo ${p.nama} (${p.jabatan}), perkenalkan saya warga RT 04.`);
        return `
          <div class="civic-card p-6 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#E2E6E1]">
                <span class="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#EEF4F0] text-[#14452F]">
                  ${p.jabatan}
                </span>
                ${isAuth ? `
                  <button type="button" class="btn-edit-inti inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8F9F7] hover:bg-[#EFF2EE] text-[#181D1A] text-[11px] font-semibold border border-[#E2E6E1] transition-colors cursor-pointer" data-idx="${idx}" title="Ubah Nama/Nomor HP">
                    <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Edit
                  </button>
                ` : ''}
              </div>
              <h4 class="font-heading font-bold text-[#181D1A] text-lg mb-1">${p.nama}</h4>
              <div class="text-xs font-mono text-[#14452F] mb-3.5 flex items-center gap-1.5 font-semibold">
                <i data-lucide="phone" class="w-3.5 h-3.5"></i> +${p.whatsapp}
              </div>
              <p class="text-sm text-[#525C56] mb-6 leading-relaxed">
                ${p.tugas}
              </p>
            </div>
            
            <a href="https://wa.me/${p.whatsapp}?text=${waText}" target="_blank" rel="noopener" class="btn-civic-secondary w-full text-xs">
              <i data-lucide="message-square" class="w-4 h-4 text-[#14452F]"></i> Hubungi via WhatsApp
            </a>
          </div>
        `;
      }).join('');

      if (isAuth) {
        pengurusGrid.querySelectorAll('.btn-edit-inti').forEach(btn => {
          btn.onclick = () => {
            const idx = parseInt(btn.dataset.idx, 10);
            openPengurusModal('edit', 'pengurusInti', currentData.pengurusInti[idx], idx);
          };
        });
      }
    }

    // 3. Seksi-Seksi Kerja & Humas Blok (Single-layer hairline card with clean inline lists)
    const seksiGrid = document.getElementById('seksi-grid');
    if (seksiGrid && seksiKerja) {
      seksiGrid.innerHTML = seksiKerja.map((s, idx) => {
        const hasBlok = s.perwakilanBlok && s.perwakilanBlok.length > 0;
        const waText = encodeURIComponent(`Halo ${s.koordinator} (${s.namaSeksi}), perkenalkan saya warga RT 04.`);
        return `
          <div class="civic-card p-6 flex flex-col justify-between">
            <div>
              <div class="flex items-start justify-between gap-2 pb-4 mb-4 border-b border-[#E2E6E1]">
                <div>
                  <span class="font-mono text-[11px] font-bold uppercase tracking-wider text-[#14452F] block mb-1">
                    ${s.namaSeksi}
                  </span>
                  <h4 class="font-heading text-base sm:text-lg font-bold text-[#181D1A]">${s.koordinator}</h4>
                  <div class="text-xs font-mono text-[#525C56] mt-1 flex items-center gap-1.5">
                    <i data-lucide="phone" class="w-3.5 h-3.5 text-[#14452F]"></i> +${s.whatsapp}
                  </div>
                </div>
                ${isAuth ? `
                  <button type="button" class="btn-edit-seksi inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F8F9F7] hover:bg-[#EFF2EE] text-[#181D1A] text-[11px] font-semibold border border-[#E2E6E1] transition-colors cursor-pointer shrink-0" data-idx="${idx}" title="Ubah Koordinator/Nomor/Bidang">
                    <i data-lucide="edit-3" class="w-3.5 h-3.5"></i> Edit
                  </button>
                ` : ''}
              </div>
              
              <p class="text-sm text-[#525C56] mb-4 leading-relaxed">${s.keterangan}</p>
              
              <div class="mb-5">
                <span class="font-mono text-[10px] font-bold uppercase tracking-wider text-[#525C56] block mb-2">Ruang Lingkup:</span>
                <div class="flex flex-wrap gap-1.5">
                  ${s.subBidang.map(sub => `
                    <span class="px-2.5 py-1 rounded-md bg-[#F8F9F7] border border-[#E2E6E1] text-xs font-medium text-[#181D1A]">
                      ${sub}
                    </span>
                  `).join('')}
                </div>
              </div>

              ${hasBlok ? `
                <div class="pt-4 mb-5 border-t border-[#E2E6E1]">
                  <div class="flex items-center justify-between mb-2.5">
                    <span class="font-mono text-[10px] font-bold uppercase tracking-wider text-[#14452F]">
                      Koordinator Humas Wilayah Blok
                    </span>
                    <span class="font-mono text-[10px] font-semibold text-[#525C56]">${s.perwakilanBlok.length} Blok</span>
                  </div>
                  <dl class="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-2 text-xs">
                    ${s.perwakilanBlok.map(b => `
                      <div class="flex items-baseline justify-between gap-1 border-b border-[#E2E6E1] pb-1">
                        <dt class="font-semibold text-[#181D1A]">${b.blok}</dt>
                        <dd class="text-[#525C56] truncate">${b.nama}</dd>
                      </div>
                    `).join('')}
                  </dl>
                </div>
              ` : ''}
            </div>

            <a href="https://wa.me/${s.whatsapp}?text=${waText}" target="_blank" rel="noopener" class="btn-civic-secondary w-full text-xs">
              <i data-lucide="message-square" class="w-4 h-4 text-[#14452F]"></i> Hubungi Koordinator
            </a>
          </div>
        `;
      }).join('');

      if (isAuth) {
        seksiGrid.querySelectorAll('.btn-edit-seksi').forEach(btn => {
          btn.onclick = () => {
            const idx = parseInt(btn.dataset.idx, 10);
            openPengurusModal('edit', 'seksiKerja', currentData.seksiKerja[idx], idx);
          };
        });
      }
    }

    // Tab switching logic for Pengurus RT
    const pengurusTabBtns = document.querySelectorAll('[data-pengurus-tab]');
    const tabPanels = {
      inti: document.getElementById('panel-pengurus-inti'),
      seksi: document.getElementById('panel-pengurus-seksi'),
      penasehat: document.getElementById('panel-pengurus-penasehat')
    };

    const setActivePengurusTab = (tabName) => {
      activePengurusTab = tabName;
      pengurusTabBtns.forEach(btn => {
        const isCurrent = btn.getAttribute('data-pengurus-tab') === tabName;
        btn.classList.toggle('active', isCurrent);
        btn.classList.toggle('text-[#525C56]', !isCurrent);
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
      });
      Object.entries(tabPanels).forEach(([key, panel]) => {
        if (panel) panel.classList.toggle('hidden', key !== tabName);
      });
    };

    pengurusTabBtns.forEach(btn => {
      btn.onclick = () => setActivePengurusTab(btn.getAttribute('data-pengurus-tab'));
    });

    setActivePengurusTab(activePengurusTab);
    refreshIcons();
  };

  // ----------------------------------------------------------------------------
  // 3. PAPAN PENGUMUMAN (EDITORIAL STYLE)
  // ----------------------------------------------------------------------------
  const initPengumuman = () => {
    const { pengumuman, info } = currentData;
    const isAuth = isAdminLoggedIn();
    const grid = document.getElementById('pengumuman-grid');
    const filterBtns = document.querySelectorAll('#pengumuman-filter-btns .filter-btn');
    const btnTambahPengumuman = document.getElementById('btn-tambah-pengumuman');
    const toolbarBtnTambahPengumuman = document.getElementById('toolbar-btn-tambah-pengumuman');
    const modalForm = document.getElementById('modal-pengumuman-form');
    const modalFormClose = document.getElementById('modal-pengumuman-close');
    const btnCancelPengumuman = document.getElementById('btn-cancel-pengumuman');
    const formCrudPengumuman = document.getElementById('form-crud-pengumuman');

    // Detail Modal Elements
    const modalDetail = document.getElementById('pengumuman-modal');
    const modalCategory = document.getElementById('modal-category');
    const modalDate = document.getElementById('modal-date');
    const modalTitle = document.getElementById('modal-title');
    const modalLocation = document.getElementById('modal-location');
    const modalBody = document.getElementById('modal-body-text');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalCloseBtnBottom = document.getElementById('modal-close-btn-bottom');
    const modalShareWa = document.getElementById('modal-share-wa');

    const openDetailModal = (item) => {
      if (!modalDetail) return;
      modalCategory.textContent = item.kategori;
      modalDate.textContent = item.tanggal;
      modalTitle.textContent = item.judul;
      modalLocation.textContent = item.lokasi || 'Lingkungan RT 04';
      
      const formattedBody = (item.isiLengkap || item.ringkasan)
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\n\n/g, '</p><p class="mt-2.5">')
        .replace(/\n/g, '<br>');
      
      modalBody.innerHTML = `<p>${formattedBody}</p>`;

      const shareText = encodeURIComponent(`Warta Warga ${info.namaRT} / ${info.namaRW}\n\n*${item.judul}*\nTanggal: ${item.tanggal}\nLokasi: ${item.lokasi || 'Lingkungan RT'}\n\n${item.ringkasan}\n\nInformasi lengkap: https://rafifalhaki.github.io/RT04/`);
      modalShareWa.href = `https://wa.me/?text=${shareText}`;

      modalDetail.classList.add('active');
      document.body.style.overflow = 'hidden';
      refreshIcons();
    };

    const closeDetailModal = () => {
      if (!modalDetail) return;
      modalDetail.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (modalCloseBtn) modalCloseBtn.onclick = closeDetailModal;
    if (modalCloseBtnBottom) modalCloseBtnBottom.onclick = closeDetailModal;
    if (modalDetail) {
      modalDetail.onclick = (e) => {
        if (e.target === modalDetail) closeDetailModal();
      };
    }

    const openFormModal = (pengId = null) => {
      if (!modalForm) return;
      const title = document.getElementById('modal-pengumuman-title');
      const editIdInput = document.getElementById('pengumuman-edit-id');
      const judulInput = document.getElementById('peng-input-judul');
      const katInput = document.getElementById('peng-input-kategori');
      const prioritasInput = document.getElementById('peng-input-prioritas');
      const tglInput = document.getElementById('peng-input-tanggal');
      const waktuInput = document.getElementById('peng-input-waktu');
      const lokasiInput = document.getElementById('peng-input-lokasi');
      const ringkasanInput = document.getElementById('peng-input-ringkasan');
      const lengkapInput = document.getElementById('peng-input-lengkap');

      if (pengId) {
        const item = currentData.pengumuman.find(p => p.id === pengId);
        if (!item) return;
        title.textContent = 'Edit Pengumuman';
        editIdInput.value = item.id;
        judulInput.value = item.judul;
        katInput.value = item.kategori;
        prioritasInput.value = item.prioritas || 'Rutin';
        tglInput.value = item.tanggal;
        waktuInput.value = item.waktu || '';
        lokasiInput.value = item.lokasi || '';
        ringkasanInput.value = item.ringkasan || '';
        lengkapInput.value = item.isiLengkap || '';
      } else {
        title.textContent = 'Buat Pengumuman Baru';
        editIdInput.value = '';
        judulInput.value = '';
        katInput.value = 'Kegiatan Warga';
        prioritasInput.value = 'Rutin';
        tglInput.value = new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
        waktuInput.value = '08.00 WIB - Selesai';
        lokasiInput.value = 'Balai Warga RT 04';
        ringkasanInput.value = '';
        lengkapInput.value = '';
      }

      modalForm.classList.add('active');
      document.body.style.overflow = 'hidden';
      refreshIcons();
    };

    const closeFormModal = () => {
      if (!modalForm) return;
      modalForm.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (btnTambahPengumuman) btnTambahPengumuman.onclick = () => openFormModal();
    if (toolbarBtnTambahPengumuman) toolbarBtnTambahPengumuman.onclick = () => openFormModal();
    if (modalFormClose) modalFormClose.onclick = closeFormModal;
    if (btnCancelPengumuman) btnCancelPengumuman.onclick = closeFormModal;

    const deletePengumuman = (pengId) => {
      const item = currentData.pengumuman.find(p => p.id === pengId);
      if (!item) return;
      if (confirm(`Hapus pengumuman "${item.judul}"?`)) {
        currentData.pengumuman = currentData.pengumuman.filter(p => p.id !== pengId);
        saveData(currentData);
        showToast("Pengumuman dihapus.", "danger");
      }
    };

    if (formCrudPengumuman) {
      formCrudPengumuman.onsubmit = (e) => {
        e.preventDefault();
        const editId = document.getElementById('pengumuman-edit-id').value;
        const judul = document.getElementById('peng-input-judul').value.trim();
        const kategori = document.getElementById('peng-input-kategori').value;
        const prioritas = document.getElementById('peng-input-prioritas').value;
        const tanggal = document.getElementById('peng-input-tanggal').value.trim();
        const waktu = document.getElementById('peng-input-waktu').value.trim();
        const lokasi = document.getElementById('peng-input-lokasi').value.trim();
        const ringkasan = document.getElementById('peng-input-ringkasan').value.trim();
        const isiLengkap = document.getElementById('peng-input-lengkap').value.trim();

        if (!judul || !tanggal || !ringkasan) {
          alert("Mohon lengkapi judul, tanggal, dan ringkasan pengumuman.");
          return;
        }

        if (editId) {
          const index = currentData.pengumuman.findIndex(p => p.id === editId);
          if (index !== -1) {
            currentData.pengumuman[index] = {
              ...currentData.pengumuman[index],
              judul,
              kategori,
              prioritas,
              tanggal,
              waktu,
              lokasi,
              ringkasan,
              isiLengkap
            };
            showToast("Pengumuman berhasil diperbarui.");
          }
        } else {
          const newId = `PG-${Date.now().toString().slice(-4)}`;
          currentData.pengumuman.unshift({
            id: newId,
            judul,
            kategori,
            prioritas,
            tanggal,
            waktu,
            lokasi,
            ringkasan,
            isiLengkap
          });
          showToast("Pengumuman baru berhasil diterbitkan.");
        }

        closeFormModal();
        saveData(currentData);
      };
    }

    const renderPengumuman = (category = 'all') => {
      const filtered = category === 'all'
        ? currentData.pengumuman
        : currentData.pengumuman.filter(p => p.kategori.toLowerCase().includes(category.toLowerCase()));

      if (!grid) return;

      grid.innerHTML = filtered.map(item => {
        const isPenting = (item.prioritas || '').toLowerCase() === 'penting';
        const urgencyBorder = isPenting ? 'border-l-4 border-l-[#D96B27]' : '';
        const catStyle = isPenting
          ? 'bg-[#FDF3EC] text-[#9C430E] border border-[#F2CBB2]'
          : 'bg-[#EEF4F0] text-[#14452F] border border-[#C8DCD0]';

        return `
        <article class="civic-card ${urgencyBorder} p-6 flex flex-col justify-between group cursor-pointer" data-id="${item.id}">
          <div>
            <div class="flex items-center justify-between gap-2 mb-3.5">
              <div class="flex items-center gap-1.5 flex-wrap">
                <span class="font-mono text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded ${catStyle}">
                  ${item.kategori}
                </span>
                ${isPenting ? `
                  <span class="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded bg-[#D96B27] text-white">
                    Penting
                  </span>
                ` : ''}
              </div>
              <span class="font-mono text-[11px] text-[#525C56] font-medium shrink-0">
                ${item.tanggal}
              </span>
            </div>
            
            <h3 class="font-heading font-bold text-[#181D1A] text-base sm:text-lg leading-snug mb-2.5 group-hover:text-[#14452F] transition-colors">
              ${item.judul}
            </h3>
            
            <p class="text-sm text-[#525C56] line-clamp-3 leading-relaxed mb-5">
              ${item.ringkasan}
            </p>
          </div>

          <div class="pt-4 border-t border-[#E2E6E1] flex items-center justify-between text-xs">
            <span class="font-semibold text-[#14452F] inline-flex items-center gap-1.5">
              Baca Pengumuman <i data-lucide="arrow-right" class="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform"></i>
            </span>
            ${isAuth ? `
              <div class="flex items-center gap-1">
                <button type="button" data-edit-peng="${item.id}" class="p-2 rounded-lg hover:bg-[#F8F9F7] text-[#181D1A]" title="Edit">
                  <i data-lucide="edit-2" class="w-3.5 h-3.5"></i>
                </button>
                <button type="button" data-delete-peng="${item.id}" class="p-2 rounded-lg hover:bg-[#FDF3EC] text-[#9C430E]" title="Hapus">
                  <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                </button>
              </div>
            ` : ''}
          </div>
        </article>
      `;
      }).join('');

      grid.querySelectorAll('[data-id]').forEach(card => {
        card.onclick = (e) => {
          if (e.target.closest('[data-edit-peng]') || e.target.closest('[data-delete-peng]')) return;
          const id = card.getAttribute('data-id');
          const found = currentData.pengumuman.find(p => p.id === id);
          if (found) openDetailModal(found);
        };
      });

      if (isAuth) {
        grid.querySelectorAll('[data-edit-peng]').forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            openFormModal(btn.getAttribute('data-edit-peng'));
          };
        });

        grid.querySelectorAll('[data-delete-peng]').forEach(btn => {
          btn.onclick = (e) => {
            e.stopPropagation();
            deletePengumuman(btn.getAttribute('data-delete-peng'));
          };
        });
      }

      refreshIcons();
    };

    filterBtns.forEach(btn => {
      btn.onclick = () => {
        filterBtns.forEach(b => {
          b.classList.remove('active', 'bg-[#14452F]', 'text-white', 'border-[#14452F]', 'font-semibold');
          b.classList.add('bg-[#F8F9F7]', 'text-[#525C56]', 'border-[#E2E6E1]', 'font-medium');
        });
        btn.classList.add('active', 'bg-[#14452F]', 'text-white', 'border-[#14452F]', 'font-semibold');
        btn.classList.remove('bg-[#F8F9F7]', 'text-[#525C56]', 'border-[#E2E6E1]', 'font-medium');

        renderPengumuman(btn.getAttribute('data-cat'));
      };
    });

    renderPengumuman('all');
  };

  // ----------------------------------------------------------------------------
  // 5. KONTAK DARURAT LINGKUNGAN
  // ----------------------------------------------------------------------------
  const initKontakDarurat = () => {
    const { kontakDarurat } = currentData;
    const daruratGrid = document.getElementById('darurat-grid');

    // Emergency Contacts Grid (High-contrast scannable quick-dial directory)
    if (daruratGrid && kontakDarurat) {
      daruratGrid.innerHTML = kontakDarurat.map(k => {
        const hasWa = k.whatsapp && k.whatsapp.length > 0;
        return `
          <div class="civic-card border-t-2 border-t-[#D96B27] p-5 flex flex-col justify-between">
            <div>
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="font-mono text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded bg-[#FDF3EC] text-[#9C430E] border border-[#F2CBB2]">
                  ${k.kategori}
                </span>
                <i data-lucide="${k.icon || 'phone-call'}" class="w-4 h-4 text-[#D96B27]"></i>
              </div>
              <h4 class="font-heading font-bold text-[#181D1A] text-sm sm:text-base leading-snug mb-1">${k.nama}</h4>
              <div class="font-mono text-xl font-bold text-[#181D1A] tracking-tight my-2">${k.telepon}</div>
              <p class="text-xs text-[#525C56] mb-5 leading-relaxed">${k.deskripsi}</p>
            </div>

            <div class="pt-3.5 border-t border-[#E2E6E1] space-y-2">
              <a href="tel:${k.telepon}" class="btn-civic-urgent w-full text-xs">
                <i data-lucide="phone" class="w-4 h-4"></i> Telepon Sekarang
              </a>
              ${hasWa ? `
                <a href="https://wa.me/${k.whatsapp}?text=${encodeURIComponent('Halo, kondisi darurat lingkungan RT 04 mohon bantuan.')}" target="_blank" rel="noopener" class="btn-civic-secondary w-full text-xs">
                  <i data-lucide="message-square" class="w-4 h-4 text-[#14452F]"></i> Chat WhatsApp
                </a>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');
      refreshIcons();
    }
  };

  // ----------------------------------------------------------------------------
  // 6. LAYANAN SURAT & FORM ASPIRASI
  // ----------------------------------------------------------------------------
  const initLayananAndForm = () => {
    const { layananSurat, info } = currentData;
    const accordionContainer = document.getElementById('surat-accordion');
    const formPengaduan = document.getElementById('form-pengaduan');

    if (accordionContainer) {
      accordionContainer.innerHTML = layananSurat.map((surat, index) => {
        const isFirst = index === 0;
        return `
          <div class="civic-card overflow-hidden">
            <button type="button" class="accordion-toggle w-full min-h-[56px] px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-[#F8F9F7] transition-colors cursor-pointer">
              <div>
                <h4 class="font-heading font-bold text-[#181D1A] text-sm">${surat.judul}</h4>
                <span class="font-mono text-[11px] text-[#14452F] font-semibold mt-0.5 block">${surat.prosesWaktu} • ${surat.biaya}</span>
              </div>
              <div class="w-8 h-8 rounded-lg bg-[#F8F9F7] border border-[#E2E6E1] flex items-center justify-center shrink-0">
                <i data-lucide="chevron-down" class="accordion-chevron w-4 h-4 text-[#525C56] shrink-0 ${isFirst ? 'rotated' : ''}"></i>
              </div>
            </button>
            
            <div class="accordion-content ${isFirst ? 'expanded' : ''}">
              <div class="p-5 border-t border-[#E2E6E1] text-xs sm:text-sm text-[#525C56] space-y-3 bg-[#F8F9F7]">
                <p class="text-[#525C56]">Keperluan: ${surat.keperluan}</p>
                <div class="font-heading font-bold text-xs uppercase tracking-wider text-[#181D1A]">Kelengkapan Berkas:</div>
                <ul class="space-y-2">
                  ${surat.syarat.map(s => `<li class="flex items-start gap-2.5"><i data-lucide="check-square" class="w-4 h-4 text-[#14452F] shrink-0 mt-0.5"></i><span class="text-[#181D1A]">${s}</span></li>`).join('')}
                </ul>
                <div class="pt-3 border-t border-[#E2E6E1] flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span class="font-mono text-[11px] text-[#525C56]">Sekretariat Balai RT 04</span>
                  <a href="https://wa.me/${info.noWhatsAppLaporan}?text=${encodeURIComponent(`Halo Pengurus RT, saya ingin mengajukan ${surat.judul}. Persyaratan sudah saya siapkan.`)}" target="_blank" rel="noopener" class="inline-flex items-center gap-1.5 font-semibold text-[#14452F] hover:underline py-1.5">
                    Ajukan via WhatsApp <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
                  </a>
                </div>
              </div>
            </div>
          </div>
        `;
      }).join('');

      accordionContainer.querySelectorAll('.accordion-toggle').forEach(btn => {
        btn.onclick = () => {
          const content = btn.nextElementSibling;
          const chevron = btn.querySelector('.accordion-chevron');
          const isExpanded = content.classList.contains('expanded');

          accordionContainer.querySelectorAll('.accordion-content').forEach(c => c.classList.remove('expanded'));
          accordionContainer.querySelectorAll('.accordion-chevron').forEach(ch => ch.classList.remove('rotated'));

          if (!isExpanded) {
            content.classList.add('expanded');
            chevron.classList.add('rotated');
          }
        };
      });

      refreshIcons();
    }

    if (formPengaduan) {
      formPengaduan.onsubmit = (e) => {
        e.preventDefault();

        const nama = document.getElementById('lapor-nama').value.trim();
        const alamat = document.getElementById('lapor-alamat').value.trim();
        const wa = document.getElementById('lapor-wa').value.trim();
        const kategori = document.getElementById('lapor-kategori').value;
        const pesan = document.getElementById('lapor-pesan').value.trim();

        if (!nama || !alamat || !pesan || !kategori) {
          alert('Mohon lengkapi seluruh kolom formulir pengaduan.');
          return;
        }

        const now = new Date();
        const tglStr = now.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
        const jamStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

        const waMessage = 
`*PENGADUAN / ASPIRASI WARGA RT 04*
------------------------------------------------
Nama: ${nama}
Alamat: ${alamat}
Kontak: ${wa}
Kategori: ${kategori}
Waktu: ${tglStr}, ${jamStr} WIB

Rincian Laporan:
${pesan}
------------------------------------------------
Dikirim melalui Portal Warga RT 04 Sukamaju`;

        const encodedWa = encodeURIComponent(waMessage);
        const waUrl = `https://wa.me/${info.noWhatsAppLaporan}?text=${encodedWa}`;

        window.open(waUrl, '_blank');
        formPengaduan.reset();
        showToast('Pesan telah diformat dan diarahkan ke WhatsApp Pengurus RT.');
      };
    }
  };

  // ----------------------------------------------------------------------------
  // 7. MODAL LOGIN & SINKRONISASI
  // ----------------------------------------------------------------------------
  const initAuthAndSyncModals = () => {
    const modalLogin = document.getElementById('modal-login');
    const btnOpenLogin = document.getElementById('btn-open-login');
    const mobileBtnLogin = document.getElementById('mobile-btn-login');
    const modalLoginClose = document.getElementById('modal-login-close');
    const btnCancelLogin = document.getElementById('btn-cancel-login');
    const formAdminLogin = document.getElementById('form-admin-login');
    const loginErrorMsg = document.getElementById('login-error-msg');
    const btnTopbarLogout = document.getElementById('btn-topbar-logout');
    const toolbarBtnLogout = document.getElementById('toolbar-btn-logout');
    const toolbarBtnResetData = document.getElementById('toolbar-btn-reset-data');

    const openLoginModal = () => {
      if (isAdminLoggedIn()) {
        if (confirm("Keluar dari Mode Pengurus RT?")) {
          setAdminAuth(false);
          showToast("Berhasil keluar dari mode pengurus.", "info");
        }
        return;
      }
      if (!modalLogin) return;
      if (loginErrorMsg) loginErrorMsg.classList.add('hidden');
      document.getElementById('admin-username').value = '';
      document.getElementById('admin-password').value = '';
      modalLogin.classList.add('active');
      document.body.style.overflow = 'hidden';
      refreshIcons();
    };

    const closeLoginModal = () => {
      if (!modalLogin) return;
      modalLogin.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (btnOpenLogin) btnOpenLogin.onclick = openLoginModal;
    if (mobileBtnLogin) mobileBtnLogin.onclick = openLoginModal;
    if (modalLoginClose) modalLoginClose.onclick = closeLoginModal;
    if (btnCancelLogin) btnCancelLogin.onclick = closeLoginModal;

    const handleLogout = () => {
      setAdminAuth(false);
      showToast("Kembali ke mode warga biasa (read-only).", "info");
    };

    if (btnTopbarLogout) btnTopbarLogout.onclick = handleLogout;
    if (toolbarBtnLogout) toolbarBtnLogout.onclick = handleLogout;
    if (toolbarBtnResetData) toolbarBtnResetData.onclick = resetData;

    // Toggle lihat/sembunyikan kata sandi
    const btnTogglePw = document.getElementById('btn-toggle-pw');
    const inputAdminPw = document.getElementById('admin-password');
    const iconTogglePw = document.getElementById('icon-toggle-pw');
    if (btnTogglePw && inputAdminPw) {
      btnTogglePw.onclick = () => {
        const isPw = inputAdminPw.type === 'password';
        inputAdminPw.type = isPw ? 'text' : 'password';
        btnTogglePw.setAttribute('title', isPw ? 'Sembunyikan Kata Sandi' : 'Lihat Kata Sandi');
        if (iconTogglePw) {
          iconTogglePw.setAttribute('data-lucide', isPw ? 'eye-off' : 'eye');
          refreshIcons();
        }
      };
    }

    if (formAdminLogin) {
      formAdminLogin.onsubmit = (e) => {
        e.preventDefault();
        const usn = document.getElementById('admin-username').value.trim();
        const pw = document.getElementById('admin-password').value;
        const validUsn = (currentData.auth && currentData.auth.adminUsername) || 'admin';
        const validPw = (currentData.auth && currentData.auth.adminPassword) || 'adminrt04';

        if (usn === validUsn && pw === validPw) {
          setAdminAuth(true);
          closeLoginModal();
          showToast("Mode Pengurus RT Aktif (Fitur CRUD Siap Digunakan).");
        } else {
          if (loginErrorMsg) loginErrorMsg.classList.remove('hidden');
        }
      };
    }

    const modalSync = document.getElementById('modal-sync-data');
    const modalSyncClose = document.getElementById('modal-sync-close');
    const toolbarBtnSyncData = document.getElementById('toolbar-btn-sync-data');
    const syncCodePreview = document.getElementById('sync-code-preview');
    const btnCopyDataJs = document.getElementById('btn-copy-data-js');
    const btnDownloadDataJs = document.getElementById('btn-download-data-js');

    const generateDataJsString = () => {
      return `/**
 * ==============================================================================
 * DATA KONFIGURASI PORTAL DIGITAL RT 04
 * ==============================================================================
 * Diperbarui dari Panel Pengurus RT: ${new Date().toLocaleString('id-ID')}
 * ==============================================================================
 */

window.RT_DATA = ${JSON.stringify(currentData, null, 2)};
`;
    };

    const openSyncModal = () => {
      if (!modalSync) return;
      if (syncCodePreview) syncCodePreview.value = generateDataJsString();
      modalSync.classList.add('active');
      document.body.style.overflow = 'hidden';
      refreshIcons();
    };

    const closeSyncModal = () => {
      if (!modalSync) return;
      modalSync.classList.remove('active');
      document.body.style.overflow = '';
    };

    if (toolbarBtnSyncData) toolbarBtnSyncData.onclick = openSyncModal;
    if (modalSyncClose) modalSyncClose.onclick = closeSyncModal;

    if (btnCopyDataJs) {
      btnCopyDataJs.onclick = () => {
        const codeStr = generateDataJsString();
        navigator.clipboard.writeText(codeStr).then(() => {
          showToast("Kode data.js disalin ke clipboard.");
        }).catch(() => {
          syncCodePreview.select();
          document.execCommand('copy');
          showToast("Kode data.js disalin.");
        });
      };
    }

    if (btnDownloadDataJs) {
      btnDownloadDataJs.onclick = () => {
        const codeStr = generateDataJsString();
        const blob = new Blob([codeStr], { type: 'text/javascript;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'data.js';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast("File data.js berhasil diunduh.");
      };
    }
  };

  // ----------------------------------------------------------------------------
  // 8. MENU MOBILE
  // ----------------------------------------------------------------------------
  const initMobileMenu = () => {
    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-nav-link');

    if (menuBtn && mobileMenu) {
      menuBtn.onclick = () => {
        mobileMenu.classList.toggle('hidden');
      };

      mobileLinks.forEach(link => {
        link.onclick = () => {
          mobileMenu.classList.add('hidden');
        };
      });
    }
  };

  // ----------------------------------------------------------------------------
  // BOOTSTRAP
  // ----------------------------------------------------------------------------
  const renderAll = () => {
    initIdentityAndHero();
    initProfilAndPengurus();
    initPengumuman();
    initKontakDarurat();
    initLayananAndForm();
    updateAuthUI();
    refreshIcons();
  };

  renderAll();
  initAuthAndSyncModals();
  initMobileMenu();
});
