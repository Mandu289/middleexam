// Lấy các phần tử cần dùng
const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('header nav a');

if (!menuIcon) {
    console.error('main.js: missing element "#menu-icon"; the mobile menu toggle is disabled.');
}

if (!navbar) {
    console.error('main.js: missing element ".navbar"; navigation behaviour is disabled.');
}

const missingNavLinkWarnings = new Set();

function closeMenu() {
    if (menuIcon) {
        menuIcon.classList.remove('active');
    }
    if (navbar) {
        navbar.classList.remove('active');
    }
}

// Bật/tắt menu khi click icon menu
if (menuIcon && navbar) {
    menuIcon.addEventListener('click', () => {
        menuIcon.classList.toggle('active');
        navbar.classList.toggle('active');
    });
}

// Xử lý active menu khi scroll
window.addEventListener('scroll', () => {
    const top = window.scrollY;

    sections.forEach(sec => {
        const id = sec.getAttribute('id');
        if (!id) {
            return;
        }

        const offset = sec.offsetTop - 150;
        const height = sec.offsetHeight;

        if (top >= offset && top < offset + height) {
            const targetLink = document.querySelector(
                `header nav a[href*="${CSS.escape(id)}"]`
            );
            if (!targetLink) {
                if (!missingNavLinkWarnings.has(id)) {
                    missingNavLinkWarnings.add(id);
                    console.warn(`main.js: section "#${id}" has no matching nav link.`);
                }
                return;
            }

            navLinks.forEach(link => link.classList.remove('active'));
            targetLink.classList.add('active');
        }
    });

    // Khi scroll thì ẩn menu mobile đi
    closeMenu();
});

// Tự động đóng menu khi click vào một link (trên mobile)
navLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
});
