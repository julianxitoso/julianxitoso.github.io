// Contenido del portafolio: editar aquí los textos sin tocar el diseño.

export const persona = {
    nombre: 'Julián Narváez',
    nombreCompleto: 'José Julián Narváez Martínez',
    titulo: 'Ingeniero de Sistemas Full Stack',
    email: 'julianxitoso@gmail.com',
    whatsapp: '573146568042',
    github: 'https://github.com/julianxitoso',
    linkedin: 'https://www.linkedin.com/in/jose-julian-narvaez-martinez-b85b6758/',
    ubicacion: 'Popayán, Colombia',
    zonaHoraria: 'COT (UTC-5)',
    idiomas: 'Español (nativo) · Inglés (intermedio)',
    cv: '/CV_Julian_Narvaez.pdf',
    formspree: 'https://formspree.io/f/mbddljvn',
    sitio: 'https://julianxitoso.github.io',
};

export const whatsappLink = (mensaje: string) =>
    `https://wa.me/${persona.whatsapp}?text=${encodeURIComponent(mensaje)}`;

export const nav = [
    { href: '#servicios', label: 'Servicios' },
    { href: '#trayectoria', label: 'Trayectoria' },
    { href: '#stack', label: 'Stack' },
    { href: '#proyectos', label: 'Proyectos' },
    { href: '#articulos', label: 'Artículos' },
    { href: '#contacto', label: 'Contacto' },
];

export const hero = {
    badge: 'Disponible para freelance y trabajo remoto',
    titulo: ['Transformo', 'procesos', 'en'],
    tituloDestacado: ['sistemas', 'que', 'trabajan', 'solos'],
    lead: 'Ingeniero de Sistemas Full Stack con 15+ años construyendo software a la medida, automatizaciones e infraestructura que ahorran tiempo y dinero a las empresas.',
    stats: [
        { valor: 15, sufijo: '+', label: 'años de experiencia' },
        { valor: 7, sufijo: '+', label: 'proyectos entregados' },
        { valor: 70, sufijo: '%', label: 'reducción en tiempos' },
    ],
};

export const sobreMi = {
    parrafos: [
        'Soy <strong>Julián Narváez</strong>, Ingeniero de Sistemas con una misión clara: <em>hacer que la tecnología trabaje para tu negocio, no al revés</em>.',
        'Por más de 15 años he ayudado a empresas a transformar sus procesos con soluciones a la medida. Mi enfoque es simple: entender tu problema y construir la herramienta que lo resuelve, sin vueltas ni sobrecostos.',
    ],
    logros: [
        { fuerte: '+500 horas de trabajo manual ahorradas', texto: 'con automatizaciones inteligentes' },
        { fuerte: '4+ sistemas internos', texto: 'desarrollados desde cero que optimizan operaciones diarias' },
        { fuerte: 'Infraestructura TI sin incidentes críticos', texto: 'por más de 3 años consecutivos' },
    ],
};

export const servicios = [
    {
        icono: 'icono-web', titulo: 'Desarrollo Web Full Stack', destacado: true,
        texto: 'Aplicaciones web empresariales a medida con PHP, Python y MySQL. Desde sistemas de gestión hasta plataformas completas.',
        items: ['Arquitectura escalable', 'UI/UX intuitiva', 'Código mantenible'],
    },
    {
        icono: 'icono-automatizacion', titulo: 'Automatización de Procesos', destacado: true,
        texto: 'Scripts inteligentes en Python/PHP que eliminan tareas repetitivas y reducen errores humanos.',
        items: ['Web scraping y recopilación de datos', 'Procesamiento automático de archivos', 'Integración entre sistemas'],
    },
    {
        icono: 'icono-paginas', titulo: 'Páginas Web y E-commerce',
        texto: 'Landing pages, sitios corporativos y tiendas online rápidas y pensadas para convertir visitantes en clientes.',
        items: ['Landing pages de alto impacto', 'Tiendas virtuales', 'Sitios corporativos'],
    },
    {
        icono: 'icono-infraestructura', titulo: 'Infraestructura TI',
        texto: 'Gestión integral de servidores Linux/Windows, rendimiento y continuidad del negocio.',
        items: ['Configuración y mantenimiento', 'Backup y recuperación', 'Monitoreo proactivo'],
    },
    {
        icono: 'icono-seguridad', titulo: 'Auditoría y Seguridad',
        texto: 'Evaluación de vulnerabilidades, buenas prácticas y cumplimiento normativo.',
        items: ['Análisis de seguridad', 'Políticas y procedimientos', 'Gestión de incidentes'],
    },
    {
        icono: 'icono-consultoria', titulo: 'Transformación Digital',
        texto: 'Identifico oportunidades de mejora tecnológica y diseño una hoja de ruta para modernizar tu operación.',
        items: ['Diagnóstico tecnológico', 'Plan de acción', 'Acompañamiento'],
    },
];

