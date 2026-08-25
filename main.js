// Lấy các phần tử cần dùng
const menuIcon = qs('#menu-icon');
const navbar = qs('.navbar');
const sections = qsa('section');
const navLinks = qsa('header nav a');
const setMenuOpen = open => setClass([menuIcon, navbar], 'active', open);

// Bật/tắt menu khi click icon menu
menuIcon.onclick = () => {
    setMenuOpen(!navbar.classList.contains('active'));
};

// Xử lý active menu khi scroll
window.onscroll = () => {
    let top = window.scrollY;

    sections.forEach(sec => {
        let offset = sec.offsetTop - 150;
        let height = sec.offsetHeight;
        let id = sec.getAttribute('id');

        if (top >= offset && top < offset + height) {
            setClass(navLinks, 'active', false);
            const targetLink = qs('header nav a[href*=' + id + ']');
            if (targetLink) {
                setClass(targetLink, 'active', true);
            }
        }
    });

    // Khi scroll thì ẩn menu mobile đi
    setMenuOpen(false);
};

// Tự động đóng menu khi click vào một link (trên mobile)
navLinks.forEach(link => {
    link.addEventListener('click', () => {
        setMenuOpen(false);
    });
});
