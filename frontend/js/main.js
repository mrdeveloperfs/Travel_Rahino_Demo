
// ========================================
// Travela - Main JavaScript
// ========================================

const API_BASE = '/api';
const API_ORIGIN = API_BASE.replace(/\/api\/?$/, '');
function resolveTravelaImage(imagePath) {
    if (!imagePath || imagePath === 'default-tour.jpg') return 'https://placehold.co/640x420?text=Travela';
    if (/^https?:\/\//i.test(imagePath)) return imagePath;
    return `${API_ORIGIN}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
}


// ========================================
// منوی موبایل
// ========================================

function toggleMenu() {

    const menu =
        document.getElementById('navbarMenu');

    if (menu) {
        menu.classList.toggle('open');
    }
}


// اسلایدر صفحه اصلی توسط index.html مدیریت می‌شود تا محتوای پویا از پنل ادمین پشتیبانی شود.


// ========================================
// رفتن به صفحه رزرو
// ========================================

function openBooking(tourId) {

    if (!tourId) {

        console.error(
            'Booking: tourId is missing'
        );

        return;
    }

    window.location.href =
        `pages/booking.html?tourId=${encodeURIComponent(tourId)}`;
}


// ========================================
// رزرو از طریق Event Delegation
// ========================================
//
// این بخش باعث می‌شود حتی اگر کارت‌های
// تور به صورت Dynamic ساخته شوند، سیستم
// رزرو جدید اجرا شود.
//

document.addEventListener(
    'click',
    function (event) {

        const button =
            event.target.closest(
                '.btn-book, .btn-book-now, [data-book-tour]'
            );

        if (!button) return;


        const href =
            button.getAttribute('href');


        // اگر لینک از قبل tourId دارد
        if (
            href &&
            href.includes('booking.html?tourId=')
        ) {

            event.preventDefault();

            window.location.href = href;

            return;
        }


        // اگر data-tour-id دارد
        const tourId =
            button.dataset.tourId;


        if (tourId) {

            event.preventDefault();

            openBooking(tourId);

            return;
        }

    },
    true
);


// ========================================
// احراز هویت
// ========================================

function checkAuthStatus() {

    const token =
        localStorage.getItem('token');

    const userData =
        localStorage.getItem('user');


    if (token && userData) {

        const authItem =
            document.querySelector('.auth-item');

        const dashboardItem =
            document.querySelector('.dashboard-item');


        if (authItem) {
            authItem.style.display =
                'none';
        }


        if (dashboardItem) {
            dashboardItem.style.display =
                'block';
        }
    }
}


// ========================================
// جستجوی تور
// ========================================

async function searchTours() {

    const input =
        document.getElementById('searchInput');

    if (!input) return;

    const query =
        input.value.trim();


    if (!query) {

        alert(
            'لطفاً کلمه جستجو را وارد کنید.'
        );

        return;
    }


    try {

        const response =
            await fetch(
                `${API_BASE}/tours`
            );


        if (!response.ok) {

            throw new Error(
                'خطا در دریافت تورها'
            );
        }


        const tours =
            await response.json();


        const results =
            tours.filter(tour => {

                const text =
                    `${tour.title || ''}
                     ${tour.origin || ''}
                     ${tour.destination || ''}
                     ${tour.category || ''}`
                    .toLowerCase();

                return text.includes(
                    query.toLowerCase()
                );
            });


        const packagesContainer =
            document.getElementById(
                'packagesContainer'
            );


        if (!packagesContainer) return;


        renderPackages(results);


    } catch (error) {

        console.error(
            'خطا در جستجوی تور:',
            error
        );

        alert(
            'خطا در جستجوی تورها.'
        );
    }
}


// ========================================
// نمایش تورها
// ========================================

function renderPackages(tours) {

    const container =
        document.getElementById(
            'packagesContainer'
        );


    if (!container) return;


    if (!tours.length) {

        container.innerHTML = `
            <div style="
                width:100%;
                text-align:center;
                padding:3rem;
            ">
                <i class="fas fa-search"
                   style="font-size:3rem;color:#94a3b8;">
                </i>

                <p style="margin-top:1rem;">
                    توری پیدا نشد.
                </p>
            </div>
        `;

        return;
    }


    container.innerHTML =
        tours.map(tour => {

            const price =
                tour.discountPrice ??
                tour.price ??
                0;


            return `
                <div class="col-lg-4 col-md-6">

                    <div class="package-card">

                        <div class="package-img">

                            <img
                                src="${resolveTravelaImage(tour.image)}" onerror="this.onerror=null;this.src='https://placehold.co/640x420?text=Travela';"
                                alt="${tour.title || 'تور'}"
                                loading="lazy"
                            >

                            <span class="package-price">
                                $${price}
                            </span>

                        </div>


                        <div class="package-body">

                            <h5>
                                ${tour.title || 'تور'}
                            </h5>

                            <p>
                                ${tour.origin || ''}
                                →
                                ${tour.destination || ''}
                            </p>

                        </div>


                        <div class="package-footer">

                            <a
                                href="pages/booking.html?tourId=${encodeURIComponent(tour.id)}"
                                class="btn-book"
                            >
                                رزرو
                            </a>

                        </div>

                    </div>

                </div>
            `;

        }).join('');
}


// ========================================
// بارگذاری تورها
// ========================================

async function loadPackages() {

    const container =
        document.getElementById(
            'packagesContainer'
        );


    if (!container) return;


    try {

        const response =
            await fetch(
                `${API_BASE}/tours`
            );


        if (!response.ok) {

            throw new Error(
                'خطا در دریافت تورها'
            );
        }


        const tours =
            await response.json();


        renderPackages(
            Array.isArray(tours)
                ? tours
                : []
        );


    } catch (error) {

        console.error(
            'خطا در بارگذاری تورها:',
            error
        );

        /*
         * عمداً اطلاعات نمونه نمایش نمی‌دهیم.
         *
         * چون IDهای نمونه در frontend
         * در دیتابیس وجود ندارند و باعث
         * خطای رزرو می‌شوند.
         */

        container.innerHTML = `
            <div style="
                width:100%;
                text-align:center;
                padding:3rem;
            ">
                <i class="fas fa-exclamation-triangle"
                   style="font-size:3rem;color:#f59e0b;">
                </i>

                <p style="margin-top:1rem;">
                    امکان دریافت تورها وجود ندارد.
                </p>
            </div>
        `;
    }
}


// ========================================
// DOM Ready
// ========================================

document.addEventListener(
    'DOMContentLoaded',
    function () {

        loadPackages();

        checkAuthStatus();

    }
);

