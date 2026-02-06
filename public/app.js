// /home/fillahalghifari01/teman/public/app.js

function inisialisasi() {
    // Coba ambil nama dari localStorage dulu untuk tampilan cepat
    const namaLokal = localStorage.getItem('namaUser');
    document.getElementById('sapaan').innerText = `Halo, ${namaLokal || 'Teman'}!`;

    // Kemudian, verifikasi dan update dari Firestore
    auth.onAuthStateChanged(user => {
        if (user) {
            const userRef = firestore.collection('users').doc(user.uid);
            userRef.get().then(doc => {
                if (doc.exists && doc.data().nama) {
                    const namaFirestore = doc.data().nama;
                    document.getElementById('sapaan').innerText = `Halo, ${namaFirestore}!`;
                    localStorage.setItem('namaUser', namaFirestore); // Sinkronkan kembali ke localStorage
                }
            });
        }
    });

    renderCalendar();
}

function renderCalendar() {
    const box = document.getElementById('wadahAngka');
    const monthLabel = document.getElementById('calMonthDisplay');
    if (!box) return;

    box.innerHTML = "";
    const skrg = new Date();
    const thn = skrg.getFullYear();
    const bln = skrg.getMonth();
    const tglSkrg = skrg.getDate();

    const namaBulan = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
    monthLabel.innerText = `${namaBulan[bln]} ${thn}`;

    let tgl1 = new Date(thn, bln, 1).getDay();
    const offset = (tgl1 === 0 ? 6 : tgl1 - 1);
    const jmlHari = new Date(thn, bln + 1, 0).getDate();

    // Ambil history dari LocalStorage (hanya untuk penandaan kalender)
    const moodLogs = JSON.parse(localStorage.getItem('moodLogs') || "[]");
    const histori = moodLogs.map(log => log.tanggal);

    for (let i = 0; i < offset; i++) {
        const empty = document.createElement('div');
        empty.className = 'cal-cell bg-transparent';
        box.appendChild(empty);
    }

    for (let d = 1; d <= jmlHari; d++) {
        const cell = document.createElement('div');
        cell.className = 'cal-cell';
        cell.innerText = d;

        const tglCek = `${thn}-${String(bln + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        
        if (d === tglSkrg) cell.classList.add('today');
        if (histori.includes(tglCek)) cell.classList.add('filled');
        
        box.appendChild(cell);
    }
}

async function prosesAI() {
    // 1. Cek Jeda Waktu (Rate Limiting di Sisi Client)
    const waktuTerakhir = localStorage.getItem('waktuProsesTerakhir');
    const waktuSekarang = new Date().getTime();
    const enamJam = 6 * 60 * 60 * 1000;

    if (waktuTerakhir && (waktuSekarang - waktuTerakhir < enamJam)) {
        const sisaWaktu = enamJam - (waktuSekarang - waktuTerakhir);
        const jam = Math.floor(sisaWaktu / (60 * 60 * 1000));
        const menit = Math.ceil((sisaWaktu % (60 * 60 * 1000)) / (60 * 1000));
        alert(`Kamu baru saja bertanya. Istirahat dulu ya, coba lagi dalam ${jam} jam ${menit} menit.`);
        return;
    }

    // 2. Ambil Input Data
    const payload = {
        buruk: document.getElementById('halBuruk').value,
        baik: document.getElementById('halBaik').value,
        rencana: document.getElementById('rencana').value,
        suka: document.getElementById('halSuka').value,
        benci: document.getElementById('halBenci').value,
        namaUser: localStorage.getItem('namaUser') || "Teman"
    };

    // Validasi input kosong
    if(!payload.buruk && !payload.baik && !payload.rencana) {
        return alert("Cerita dikit yuk! Isi salah satu kolom untuk memulai.");
    }

    // Cek ketersediaan API Key dari config.js
    if (typeof GEMINI_API_KEY === 'undefined' || !GEMINI_API_KEY) {
        return alert("Harap masukkan Google Gemini API Key Anda di dalam file config.js.");
    }

    // 3. Update UI Loading
    const btn = document.getElementById('btnProses');
    btn.innerText = "Sedang merenung...";
    btn.disabled = true;

    try {
        // 4. Buat prompt untuk AI
        const prompt = `Kamu adalah "Sahabat Refleksi AI", seorang teman virtual yang suportif, bijak, dan memberikan perspektif positif islami disertai deangan hadist yang relevan. Berikan tanggapan singkat (sekitar 3-4 kalimat) untuk temanmu bernama ${payload.namaUser}.
        Berikut ceritanya hari ini:
        - Pengalaman buruk: ${payload.buruk || 'tidak ada'}
        - Hal yang disyukuri: ${payload.baik || 'tidak ada'}
        - Rencana besok: ${payload.rencana || 'tidak ada'}
        - Hal yang disukai: ${payload.suka || 'tidak ada'}
        - Hal yang dibenci: ${payload.benci || 'tidak ada'}
        
        Tanggapanmu harus empatik, memvalidasi perasaannya, dan memberikan semangat. Gunakan bahasa yang santai dan akrab serta bijaksana`;

        // 5. Panggil API Google Gemini secara langsung
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
        });

        const data = await response.json();

        if (response.ok && data.candidates && data.candidates.length > 0) {
            const nasehat = data.candidates[0].content.parts[0].text;
            // Tampilkan Hasil
            document.getElementById('teksAnalisa').innerText = nasehat;
            document.getElementById('hasilAI').classList.remove('hidden');
            document.getElementById('hasilAI').scrollIntoView({ behavior: 'smooth' });

            // Simpan status sukses
            localStorage.setItem('waktuProsesTerakhir', new Date().getTime());
            simpanKeHistory(nasehat);
        } else {
            const errorMsg = data.error ? data.error.message : "Gagal mengambil nasehat dari AI. Pastikan API Key valid.";
            throw new Error(errorMsg);
        }

    } catch (error) {
        console.error("Error:", error);
        document.getElementById('teksAnalisa').innerText = `Maaf, aku sedang pening. Coba lagi nanti! (${error.message})`;
        document.getElementById('hasilAI').classList.remove('hidden');
    } finally {
        // Kembalikan Tombol
        btn.innerText = "Tanya Sahabat AI";
        btn.disabled = false;
    }
}

function simpanKeHistory(nasehatAI) {
    const skrg = new Date();
    const tglHariIni = skrg.toISOString().split('T')[0]; // Format YYYY-MM-DD
    
    let histori = JSON.parse(localStorage.getItem('moodLogs') || "[]");
    
    const index = histori.findIndex(item => item.tanggal === tglHariIni);

    // Kumpulkan semua data inputan jurnal
    const dataJurnal = {
        buruk: document.getElementById('halBuruk').value,
        baik: document.getElementById('halBaik').value,
        rencana: document.getElementById('rencana').value,
        suka: document.getElementById('halSuka').value,
        benci: document.getElementById('halBenci').value,
        nasehat: nasehatAI || "" // Simpan juga nasehat dari AI
    };
    
    const skor = 3; // Contoh skor netral

    if (index > -1) {
        // Update entri yang sudah ada untuk hari ini
        histori[index].data = dataJurnal;
    } else {
        histori.push({ tanggal: tglHariIni, skor: skor, data: dataJurnal });
    }
    
    localStorage.setItem('moodLogs', JSON.stringify(histori));
    // renderMoodChart(); // Grafik sekarang di halaman terpisah
    renderCalendar(); // Refresh kalender
}

function shareWA() {
    const teks = document.getElementById('teksAnalisa').innerText;
    window.open(`https://wa.me/?text=${encodeURIComponent("Refleksi AI: " + teks)}`, '_blank');
}

function tampilkanPanduan() {
    document.getElementById('popupPanduan').classList.remove('hidden');
}

function tutupPanduan() {
    document.getElementById('popupPanduan').classList.add('hidden');
}

// Jalankan saat halaman dibuka
window.onload = inisialisasi;