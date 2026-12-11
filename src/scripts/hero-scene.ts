import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Theme = 'light' | 'dark';

interface SceneOptions {
    canvas: HTMLCanvasElement;
    host: HTMLElement;          // sección hero (eventos de puntero y tamaño)
    anchor: HTMLElement;        // avatar: la red y la lámpara se ubican sobre él
    label: HTMLElement;         // tooltip HTML
    theme: Theme;
    reducedMotion: boolean;
    onLampClick: (x: number, y: number) => void;
}

const COLORS = {
    lima: new THREE.Color('#9BD24A'),
    limaDark: new THREE.Color('#4FA83D'),
    teal: new THREE.Color('#14B8A6'),
    tealDark: new THREE.Color('#0F6E6A'),
    chispa: new THREE.Color('#F59E0B'),
    warm: new THREE.Color('#FFD27A'),
};

const DEVICES = [
    { label: 'Servidor Linux', shape: 'server' },
    { label: 'Base de datos MySQL', shape: 'db' },
    { label: 'Sensor IoT', shape: 'sensor' },
    { label: 'API PHP', shape: 'box' },
    { label: 'Automatización Python', shape: 'gem' },
    { label: 'ERP empresarial', shape: 'box' },
] as const;

/** Textura de brillo radial para pulsos y bombillo. */
function glowTexture() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    grd.addColorStop(0, 'rgba(255,255,255,1)');
    grd.addColorStop(0.25, 'rgba(255,255,255,0.65)');
    grd.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grd;
    g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
}

