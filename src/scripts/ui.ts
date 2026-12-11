import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---------------- Tema ---------------- */
export type Theme = 'light' | 'dark';
export const currentTheme = (): Theme =>
    document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';

function applyTheme(theme: Theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0B1120' : '#F7F9F5');
    window.dispatchEvent(new CustomEvent<Theme>('theme-change', { detail: theme }));
}

/** Cambia el tema con un barrido circular desde (x, y). */
export function toggleTheme(x = innerWidth - 60, y = 40) {
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    const doc = document as Document & { startViewTransition?: (cb: () => void) => { ready: Promise<void> } };
    if (!doc.startViewTransition || reducedMotion()) {
        applyTheme(next);
        return;
    }
    const t = doc.startViewTransition(() => applyTheme(next));
    t.ready.then(() => {
        const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
        document.documentElement.animate(
            { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
            { duration: 700, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
        );
    });
}

/* ---------------- Scroll suave ---------------- */
let lenis: Lenis | null = null;
export const getLenis = () => lenis;

function initSmoothScroll() {
    if (reducedMotion()) return;
    lenis = new Lenis({ lerp: 0.1, anchors: { offset: -90 } });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis?.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
}

/* ---------------- Navegación ---------------- */
function initNav() {
    const wrap = document.querySelector<HTMLElement>('[data-nav]');
    const menu = document.querySelector<HTMLElement>('[data-menu]');
    const burger = document.querySelector<HTMLButtonElement>('[data-burger]');
    if (!wrap) return;

    let lastY = scrollY;
    const onScroll = () => {
        const y = scrollY;
        wrap.classList.toggle('solid', y > 30);
        const menuOpen = menu?.classList.contains('open');
        wrap.classList.toggle('hide', !menuOpen && y > 400 && y > lastY + 4);
        if (y < lastY - 4) wrap.classList.remove('hide');
        lastY = y;
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const closeMenu = () => {
        menu?.classList.remove('open');
        burger?.setAttribute('aria-expanded', 'false');
    };
    burger?.addEventListener('click', () => {
        const open = !menu?.classList.contains('open');
        menu?.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', String(open));
    });
    menu?.querySelectorAll('a').forEach((a) => a.addEventListener('click', closeMenu));
    addEventListener('keydown', (e) => e.key === 'Escape' && closeMenu());

    // Enlace activo según la sección visible
    const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-navlink]')];
    const sections = links
        .map((l) => document.querySelector<HTMLElement>(l.hash))
        .filter((s): s is HTMLElement => !!s);
    if (sections.length) {
        const io = new IntersectionObserver(
            (entries) => entries.forEach((en) => {
                if (en.isIntersecting) {
                    links.forEach((l) => l.classList.toggle('active', l.hash === '#' + en.target.id));
                }
            }),
            { rootMargin: '-45% 0px -50% 0px' },
        );
        sections.forEach((s) => io.observe(s));
    }

    document.querySelectorAll<HTMLButtonElement>('[data-theme-toggle]').forEach((btn) =>
        btn.addEventListener('click', () => {
            const r = btn.getBoundingClientRect();
            toggleTheme(r.left + r.width / 2, r.top + r.height / 2);
        }),
    );
}

/* ---------------- Entradas al hacer scroll ---------------- */
function initReveals() {
    const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
    if (reducedMotion() || !('IntersectionObserver' in window)) {
        els.forEach((el) => el.classList.add('is-in'));
        return;
    }
    const io = new IntersectionObserver(
        (entries) => entries.forEach((en) => {
            if (en.isIntersecting) {
                en.target.classList.add('is-in');
                io.unobserve(en.target);
            }
        }),
        { rootMargin: '0px 0px -10% 0px' },
    );
    els.forEach((el) => io.observe(el));
}

/* ---------------- Contadores ---------------- */
function initCounters() {
    const els = document.querySelectorAll<HTMLElement>('[data-count]');
    const run = (el: HTMLElement) => {
        const end = Number(el.dataset.count);
        if (reducedMotion()) { el.textContent = String(end); return; }
        const obj = { v: 0 };
        gsap.to(obj, { v: end, duration: 1.8, ease: 'power3.out', delay: Number(el.dataset.delay || 0), onUpdate: () => { el.textContent = String(Math.round(obj.v)); } });
    };
    const io = new IntersectionObserver((entries) => entries.forEach((en) => {
        if (en.isIntersecting) { run(en.target as HTMLElement); io.unobserve(en.target); }
    }));
    els.forEach((el) => io.observe(el));
}

/* ---------------- Botones magnéticos ---------------- */
function initMagnetic() {
    if (!finePointer() || reducedMotion()) return;
    document.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((el) => {
        const strength = Number(el.dataset.magnetic) || 0.3;
        const xTo = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
        const yTo = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            xTo((e.clientX - r.left - r.width / 2) * strength);
            yTo((e.clientY - r.top - r.height / 2) * strength);
        });
        el.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
    });
}

/* ---------------- Tarjetas: brillo + inclinación 3D ---------------- */
function initCards() {
    if (!finePointer()) return;
    document.querySelectorAll<HTMLElement>('.card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        });
    });
    if (reducedMotion()) return;
    document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
        const max = Number(el.dataset.tilt) || 8;
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            gsap.to(el, { rotateY: px * max, rotateX: -py * max, transformPerspective: 900, duration: 0.5, ease: 'power2.out' });
        });
        el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: 0.8, ease: 'elastic.out(1, 0.5)' }));
    });
}

/* ---------------- Años dinámicos ---------------- */
function initYears() {
    const y = new Date().getFullYear();
    document.querySelectorAll<HTMLElement>('[data-years-since]').forEach((el) => {
        el.textContent = String(y - Number(el.dataset.yearsSince));
    });
    document.querySelectorAll<HTMLElement>('[data-current-year]').forEach((el) => { el.textContent = String(y); });
}

export function initUI() {
    initYears();
    initSmoothScroll();
    initNav();
    initReveals();
    initCounters();
    initMagnetic();
    initCards();
}

export { gsap, ScrollTrigger };
