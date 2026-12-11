document.addEventListener('DOMContentLoaded', () => {

    // --- MODO OSCURO CON ANIMACIÓN ---
    // El tema inicial ya se aplica en el <head> para evitar parpadeo;
    // aquí solo se sincroniza el botón y se maneja el cambio.
    const themeToggle = document.getElementById('darkModeSwitch');
    const htmlElement = document.documentElement;
    const applyTheme = (theme) => {
        htmlElement.setAttribute('data-bs-theme', theme);
        localStorage.setItem('theme', theme);
        if (themeToggle) themeToggle.classList.toggle('dark', theme === 'dark');
    };
    applyTheme(htmlElement.getAttribute('data-bs-theme') || 'light');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const isDark = htmlElement.getAttribute('data-bs-theme') === 'dark';
            applyTheme(isDark ? 'light' : 'dark');
        });
    }

    // --- NAVBAR DINÁMICA (EFECTO TRANSPARENTE A SÓLIDO) ---
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        let ticking = false;
        const updateNavbar = () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
            ticking = false;
        };
        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(updateNavbar);
                ticking = true;
            }
        }, { passive: true });
        updateNavbar();
    }

    // --- AÑOS DE EXPERIENCIA Y AÑO DEL FOOTER SIEMPRE ACTUALIZADOS ---
    const currentYear = new Date().getFullYear();
    document.querySelectorAll('[data-years-since]').forEach(el => {
        el.textContent = currentYear - Number(el.dataset.yearsSince);
    });
    document.querySelectorAll('.current-year').forEach(el => {
        el.textContent = currentYear;
    });

    // --- ANIMACIONES AL SCROLLEAR ---
    const itemsToObserve = document.querySelectorAll('.project-list-item, .timeline-container, .social-sidebar');
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        itemsToObserve.forEach((item, index) => {
            // Pequeño retraso para que los elementos aparezcan de forma escalonada
            item.style.transitionDelay = `${Math.min(index * 100, 500)}ms`;
            observer.observe(item);
        });
    } else {
        itemsToObserve.forEach(item => item.classList.add('visible'));
    }

});
