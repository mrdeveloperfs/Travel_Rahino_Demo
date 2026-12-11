/* =========================================
   تنظیمات اولیه
========================================= */
const API_BASE = '/api';
const token = localStorage.getItem('token');

// بررسی احراز هویت
if (!token) {
    window.location.href = 'login.html';
}

/* =========================================
   مدیریت تم (Dark/Light)
========================================= */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
let currentTheme = localStorage.getItem('theme') || 'light';

function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    localStorage.setItem('theme', theme);
    currentTheme = theme;
}

themeToggle.addEventListener('click', () => {
    setTheme(currentTheme === 'light' ? 'dark' : 'light');
});

// اعمال تم اولیه
setTheme(currentTheme);

/* =========================================
   مدیریت سایدبار در موبایل
========================================= */
const sidebarToggle = document.getElementById('sidebarToggle');
const sidebar = document.getElementById('sidebar');

sidebarToggle.addEventListener('click', () => {
    sidebar.classList.toggle('open');
});

// بستن سایدبار با کلیک بیرون از آن در موبایل
document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768 &&
        !sidebar.contains(e.target) &&
        !sidebarToggle.contains(e.target)) {
        sidebar.classList.remove('open');
    }
});

/* =========================================
   جابجایی بین صفحات (بدون رفرش)
========================================= */
function switchPage(page) {
    // تغییر عنوان
    const titles = {
        dashboard: 'داشبورد مدیریت',
        tours: 'مدیریت تورها',
        users: 'مدیریت کاربران',
        bookings: 'مدیریت رزروها',
        settings: 'تنظیمات'
    };
    document.getElementById('pageTitle').textContent = titles[page] || 'داشبورد';

    // تغییر کلاس فعال در منو
    document.querySelectorAll('.nav-link').forEach(el => el.classList.remove('active'));
    document.querySelector(`.nav-link[data-page="${page}"]`).classList.add('active');

    // تغییر صفحه
    document.querySelectorAll('.page-content').forEach(el => el.classList.remove('active'));
    document.getElementById(`page-${page}`).classList.add('active');

    // اگر داشبورد است، آمار را بارگذاری کن
    if (page === 'dashboard') {
        loadStats();
    }
}

/* =========================================
   بارگذاری آمار (API)
========================================= */
async function loadStats() {
    try {
        const res = await fetch(`${API_BASE}/admin/stats`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await res.json();

        if (res.ok) {
            document.getElementById('totalUsers').textContent = data.totalUsers || 0;
            document.getElementById('totalTours').textContent = data.totalTours || 0;
            document.getElementById('totalBookings').textContent = data.totalBookings || 0;
            document.getElementById('totalRevenue').textContent = '$' + (data.revenue || 0);

            renderCharts(data);
        }
    } catch (error) {
        console.error('خطا در بارگذاری آمار:', error);
    }
}

/* =========================================
   رسم چارت‌ها
========================================= */
let monthlyChartInstance = null;
let popularChartInstance = null;

function renderCharts(data) {
    const months = data.monthlyBookings?.map(d => d.month) || [];
    const counts = data.monthlyBookings?.map(d => d.count) || [];

    // چارت ماهانه
    const ctx1 = document.getElementById('monthlyChart').getContext('2d');
    if (monthlyChartInstance) monthlyChartInstance.destroy();
	monthlyChartInstance = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: months,
            datasets: [{
                label: 'تعداد رزرو',
                data: counts,
                borderColor: '#3b82f6',
                backgroundColor: 'rgba(59, 130, 246, 0.1)',
                fill: true,
                tension: 0.4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });

    // چارت تورهای پرطرفدار
    const labels = data.popularTours?.map(t => t.Tour?.title || 'نامشخص') || [];
    const values = data.popularTours?.map(t => parseInt(t.bookingCount)) || [];

    const ctx2 = document.getElementById('popularChart').getContext('2d');
    if (popularChartInstance) popularChartInstance.destroy();
    popularChartInstance = new Chart(ctx2, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'تعداد رزرو',
                data: values,
                backgroundColor: '#f59e0b',
                borderRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });
}

/* =========================================
   فرم ثبت تور (API)
========================================= */
document.getElementById('tourForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const tourData = {
        title: document.getElementById('tourTitle').value,
        location: document.getElementById('tourLocation').value,
        price: parseFloat(document.getElementById('tourPrice').value),
        duration: parseInt(document.getElementById('tourDuration').value),
        description: 'توضیحات پیش‌فرض',
        startDate: new Date().toISOString().split('T')[0],
        endDate: new Date().toISOString().split('T')[0]
    };

    try {
        const res = await fetch(`${API_BASE}/admin/tours`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify(tourData)
        });

        const data = await res.json();

        if (res.ok) {
            alert('✅ تور با موفقیت ثبت شد!');
            document.getElementById('tourForm').reset();
        } else {
            alert('❌ خطا: ' + (data.message || 'خطای ناشناخته'));
        }
    } catch (error) {
        alert('❌ خطا در ارتباط با سرور');
    }
});

/* =========================================
   خروج از سیستم
========================================= */
function logout() {
    if (confirm('آیا مطمئن هستید که می‌خواهید خارج شوید؟')) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'login.html';
    }
}

/* =========================================
   بارگذاری اولیه
========================================= */
document.addEventListener('DOMContentLoaded', () => {
    switchPage('dashboard');
});