export const trayectoria = [
    {
        tipo: 'trabajo', destacado: true,
        titulo: 'Coordinador de TI', lugar: 'Arpesod Asociados SAS', fecha: '2013 — hoy', desde: 2013,
        texto: 'Lidero la evolución tecnológica de la empresa, transformando el área de TI en una unidad de desarrollo estratégico: diseño y despliego aplicaciones web a medida y automatizaciones (Python/PHP) sobre una infraestructura Linux y Windows que gestiono integralmente.',
        logros: [
            'Reducción del 70% en tiempos de auditoría de inventario mediante automatización',
            'Implementación de 4+ sistemas internos que mejoraron la eficiencia operativa',
            'Infraestructura TI sin incidentes críticos por 3+ años',
        ],
    },
    {
        tipo: 'estudio',
        titulo: 'Especialización en Sistemas Inteligentes (IoT)', lugar: 'Corporación Universitaria Unicomfacauca', fecha: 'Nov 2025',
        texto: 'Diseño e implementación de soluciones conectadas: hardware, sensores, plataformas de software y análisis de datos.',
    },
    {
        tipo: 'estudio',
        titulo: 'Ingeniería de Sistemas', lugar: 'Corporación Universitaria Unicomfacauca', fecha: 'Ago 2025',
        texto: 'Desarrollo de software, redes y bases de datos, gestión de TI y auditoría en seguridad de la información.',
    },
    {
        tipo: 'estudio',
        titulo: 'Diplomado en Desarrollo Web', lugar: 'Universidad Tecnológica de Pereira & MinTIC', fecha: 'Dic 2021',
        texto: '800 horas de formación intensiva: ciclo completo de desarrollo, arquitecturas modernas, Scrum y despliegue en la nube.',
    },
    {
        tipo: 'trabajo',
        titulo: 'Auxiliar de Sistemas', lugar: 'Universidad Autónoma del Cauca', fecha: '2010 — 2012',
        texto: 'Soporte a usuarios, administración de servidores Linux y gestión de seguridad informática.',
    },
    {
        tipo: 'estudio',
        titulo: 'Esp. Tecnológica en Seguridad en Redes', lugar: 'SENA Regional Cauca', fecha: 'Nov 2010',
        texto: 'Diseño, implementación y monitoreo de sistemas de seguridad de la información: SGSI, IDS y firewalls.',
    },
];

const devicon = (ruta: string) => `https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/${ruta}`;

export const stack = [
    {
        grupo: 'Backend', icono: '⌘',
        items: [
            { n: 'PHP', img: devicon('php/php-original.svg'), desde: 2013 },
            { n: 'Python', img: devicon('python/python-original.svg'), anos: '6+' },
            { n: 'MySQL', img: devicon('mysql/mysql-original.svg'), desde: 2013 },
            { n: 'PostgreSQL', img: devicon('postgresql/postgresql-original.svg'), anos: '4+' },
            { n: 'Laravel', img: devicon('laravel/laravel-original.svg'), anos: '5+' },
            { n: 'CodeIgniter', img: devicon('codeigniter/codeigniter-plain.svg'), anos: '8+' },
        ],
    },
    {
        grupo: 'Frontend', icono: '◐',
        items: [
            { n: 'HTML5', img: devicon('html5/html5-original.svg'), desde: 2013 },
            { n: 'CSS3', img: devicon('css3/css3-original.svg'), desde: 2013 },
            { n: 'JavaScript', img: devicon('javascript/javascript-original.svg'), anos: '10+' },
            { n: 'Bootstrap', img: devicon('bootstrap/bootstrap-original.svg'), anos: '8+' },
            { n: 'jQuery', img: devicon('jquery/jquery-original.svg'), anos: '10+' },
        ],
    },
    {
        grupo: 'DevOps & Infraestructura', icono: '▣',
        items: [
            { n: 'Linux', img: devicon('linux/linux-original.svg'), desde: 2013 },
            { n: 'Windows Server', img: devicon('windows8/windows8-original.svg'), anos: '10+' },
            { n: 'Git', img: devicon('git/git-original.svg'), anos: '8+' },
            { n: 'Docker', img: devicon('docker/docker-original.svg'), anos: '3+' },
            { n: 'Nginx', img: devicon('nginx/nginx-original.svg'), anos: '8+' },
            { n: 'Bash', img: devicon('bash/bash-original.svg'), anos: '10+' },
        ],
    },
    {
        grupo: 'Datos & Automatización', icono: '◈',
        items: [
            { n: 'Selenium', img: devicon('selenium/selenium-original.svg'), anos: '4+' },
            { n: 'Pandas', img: devicon('pandas/pandas-original.svg'), anos: '4+' },
            { n: 'Power BI', img: '', anos: '3+' },
        ],
    },
];

