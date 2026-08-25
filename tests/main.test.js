const { loadNav } = require('./helpers/loadScript');

const MARKUP = `
    <header class="header">
        <i id="menu-icon"></i>
        <nav class="navbar">
            <a href="#home" class="active">Home</a>
            <a href="#education">Education</a>
            <a href="#contact">Contact</a>
        </nav>
    </header>
    <section id="home"></section>
    <section id="education"></section>
    <section id="contact"></section>
`;

function stubSectionGeometry(geometry) {
    Object.entries(geometry).forEach(([id, { offsetTop, offsetHeight }]) => {
        const section = document.getElementById(id);
        Object.defineProperty(section, 'offsetTop', { value: offsetTop, configurable: true });
        Object.defineProperty(section, 'offsetHeight', { value: offsetHeight, configurable: true });
    });
}

function scrollTo(top) {
    window.scrollY = top;
    window.onscroll();
}

function activeLinks() {
    return Array.from(document.querySelectorAll('header nav a.active')).map(link => link.getAttribute('href'));
}

afterEach(() => {
    window.onscroll = null;
});

describe('mobile menu toggle', () => {
    test('toggles the active class on the icon and the navbar', () => {
        const { menuIcon, navbar } = loadNav(MARKUP);

        menuIcon.onclick();
        expect(menuIcon.classList.contains('active')).toBe(true);
        expect(navbar.classList.contains('active')).toBe(true);

        menuIcon.onclick();
        expect(menuIcon.classList.contains('active')).toBe(false);
        expect(navbar.classList.contains('active')).toBe(false);
    });

    test('closes the menu when a navigation link is clicked', () => {
        const { menuIcon, navbar, navLinks } = loadNav(MARKUP);
        menuIcon.onclick();

        navLinks[1].click();

        expect(menuIcon.classList.contains('active')).toBe(false);
        expect(navbar.classList.contains('active')).toBe(false);
    });
});

describe('scroll spy', () => {
    beforeEach(() => {
        window.scrollY = 0;
    });

    test('marks the link of the section currently in view as active', () => {
        loadNav(MARKUP);
        stubSectionGeometry({
            home: { offsetTop: 0, offsetHeight: 500 },
            education: { offsetTop: 500, offsetHeight: 500 },
            contact: { offsetTop: 1000, offsetHeight: 500 }
        });

        scrollTo(600);

        expect(activeLinks()).toEqual(['#education']);
    });

    test('moves the active class as the user scrolls to another section', () => {
        loadNav(MARKUP);
        stubSectionGeometry({
            home: { offsetTop: 0, offsetHeight: 500 },
            education: { offsetTop: 500, offsetHeight: 500 },
            contact: { offsetTop: 1000, offsetHeight: 500 }
        });

        scrollTo(600);
        scrollTo(1100);

        expect(activeLinks()).toEqual(['#contact']);
    });

    test('leaves the previous active link untouched when no section matches', () => {
        loadNav(MARKUP);
        stubSectionGeometry({
            home: { offsetTop: 0, offsetHeight: 100 },
            education: { offsetTop: 500, offsetHeight: 100 },
            contact: { offsetTop: 1000, offsetHeight: 100 }
        });

        // Active classes are only cleared inside the branch that matches a
        // section, so scrolling into a gap keeps the markup's initial state.
        scrollTo(600);

        expect(activeLinks()).toEqual(['#home']);
    });

    test('activates a section 150px before its top edge reaches the viewport', () => {
        loadNav(MARKUP);
        stubSectionGeometry({
            home: { offsetTop: 0, offsetHeight: 400 },
            education: { offsetTop: 500, offsetHeight: 400 },
            contact: { offsetTop: 1000, offsetHeight: 400 }
        });

        scrollTo(349);
        expect(activeLinks()).toEqual(['#home']);

        scrollTo(350);
        expect(activeLinks()).toEqual(['#education']);
    });

    test('ignores a section that has no matching navigation link', () => {
        loadNav(MARKUP + '<section id="gallery"></section>');
        stubSectionGeometry({
            home: { offsetTop: 0, offsetHeight: 500 },
            education: { offsetTop: 500, offsetHeight: 500 },
            contact: { offsetTop: 1000, offsetHeight: 500 },
            gallery: { offsetTop: 1500, offsetHeight: 500 }
        });

        expect(() => scrollTo(1600)).not.toThrow();
        expect(activeLinks()).toEqual([]);
    });

    test('closes the mobile menu while scrolling', () => {
        const { menuIcon, navbar } = loadNav(MARKUP);
        menuIcon.onclick();
        stubSectionGeometry({
            home: { offsetTop: 0, offsetHeight: 500 },
            education: { offsetTop: 500, offsetHeight: 500 },
            contact: { offsetTop: 1000, offsetHeight: 500 }
        });

        scrollTo(600);

        expect(menuIcon.classList.contains('active')).toBe(false);
        expect(navbar.classList.contains('active')).toBe(false);
    });
});
