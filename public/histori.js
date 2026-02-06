document.addEventListener('DOMContentLoaded', function() {
    const container = document.getElementById('container-histori');
    if (!container) return;

    // 1. Ambil data dari localStorage
    let histori = JSON.parse(localStorage.getItem('moodLogs') || "[]");

    // 2. Filter data: hapus entri yang lebih tua dari 30 hari
    const batasWaktu = new Date();
    batasWaktu.setDate(batasWaktu.getDate() - 30);

    const historiBaru = histori.filter(entry => {
        const tanggalEntri = new Date(entry.tanggal);
        return tanggalEntri >= batasWaktu;
    });

    // 3. Simpan kembali data yang sudah difilter ke localStorage
    // Ini secara efektif menghapus data lama
    localStorage.setItem('moodLogs', JSON.stringify(historiBaru));

    // 4. Tampilkan data yang tersisa di halaman
    if (historiBaru.length === 0) {
        container.innerHTML = `<p class="text-center text-slate-500 italic">Belum ada riwayat refleksi.</p>`;
        return;
    }

    // Urutkan dari yang terbaru
    historiBaru.sort((a, b) => new Date(b.tanggal) - new Date(a.tanggal));

    historiBaru.forEach(entry => {
        const card = document.createElement('div');
        card.className = 'entry-card p-5';

        const tanggalFormatted = new Date(entry.tanggal).toLocaleDateString('id-ID', {
            weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
        });

        let contentHTML = `<h2 class="font-bold text-lg text-slate-800 mb-2">${tanggalFormatted}</h2>`;

        if (entry.data) {
            if (entry.data.buruk) contentHTML += `<p class="text-sm text-slate-600 mb-1"><strong>🌑 Buruk:</strong> ${entry.data.buruk}</p>`;
            if (entry.data.baik) contentHTML += `<p class="text-sm text-slate-600 mb-1"><strong>☀️ Baik:</strong> ${entry.data.baik}</p>`;
            if (entry.data.rencana) contentHTML += `<p class="text-sm text-slate-600 mb-1"><strong>🚀 Rencana:</strong> ${entry.data.rencana}</p>`;
            if (entry.data.suka) contentHTML += `<p class="text-sm text-slate-600 mb-1"><strong>❤️ Suka:</strong> ${entry.data.suka}</p>`;
            if (entry.data.benci) contentHTML += `<p class="text-sm text-slate-600 mb-1"><strong>💔 Benci:</strong> ${entry.data.benci}</p>`;
            
            if (entry.data.nasehat) {
                contentHTML += `
                    <div class="mt-4 pt-3 border-t border-slate-200">
                        <p class="text-xs font-bold text-amber-700">✨ Nasehat Sahabat AI:</p>
                        <p class="text-sm text-slate-700 italic">${entry.data.nasehat.replace(/\n/g, '<br>')}</p>
                    </div>
                `;
            }
        } else {
            contentHTML += `<p class="text-sm text-slate-500 italic">Data jurnal tidak lengkap untuk tanggal ini.</p>`;
        }

        card.innerHTML = contentHTML;
        container.appendChild(card);
    });
});