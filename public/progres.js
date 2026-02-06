document.addEventListener('DOMContentLoaded', function() {
    renderMoodChart();
});

function renderMoodChart() {
    const histori = JSON.parse(localStorage.getItem('moodLogs') || "[]");
    
    const last7Days = histori.slice(-7);
    const labels = last7Days.map(item => {
        const date = new Date(item.tanggal);
        return date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    });
    const dataMood = last7Days.map(item => item.skor);

    const ctx = document.getElementById('moodChart').getContext('2d');
    
    if (window.myChart) window.myChart.destroy();

    window.myChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Skor Mood',
                data: dataMood,
                borderColor: '#fbbf24',
                backgroundColor: 'rgba(251, 191, 36, 0.2)',
                fill: true,
                tension: 0.4,
                pointBackgroundColor: '#b45309',
                pointRadius: 4
            }]
        },
        options: {
            scales: { y: { beginAtZero: true, max: 5 } }
        }
    });
}