export const proyectos = [
    {
        id: 'inventario',
        titulo: 'Sistema de Inventario de Activos TI',
        img: '/img/proyecto-inventario.webp', ancho: 1200, alto: 546,
        metrica: { valor: '98%', label: 'menos tiempo en auditorías' },
        desafio: 'Empresa sin visibilidad de 200+ equipos dispersos en varias sedes, con auditorías manuales que tomaban 2 semanas.',
        solucion: 'Plataforma web centralizada con seguimiento automatizado, códigos QR para registro rápido y dashboard en tiempo real.',
        resultados: ['Auditorías de 2 semanas a 2 horas', 'Cero pérdida de equipos por falta de trazabilidad', 'ROI positivo en 3 meses'],
        tech: ['PHP', 'MySQL', 'Bootstrap', 'JavaScript'],
    },
    {
        id: 'mesa-ayuda',
        titulo: 'Mesa de Ayuda con Motor de Flujos',
        img: '/img/proyecto-mesa-ayuda.webp', ancho: 1200, alto: 533,
        metrica: { valor: '48h → 8h', label: 'tiempo de respuesta' },
        desafio: 'Solicitudes internas gestionadas por correo sin seguimiento, con retrasos y pérdida de información crítica.',
        solucion: 'Help Desk completo con flujos de trabajo configurables, asignación automática y métricas de rendimiento.',
        resultados: ['Respuesta promedio de 48h a 8h', '100% de trazabilidad en solicitudes críticas', 'Satisfacción interna del 92%'],
        tech: ['PHP', 'MySQL', 'JavaScript', 'Chart.js', 'jQuery'],
    },
    {
        id: 'vinculacion',
        titulo: 'Gestor de Vinculación RRHH',
        img: '/img/proyecto-vinculacion.webp', ancho: 1200, alto: 502,
        metrica: { valor: '−50%', label: 'ciclo de contratación' },
        desafio: 'Contratación desorganizada en hojas de Excel y correos, sin visibilidad del estado de los candidatos.',
        solucion: 'Aplicación web que centraliza todo el proceso, de la postulación al onboarding, con alertas automáticas por fase.',
        resultados: ['Ciclo de contratación de 30 a 15 días', '0% pérdida de documentación', 'Proceso 100% estandarizado'],
        tech: ['PHP', 'MySQL', 'JavaScript'],
    },
    {
        id: 'reevo',
        titulo: 'RE-EVO 2030 · Landing Interactiva',
        img: '/img/proyecto-reevo.webp', ancho: 1200, alto: 510,
        metrica: { valor: '85%', label: 'engagement en el evento' },
        desafio: 'Comunicar el plan estratégico corporativo de forma atractiva en un evento con 300+ asistentes.',
        solucion: 'Landing page moderna y responsiva con animaciones, secciones interactivas y diseño alineado a la marca.',
        resultados: ['Engagement del 85% durante el evento', 'Menos impresiones físicas', 'Plataforma reutilizable'],
        tech: ['HTML5', 'CSS3', 'JavaScript'],
    },
];

export const articulos = [
    {
        href: '/articulo-python-pandas.html',
        categoria: 'Automatización',
        titulo: 'Cómo construí un Bot de Precios con Python',
        resumen: 'De tarea manual a script automático: Selenium y Pandas para monitorear a la competencia en tiempo real.',
        img: '/img/portada-bot-precios.webp',
        alt: 'Robot 3D extrayendo precios de sitios web hacia una hoja de cálculo',
        lectura: 3,
    },
    {
        href: '/articulo-iot.html',
        categoria: 'IoT',
        titulo: 'Cómo un Ingeniero de Sistemas ve el Mundo del IoT',
        resumen: 'Por qué la experiencia en infraestructura tradicional es una ventaja al implementar soluciones IoT.',
        img: '/img/portada-iot.webp',
        alt: 'Ciudad en miniatura conectada por líneas de datos IoT',
        lectura: 3,
    },
];