const easeOutBack = (t: number) => { const c1 = 1.4, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

export function initHeroScene(opts: SceneOptions) {
    const { canvas, host, anchor, label, reducedMotion } = opts;
    const isSmall = matchMedia('(max-width: 760px)').matches;
    const lowEnd = isSmall || (navigator.hardwareConcurrency || 4) <= 4;

    /* ---------- Renderer ---------- */
    let renderer: THREE.WebGLRenderer;
    try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowEnd, alpha: true, powerPreference: 'high-performance' });
    } catch {
        host.classList.add('no-webgl');
        return null;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, lowEnd ? 1.25 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
    const CAM_Z = 14;
    camera.position.set(0, 0, CAM_Z);

    /* ---------- Luces ---------- */
    const hemi = new THREE.HemisphereLight(0xffffff, 0xdfe8d8, 1.6);
    const sun = new THREE.DirectionalLight(0xffffff, 1.4);
    sun.position.set(5, 8, 6);
    scene.add(hemi, sun);

    /* ---------- Red de nodos ---------- */
    const network = new THREE.Group();
    scene.add(network);

    const NODE_COUNT = lowEnd ? 46 : 84;
    const R = isSmall ? 2.6 : 3.4;
    const nodePos: THREE.Vector3[] = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < NODE_COUNT; i++) {
        const y = 1 - (i / (NODE_COUNT - 1)) * 2;
        const rad = Math.sqrt(1 - y * y);
        const th = golden * i;
        const r = R * (0.72 + Math.random() * 0.42);
        nodePos.push(new THREE.Vector3(Math.cos(th) * rad * r, y * r * 0.95, Math.sin(th) * rad * r * 0.7));
    }

    // Aristas: cada nodo con sus 3 vecinos más cercanos
    const edges: [number, number][] = [];
    const seen = new Set<string>();
    const adjacency: number[][] = nodePos.map(() => []);
    nodePos.forEach((p, i) => {
        nodePos
            .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
            .filter((o) => o.j !== i)
            .sort((a, b) => a.d - b.d)
            .slice(0, 3)
            .forEach(({ j }) => {
                const key = i < j ? `${i}-${j}` : `${j}-${i}`;
                if (seen.has(key)) return;
                seen.add(key);
                edges.push([i, j]);
                adjacency[i].push(edges.length - 1);
                adjacency[j].push(edges.length - 1);
            });
    });

    const linePos = new Float32Array(edges.length * 6);
    const lineCol = new Float32Array(edges.length * 6);
    const tmpC = new THREE.Color();
    edges.forEach(([a, b], k) => {
        [nodePos[a], nodePos[b]].forEach((p, s) => {
            linePos.set([p.x, p.y, p.z], k * 6 + s * 3);
            tmpC.copy(COLORS.teal).lerp(COLORS.lima, clamp01((p.y + R) / (2 * R)));
            lineCol.set([tmpC.r, tmpC.g, tmpC.b], k * 6 + s * 3);
        });
    });
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    lineGeo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3));
    const lineMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false });
    network.add(new THREE.LineSegments(lineGeo, lineMat));

    // Dispositivos etiquetados (reemplazan algunos nodos)
    const deviceIdx = new Set<number>();
    const step = Math.floor(NODE_COUNT / DEVICES.length);
    DEVICES.forEach((_, i) => deviceIdx.add(Math.min(NODE_COUNT - 1, i * step + Math.floor(step / 2))));

    const nodeGeo = new THREE.IcosahedronGeometry(1, 1);
    const nodeMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1, emissive: COLORS.limaDark, emissiveIntensity: 0.25 });
    const nodes = new THREE.InstancedMesh(nodeGeo, nodeMat, NODE_COUNT);
    const nodeScale: number[] = [];
    const m4 = new THREE.Matrix4();
    nodePos.forEach((p, i) => {
        const s = deviceIdx.has(i) ? 0 : 0.05 + Math.random() * 0.09;
        nodeScale.push(s);
        m4.makeScale(s, s, s).setPosition(p);
        nodes.setMatrixAt(i, m4);
        const r = Math.random();
        nodes.setColorAt(i, r < 0.08 ? COLORS.chispa : r < 0.5 ? COLORS.teal : COLORS.lima);
    });
    network.add(nodes);

    const deviceMat = new THREE.MeshStandardMaterial({ color: COLORS.tealDark, roughness: 0.4, metalness: 0.25 });
    const ledMat = new THREE.MeshStandardMaterial({ color: COLORS.lima, emissive: COLORS.lima, emissiveIntensity: 1.6 });
    const devices: THREE.Group[] = [];
    [...deviceIdx].forEach((idx, i) => {
        const g = new THREE.Group();
        const shape = DEVICES[i].shape;
        let body: THREE.Mesh;
        if (shape === 'server') body = new THREE.Mesh(new RoundedBoxGeometry(0.34, 0.5, 0.3, 3, 0.05), deviceMat);
        else if (shape === 'db') body = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.38, 24), deviceMat);
        else if (shape === 'sensor') body = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.12, 0.3, 3, 0.04), deviceMat);
        else if (shape === 'gem') body = new THREE.Mesh(new THREE.OctahedronGeometry(0.24), deviceMat);
        else body = new THREE.Mesh(new RoundedBoxGeometry(0.36, 0.36, 0.36, 3, 0.06), deviceMat);
        g.add(body);
        const led = new THREE.Mesh(new THREE.SphereGeometry(0.035, 12, 12), ledMat);
        led.position.set(0.1, shape === 'sensor' ? 0.09 : 0.12, 0.16);
        g.add(led);
        if (shape === 'sensor') {
            const ant = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.28), deviceMat);
            ant.position.set(-0.14, 0.2, 0);
            g.add(ant);
        }
        g.position.copy(nodePos[idx]);
        g.rotation.set(Math.random() * 0.6, Math.random() * Math.PI, 0);
        g.userData = { label: DEVICES[i].label, spin: (Math.random() - 0.5) * 0.6, baseScale: 1 };
        network.add(g);
        devices.push(g);
    });

    // Pulsos de datos viajando por las aristas
    const glow = glowTexture();
    const PULSES = lowEnd ? 18 : 38;
    const pulsePos = new Float32Array(PULSES * 3);
    const pulseCol = new Float32Array(PULSES * 3);
    const pulses = Array.from({ length: PULSES }, (_, i) => {
        const c = Math.random() < 0.15 ? COLORS.chispa : COLORS.lima;
        pulseCol.set([c.r, c.g, c.b], i * 3);
        const e = Math.floor(Math.random() * edges.length);
        return { edge: e, from: edges[e][0], to: edges[e][1], t: Math.random(), speed: 0.35 + Math.random() * 0.5 };
    });
    const pulseGeo = new THREE.BufferGeometry();
    pulseGeo.setAttribute('position', new THREE.BufferAttribute(pulsePos, 3));
    pulseGeo.setAttribute('color', new THREE.BufferAttribute(pulseCol, 3));
    const pulseMat = new THREE.PointsMaterial({ size: 0.32, map: glow, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    network.add(new THREE.Points(pulseGeo, pulseMat));

    /* ---------- Lámpara colgante ---------- */
    const lampPivot = new THREE.Group();   // punto de cuelgue (arriba, fuera de cuadro)
    const lamp = new THREE.Group();        // todo lo que oscila
    lampPivot.add(lamp);
    scene.add(lampPivot);

    const cordMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.8 });
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1, 8), cordMat);
    lamp.add(cord);

    const shadeGroup = new THREE.Group();
    lamp.add(shadeGroup);
    const shadeOuter = new THREE.Mesh(
        new THREE.LatheGeometry([new THREE.Vector2(0.09, 0.2), new THREE.Vector2(0.22, 0.12), new THREE.Vector2(0.5, -0.28), new THREE.Vector2(0.62, -0.42)], 48),
        new THREE.MeshStandardMaterial({ color: COLORS.tealDark, roughness: 0.45, metalness: 0.35, side: THREE.DoubleSide }),
    );
    const shadeInnerMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, emissive: COLORS.warm, emissiveIntensity: 0, side: THREE.BackSide, roughness: 0.6 });
    const shadeInner = new THREE.Mesh(shadeOuter.geometry, shadeInnerMat);
    shadeInner.scale.setScalar(0.985);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.018, 8, 48), new THREE.MeshStandardMaterial({ color: COLORS.lima, emissive: COLORS.lima, emissiveIntensity: 0.3 }));
    rim.rotation.x = Math.PI / 2;
    rim.position.y = -0.42;
    shadeGroup.add(shadeOuter, shadeInner, rim);

    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xe5e7eb, emissive: COLORS.warm, emissiveIntensity: 0, roughness: 0.2 });
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 24, 24), bulbMat);
    bulb.position.y = -0.3;
    shadeGroup.add(bulb);

    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: COLORS.warm, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
    halo.scale.setScalar(2.4);
    halo.position.y = -0.34;
    shadeGroup.add(halo);

    // Haz de luz: cono con degradado vertical
    const beamMat = new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        uniforms: { uOpacity: { value: 0 }, uColor: { value: COLORS.warm.clone() } },
        vertexShader: `varying float vY; void main(){ vY = uv.y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying float vY; void main(){ float a = pow(vY, 1.6) * uOpacity; gl_FragColor = vec4(uColor, a); }`,
    });
    const BEAM_H = 7;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 3.2, BEAM_H, 48, 1, true), beamMat);
    beam.position.y = -0.42 - BEAM_H / 2;
    shadeGroup.add(beam);

    const spot = new THREE.SpotLight(COLORS.warm, 0, 0, 0.62, 0.7, 1.2);
    spot.position.set(0, -0.35, 0);
    shadeGroup.add(spot);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, -6, 0);
    shadeGroup.add(spotTarget);
    spot.target = spotTarget;

    const bulbLight = new THREE.PointLight(COLORS.warm, 0, 4, 1.5);
    bulbLight.position.y = -0.35;
    shadeGroup.add(bulbLight);

    // Zona clicable (invisible, más grande que la pantalla para que sea fácil acertar)
    const hit = new THREE.Mesh(new THREE.SphereGeometry(0.85, 12, 12), new THREE.MeshBasicMaterial({ visible: false }));
    hit.position.y = -0.2;
    shadeGroup.add(hit);

    /* ---------- Estado de tema (interpolado) ---------- */
    let theme: Theme = opts.theme;
    const light = { on: theme === 'dark' ? 1 : 0, target: theme === 'dark' ? 1 : 0, flickerUntil: 0 };

    function applyLightLevel(now: number) {
        let v = light.on;
        if (now < light.flickerUntil && light.target === 1) {
            // parpadeo de encendido
            const k = (light.flickerUntil - now) / 700;
            v *= 0.55 + 0.45 * Math.abs(Math.sin(now * 0.05)) * (1 - k) + (Math.random() < 0.15 * k ? -0.5 : 0);
            v = clamp01(v);
        }
        const dark = light.on;
        hemi.intensity = THREE.MathUtils.lerp(1.6, 0.35, dark);
        hemi.color.setHex(0xffffff).lerp(new THREE.Color(0x8fb3ff), dark);
        hemi.groundColor.setHex(0xdfe8d8).lerp(new THREE.Color(0x0b1120), dark);
        sun.intensity = THREE.MathUtils.lerp(1.4, 0.12, dark);
        spot.intensity = 90 * v;
        bulbLight.intensity = 6 * v;
        bulbMat.emissiveIntensity = 3.2 * v;
        shadeInnerMat.emissiveIntensity = 0.9 * v;
        (halo.material as THREE.SpriteMaterial).opacity = 0.85 * v;
        beamMat.uniforms.uOpacity.value = 0.16 * v;
        nodeMat.emissiveIntensity = THREE.MathUtils.lerp(0.18, 0.55, dark);
        lineMat.opacity = THREE.MathUtils.lerp(0.55, 0.38, dark);
        // en fondo claro la mezcla aditiva desaparece: usar normal
        const additive = dark > 0.5;
        const blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;
        if (pulseMat.blending !== blending) { pulseMat.blending = blending; pulseMat.needsUpdate = true; }
        pulseMat.opacity = additive ? 1 : 0.9;
    }

    function setTheme(t: Theme) {
        theme = t;
        light.target = t === 'dark' ? 1 : 0;
        if (t === 'dark') light.flickerUntil = performance.now() + 700;
        swing.vz += (Math.random() < 0.5 ? -1 : 1) * 1.1; // la lámpara se mece al cambiar
        if (reducedMotion) { light.on = light.target; applyLightLevel(0); render(); }
    }

    /* ---------- Layout: ubicar red y lámpara sobre el avatar ---------- */
    const size = { w: 1, h: 1 };
    const ndc = new THREE.Vector3();
    function screenToWorld(x: number, y: number, z = 0) {
        ndc.set((x / size.w) * 2 - 1, -(y / size.h) * 2 + 1, 0.5).unproject(camera);
        const dir = ndc.sub(camera.position).normalize();
        const dist = (z - camera.position.z) / dir.z;
        return camera.position.clone().add(dir.multiplyScalar(dist));
    }
    let cordLen = 3;
    function layout() {
        size.w = host.clientWidth;
        size.h = host.clientHeight;
        renderer.setSize(size.w, size.h, false);
        camera.aspect = size.w / size.h;
        camera.position.set(0, 0, CAM_Z);
        camera.updateProjectionMatrix();
        camera.updateMatrixWorld();

        const hr = host.getBoundingClientRect();
        const ar = anchor.getBoundingClientRect();
        const cx = ar.left - hr.left + ar.width / 2;
        const cy = ar.top - hr.top + ar.height * 0.42;
        const center = screenToWorld(cx, cy);
        network.position.copy(center);
        const fit = Math.min(1.25, Math.max(0.7, (ar.height / size.h) * 1.55));
        network.userData.baseScale = fit;

        // lámpara: cuelga desde arriba del cuadro hasta un poco sobre la cabeza
        const top = screenToWorld(cx, -40);
        const head = screenToWorld(cx, ar.top - hr.top + ar.height * 0.02);
        lampPivot.position.set(top.x, top.y + 0.6, 0.6);
        cordLen = Math.max(1.2, lampPivot.position.y - head.y - 1.15);
        cord.scale.y = cordLen;
        cord.position.y = -cordLen / 2;
        shadeGroup.position.y = -cordLen - 0.2;
        const lampScale = isSmall ? 0.75 : 1;
        shadeGroup.scale.setScalar(lampScale);
    }

    /* ---------- Interacción ---------- */
    const pointer = { x: 0, y: 0, tx: 0, ty: 0, px: -1, py: -1, vx: 0, inside: false };
    const swing = { z: 0, vz: 0, x: 0, vx: 0 };
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hovered: { kind: 'lamp' | 'device'; obj?: THREE.Group } | null = null;

    function pick(clientX: number, clientY: number) {
        const r = canvas.getBoundingClientRect();
        mouse.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
        raycaster.setFromCamera(mouse, camera);
        if (raycaster.intersectObject(hit, false).length) return { kind: 'lamp' as const };
        // los dispositivos que quedan detrás del avatar no se pueden tocar
        const ar = anchor.getBoundingClientRect();
        if (clientX > ar.left && clientX < ar.right && clientY > ar.top && clientY < ar.bottom) return null;
        const hits = raycaster.intersectObjects(devices, true);
        if (hits.length) {
            let o: THREE.Object3D | null = hits[0].object;
            while (o && !devices.includes(o as THREE.Group)) o = o.parent;
            if (o) return { kind: 'device' as const, obj: o as THREE.Group };
        }
        return null;
    }

    const isInteractive = (el: EventTarget | null) => el instanceof Element && !!el.closest('a, button, input, textarea, [data-no-scene]');

    function onMove(e: PointerEvent) {
        const r = host.getBoundingClientRect();
        pointer.tx = ((e.clientX - r.left) / r.width) * 2 - 1;
        pointer.ty = ((e.clientY - r.top) / r.height) * 2 - 1;
        if (pointer.px >= 0) pointer.vx = e.clientX - pointer.px;
        pointer.px = e.clientX; pointer.py = e.clientY;
        pointer.inside = true;

        if (e.pointerType !== 'mouse' || isInteractive(e.target)) { setHover(null, e); return; }
        setHover(pick(e.clientX, e.clientY), e);

        // empujar la lámpara si el cursor pasa cerca
        const lampScreen = shadeGroup.getWorldPosition(new THREE.Vector3()).project(camera);
        const lx = (lampScreen.x * 0.5 + 0.5) * r.width + r.left;
        const ly = (-lampScreen.y * 0.5 + 0.5) * r.height + r.top;
        const d = Math.hypot(e.clientX - lx, e.clientY - ly);
        if (d < 140) swing.vz += -pointer.vx * 0.0025 * (1 - d / 140);
    }

    function setHover(h: typeof hovered, e: PointerEvent) {
        hovered = h;
        host.style.cursor = h ? 'pointer' : '';
        if (!h) { label.classList.remove('show'); return; }
        label.textContent = h.kind === 'lamp'
            ? (theme === 'dark' ? 'Clic: apagar la luz' : 'Clic: encender la luz')
            : h.obj!.userData.label;
        const r = host.getBoundingClientRect();
        label.style.transform = `translate(${e.clientX - r.left + 16}px, ${e.clientY - r.top + 12}px)`;
        label.classList.add('show');
    }

    function onClick(e: MouseEvent) {
        if (isInteractive(e.target)) return;
        const h = pick(e.clientX, e.clientY);
        if (h?.kind === 'lamp') {
            swing.vz += 2.2;
            opts.onLampClick(e.clientX, e.clientY);
        } else if (h?.kind === 'device') {
            h.obj!.userData.spinBoost = 8;
        }
    }

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', () => { pointer.tx = 0; pointer.ty = 0; pointer.inside = false; label.classList.remove('show'); host.style.cursor = ''; });
    host.addEventListener('click', onClick);

    /* ---------- Scroll (lo alimenta ScrollTrigger desde fuera) ---------- */
    let scrollP = 0;
    const setScrollProgress = (p: number) => { scrollP = p; if (reducedMotion) render(); };

    /* ---------- Bucle ---------- */
    // temporizador simple (THREE.Clock está obsoleto)
    const clock = {
        last: performance.now(), elapsedTime: 0,
        getDelta() { const n = performance.now(); const d = (n - this.last) / 1000; this.last = n; this.elapsedTime += Math.min(d, 0.05); return d; },
    };
    const start = performance.now();
    const pulseAttr = pulseGeo.attributes.position as THREE.BufferAttribute;
    const tmp = new THREE.Vector3();
    const tmpQ = new THREE.Quaternion();
    const tmpS = new THREE.Vector3();

    function update() {
        const dt = Math.min(clock.getDelta(), 0.05);
        const now = performance.now();
        const intro = reducedMotion ? 1 : clamp01((now - start) / 1600);

        // tema
        light.on += (light.target - light.on) * Math.min(1, dt * 3.2);
        if (Math.abs(light.target - light.on) < 0.002) light.on = light.target;
        applyLightLevel(now);

        // parallax suave
        pointer.x += (pointer.tx - pointer.x) * Math.min(1, dt * 3);
        pointer.y += (pointer.ty - pointer.y) * Math.min(1, dt * 3);
        const t = clock.elapsedTime;
        network.rotation.y = t * 0.06 + pointer.x * 0.35 + scrollP * 1.4;
        network.rotation.x = pointer.y * 0.22 + Math.sin(t * 0.3) * 0.04 + scrollP * 0.3;
        const s = (network.userData.baseScale || 1) * (0.25 + 0.75 * easeOutBack(intro)) * (1 + scrollP * 0.35);
        network.scale.setScalar(s);
        // la cámara solo se traslada (sin rotar) para que la lámpara siga alineada con el avatar
        camera.position.x = pointer.x * 0.2;
        camera.position.y = -pointer.y * 0.12 - scrollP * 1.5;
        camera.position.z = CAM_Z - scrollP * 4;

        // nodos que "respiran"
        for (let i = 0; i < NODE_COUNT; i++) {
            if (!nodeScale[i]) continue;
            const k = nodeScale[i] * (1 + Math.sin(t * 1.6 + i) * 0.18);
            m4.compose(nodePos[i], tmpQ.identity(), tmpS.setScalar(k));
            nodes.setMatrixAt(i, m4);
        }
        nodes.instanceMatrix.needsUpdate = true;

        // dispositivos
        devices.forEach((d) => {
            const boost = d.userData.spinBoost || 0;
            d.rotation.y += dt * (d.userData.spin + boost);
            d.userData.spinBoost = Math.max(0, boost - dt * 10);
            const target = hovered?.obj === d ? 1.45 : 1;
            const cur = d.scale.x + (target - d.scale.x) * Math.min(1, dt * 10);
            d.scale.setScalar(cur);
        });

        // pulsos
        pulses.forEach((p, i) => {
            p.t += dt * p.speed;
            if (p.t >= 1) {
                const options = adjacency[p.to].filter((e) => e !== p.edge);
                const e = options.length ? options[Math.floor(Math.random() * options.length)] : p.edge;
                const [a, b] = edges[e];
                p.from = p.to;
                p.to = a === p.from ? b : a;
                p.edge = e;
                p.t = 0;
            }
            tmp.copy(nodePos[p.from]).lerp(nodePos[p.to], p.t);
            pulseAttr.setXYZ(i, tmp.x, tmp.y, tmp.z);
        });
        pulseAttr.needsUpdate = true;

        // lámpara: péndulo amortiguado
        swing.vz += (-swing.z * 9 - swing.vz * 1.6) * dt;
        swing.z += swing.vz * dt;
        swing.vx += (-swing.x * 9 - swing.vx * 1.6) * dt + Math.sin(t * 0.7) * 0.004;
        swing.x += swing.vx * dt;
        lamp.rotation.z = THREE.MathUtils.clamp(swing.z, -0.6, 0.6);
        lamp.rotation.x = THREE.MathUtils.clamp(swing.x, -0.3, 0.3);
        // entrada: la lámpara baja desde arriba
        lamp.position.y = (1 - easeOutBack(clamp01((now - start - 300) / 1300))) * 4;
    }

    function render() {
        renderer.render(scene, camera);
    }

    let running = false;
    function loop() { update(); render(); }
    function play() { if (!running && !reducedMotion) { running = true; clock.getDelta(); renderer.setAnimationLoop(loop); } }
    function pause() { running = false; renderer.setAnimationLoop(null); }

    layout();
    applyLightLevel(0);
    if (reducedMotion) { lamp.position.y = 0; update(); render(); } else play();

    const ro = new ResizeObserver(() => { layout(); if (!running) render(); });
    ro.observe(host);
    ro.observe(anchor);

    let onScreen = true;
    const sync = () => (onScreen && !document.hidden ? play() : pause());
    const io = new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); });
    io.observe(host);
    document.addEventListener('visibilitychange', sync);

    return { setTheme, setScrollProgress };
}
