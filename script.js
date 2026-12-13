/* ═══════════════════════════════════════════════════════
   VENGATESH PERUMAL — 3D SUNLIT GRAND ART GALLERY
   Louvre-Inspired Barrel Vault • Herringbone Oak • Fast 360°
   ═══════════════════════════════════════════════════════ */

import * as THREE from 'three';
import profileUrl from './profile.jpg';

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 900;

  // ─── 9 PORTFOLIO ARTWORKS (ALTERNATING LEFT / RIGHT + END CENTERPIECE) ───
  const ARTWORKS = [
    { id: 0, num: '01', title: 'About Me',     side: 'left',  x: -6.36, y: 2.85, z: -2.0,   bay: 'Left · Bay I' },
    { id: 1, num: '02', title: 'Education',    side: 'right', x:  6.36, y: 2.85, z: -6.5,   bay: 'Right · Bay I' },
    { id: 2, num: '03', title: 'Skills',       side: 'left',  x: -6.36, y: 2.85, z: -15.5,  bay: 'Left · Bay II' },
    { id: 3, num: '04', title: 'Projects',     side: 'right', x:  6.36, y: 2.85, z: -20.0,  bay: 'Right · Bay II' },
    { id: 4, num: '05', title: 'Awards',       side: 'left',  x: -6.36, y: 2.85, z: -29.5,  bay: 'Left · Bay III' },
    { id: 5, num: '06', title: 'Certificates', side: 'right', x:  6.36, y: 2.85, z: -34.0,  bay: 'Right · Bay III' },
    { id: 6, num: '07', title: 'Achievements', side: 'left',  x: -6.36, y: 2.85, z: -43.5,  bay: 'Left · Bay IV' },
    { id: 7, num: '08', title: 'Experience',   side: 'right', x:  6.36, y: 2.85, z: -48.0,  bay: 'Right · Bay IV' },
    { id: 8, num: '09', title: 'Contact',      side: 'end',   x:  0.0,  y: 2.9,  z: -62.72, bay: 'End Gallery' },
  ];

  const Z_START = 7.2;
  const Z_END = -55.8;

  // ─── DOM REFERENCES ───
  const loader           = document.getElementById('loader');
  const landing          = document.getElementById('landing');
  const facade           = document.getElementById('facade');
  const doors            = document.getElementById('doors');
  const tapText          = document.getElementById('tap-text');
  const canvas           = document.getElementById('museum-canvas');
  const hud              = document.getElementById('museum-hud');
  const hudBottom        = document.getElementById('hud-bottom');
  const hudHome          = document.getElementById('hud-home');
  const hudProximity     = document.getElementById('hud-proximity');
  const ambianceBtn      = document.getElementById('ambiance-toggle');
  const tourBtn          = document.getElementById('tour-toggle');
  const menuToggle       = document.getElementById('menu-toggle');
  const directory        = document.getElementById('gallery-directory');
  const corridorTrack    = document.getElementById('corridor-track');
  const corridorFill     = document.getElementById('corridor-fill');
  const stepBackBtn      = document.getElementById('step-back');
  const stepForwardBtn   = document.getElementById('step-forward');
  const compassResetBtn  = document.getElementById('compass-reset');
  const compassAngleEl   = document.getElementById('compass-angle');
  const minimapVisitor   = document.getElementById('minimap-visitor');
  const minimapCone      = document.getElementById('minimap-cone');
  const minimapDots      = document.querySelectorAll('.mm-dot');
  const hoverPlaque      = document.getElementById('hover-plaque');
  const hoverPlaqueNum   = document.getElementById('hover-plaque-num');
  const hoverPlaqueTitle = document.getElementById('hover-plaque-title');
  const exPanel          = document.getElementById('exhibition-panel');
  const exBody           = document.getElementById('exhibition-body');
  const exPlateNum       = document.getElementById('ex-plate-num');
  const exWallTag        = document.getElementById('ex-wall-tag');
  const backGalleryBtn   = document.getElementById('back-to-gallery');
  const exPrevBtn        = document.getElementById('ex-prev-work');
  const exNextBtn        = document.getElementById('ex-next-work');
  const trackPips        = document.querySelectorAll('.track-pip');
  const dirItems         = document.querySelectorAll('.dir-item');

  // ─── STATE ───
  let hasEntered = false;
  let mode = 'corridor'; // 'corridor' | 'approaching' | 'inspecting' | 'returning'
  let isDaylight = true;
  let tourActive = false;

  let targetZ = Z_START;
  let currentZ = Z_START;
  let savedCorridorZ = Z_START;

  let targetYaw = 0;
  let currentYaw = 0;
  let targetPitch = 0.03;
  let currentPitch = 0.03;

  let activeArtworkIndex = -1;
  let hoveredIndex = -1;
  let pointerScreenX = 0;
  let pointerScreenY = 0;
  const pointerNDC = new THREE.Vector2();
  const keysPressed = new Set();

  const camPos = new THREE.Vector3(0, 1.82, Z_START);
  const desiredCamPos = new THREE.Vector3(0, 1.82, Z_START);
  const camEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  function shortestAngleDelta(from, to) {
    let diff = (to - from) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  // ─── FAST WEBGL RENDERER (SINGLE-PASS, 60-120FPS) ───
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4efe4);
  scene.fog = new THREE.FogExp2(0xf2ece0, 0.0068);

  const getFov = () => (isMobile() ? 66 : 56);
  const camera = new THREE.PerspectiveCamera(getFov(), window.innerWidth / window.innerHeight, 0.1, 140);
  camera.position.copy(camPos);

  // ─── 3 LIGHTWEIGHT ARCHITECTURAL LIGHTS (INSTANT SHADER COMPILE) ───
  const hemiLight = new THREE.HemisphereLight(0xfffcf5, 0xc99c68, 1.45);
  scene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.25);
  sunLight.position.set(2.5, 14, -18);
  scene.add(sunLight);

  const ambientFill = new THREE.AmbientLight(0xfff7ea, 0.48);
  scene.add(ambientFill);

  // ─── FAST PROCEDURAL LOUVRE TEXTURES ───
  function createHerringboneOakTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#cf8f4a';
    ctx.fillRect(0, 0, 512, 512);

    const shades = ['#d69752', '#c88642', '#dea25e', '#bf7d39', '#d2904b'];
    const step = 32;
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(110, 65, 22, 0.32)';

    for (let y = -512; y < 1024; y += step) {
      for (let x = -512; x < 1024; x += step * 2) {
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = shades[Math.abs(x + y) % shades.length];
        ctx.fillRect(0, 0, step * 2, step);
        ctx.strokeRect(0, 0, step * 2, step);
        ctx.restore();

        ctx.save();
        ctx.translate(x + step, y + step);
        ctx.rotate(-Math.PI / 4);
        ctx.fillStyle = shades[Math.abs(x * 3 + y) % shades.length];
        ctx.fillRect(0, 0, step * 2, step);
        ctx.strokeRect(0, 0, step * 2, step);
        ctx.restore();
      }
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 22);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createSkylightGridTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    const g = ctx.createLinearGradient(0, 0, 512, 0);
    g.addColorStop(0, '#efe7d6');
    g.addColorStop(0.25, '#fffdf7');
    g.addColorStop(0.5, '#ffffff');
    g.addColorStop(0.75, '#fffdf7');
    g.addColorStop(1, '#efe7d6');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 512, 512);

    ctx.strokeStyle = '#d9ceb8';
    ctx.lineWidth = 10;
    for (let x = 0; x <= 512; x += 128) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }
    for (let y = 0; y <= 512; y += 64) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1, 12);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createCreamPlasterTexture() {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#ede6d6';
    ctx.fillRect(0, 0, 256, 256);

    ctx.strokeStyle = 'rgba(182, 170, 148, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 248, 248);

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(14, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createPlaqueTexture(num, title) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#faf6ee';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#9e762c';
    ctx.lineWidth = 5;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#9e762c';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`NO. ${num}`, 256, 46);
    ctx.fillStyle = '#1a1815';
    ctx.font = '600 34px "Cinzel", serif';
    ctx.fillText(title.toUpperCase(), 256, 94);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createEntranceSealTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#e7dfd0';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#9e762c';
    ctx.lineWidth = 8;
    ctx.beginPath(); ctx.arc(256, 256, 196, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(256, 256, 174, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#24332b';
    ctx.font = '700 118px "Cinzel", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('VP', 256, 232);
    ctx.fillStyle = '#9e762c';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.fillText('GRAND GALLERY', 256, 330);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createPaintingTexture(artIndex, portraitImg) {
    const c = document.createElement('canvas');
    c.width = artIndex === 8 ? 800 : 640;
    c.height = artIndex === 8 ? 520 : 720;
    const ctx = c.getContext('2d');
    const W = c.width;
    const H = c.height;

    const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 24, W * 0.5, H * 0.5, W * 0.78);
    const palettes = [
      ['#7e5b38', '#2a1d12'],
      ['#8b633c', '#2c2015'],
      ['#695b45', '#221f18'],
      ['#5f5a4d', '#1f2321'],
      ['#986a35', '#2f1e10'],
      ['#836443', '#2b2016'],
      ['#86643a', '#281e13'],
      ['#78593a', '#241a11'],
      ['#a1743e', '#2c1f12'],
    ];
    const [mid, edge] = palettes[artIndex] || palettes[0];
    bg.addColorStop(0, mid);
    bg.addColorStop(1, edge);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (artIndex === 0 && portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
      const aspect = portraitImg.naturalWidth / portraitImg.naturalHeight;
      let dw = W * 0.88;
      let dh = dw / aspect;
      if (dh < H * 0.88) { dh = H * 0.88; dw = dh * aspect; }
      ctx.drawImage(portraitImg, (W - dw) / 2, (H - dh) * 0.3, dw, dh);
      const vig = ctx.createRadialGradient(W / 2, H * 0.44, W * 0.22, W / 2, H * 0.5, W * 0.68);
      vig.addColorStop(0, 'rgba(255, 225, 168, 0.04)');
      vig.addColorStop(0.72, 'rgba(32, 22, 14, 0.35)');
      vig.addColorStop(1, 'rgba(18, 13, 9, 0.86)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    } else if (artIndex === 1) {
      ctx.strokeStyle = 'rgba(255, 228, 172, 0.82)';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.42, 160, Math.PI, 0); ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(248, 214, 152, 0.45)' : 'rgba(248, 214, 152, 0.24)';
        ctx.fillRect(W / 2 + i * 52 - 9, H * 0.42, 18, 240);
      }
      ctx.fillStyle = 'rgba(255, 236, 188, 0.55)';
      ctx.beginPath(); ctx.arc(W / 2, H * 0.34, 42, 0, Math.PI * 2); ctx.fill();
    } else if (artIndex === 2) {
      ctx.strokeStyle = 'rgba(252, 222, 162, 0.8)';
      ctx.lineWidth = 3;
      [105, 170, 210].forEach(r => { ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.strokeRect(W / 2 - 145, H / 2 - 145, 290, 290);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-120, -120, 240, 240);
      ctx.restore();
    } else if (artIndex === 3) {
      for (let i = 0; i < 8; i++) {
        const bx = 80 + i * 62;
        const bh = 120 + ((i * 73) % 210);
        ctx.fillStyle = `rgba(246, 214, 152, ${0.28 + (i % 3) * 0.12})`;
        ctx.fillRect(bx, H * 0.64 - bh, 42, bh);
      }
      ctx.strokeStyle = 'rgba(255, 232, 178, 0.85)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(54, H * 0.64); ctx.lineTo(W - 54, H * 0.64); ctx.stroke();
    } else if (artIndex === 4) {
      ctx.strokeStyle = 'rgba(255, 226, 158, 0.88)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.45, 150, 0.35 * Math.PI, 0.65 * Math.PI, true); ctx.stroke();
      ctx.fillStyle = 'rgba(252, 214, 134, 0.65)';
      ctx.beginPath();
      ctx.moveTo(W / 2 - 70, H * 0.34); ctx.lineTo(W / 2 + 70, H * 0.34);
      ctx.lineTo(W / 2 + 24, H * 0.54); ctx.lineTo(W / 2 - 24, H * 0.54); ctx.closePath(); ctx.fill();
      ctx.fillRect(W / 2 - 11, H * 0.54, 22, 95);
      ctx.fillRect(W / 2 - 56, H * 0.66, 112, 16);
    } else if (artIndex === 5) {
      ctx.fillStyle = 'rgba(250, 240, 218, 0.3)';
      ctx.fillRect(W * 0.22, H * 0.22, W * 0.56, H * 0.56);
      ctx.strokeStyle = 'rgba(246, 212, 146, 0.78)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(W * 0.25, H * 0.25, W * 0.5, H * 0.5);
      ctx.fillStyle = 'rgba(205, 86, 68, 0.88)';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.62, 34, 0, Math.PI * 2); ctx.fill();
    } else if (artIndex === 6) {
      for (let i = 0; i < 4; i++) {
        const mw = 62;
        const mh = 110 + i * 72;
        ctx.fillStyle = `rgba(248, 212, 144, ${0.32 + i * 0.12})`;
        ctx.fillRect(130 + i * 102, H * 0.74 - mh, mw, mh);
      }
    } else if (artIndex === 7) {
      [[W * 0.42, H * 0.44, 110], [W * 0.62, H * 0.58, 76]].forEach(([gx, gy, gr]) => {
        ctx.strokeStyle = 'rgba(252, 220, 152, 0.8)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(gx, gy, gr * 0.6, 0, Math.PI * 2); ctx.stroke();
      });
    } else {
      const glow = ctx.createRadialGradient(W / 2, H * 0.45, 16, W / 2, H * 0.45, 240);
      glow.addColorStop(0, 'rgba(255, 246, 214, 0.96)');
      glow.addColorStop(0.5, 'rgba(235, 192, 114, 0.52)');
      glow.addColorStop(1, 'rgba(32, 22, 14, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255, 234, 182, 0.85)';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.48, 108, Math.PI, 0); ctx.lineTo(W / 2 + 108, H * 0.8);
      ctx.moveTo(W / 2 - 108, H * 0.48); ctx.lineTo(W / 2 - 108, H * 0.8); ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255, 248, 232, 0.92)';
    ctx.font = '600 22px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.fillText(ARTWORKS[artIndex].title.toUpperCase(), W / 2, H - 30);
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ─── BUILD LOUVRE GRAND GALLERY ARCHITECTURE ───
  const corridorLen = 74;
  const corridorCenterZ = -27;
  const wallX = 6.5;

  const floorTex = createHerringboneOakTexture();
  const plasterTex = createCreamPlasterTexture();
  const skylightTex = createSkylightGridTexture();

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex,
    roughness: 0.28,
    metalness: 0.08,
  });

  const plasterMat = new THREE.MeshStandardMaterial({
    map: plasterTex,
    roughness: 0.78,
    metalness: 0.02,
  });

  const friezeMat = new THREE.MeshStandardMaterial({
    color: 0xe3dac7,
    roughness: 0.75,
  });

  const marblePlinthMat = new THREE.MeshStandardMaterial({
    color: 0x1e2c24,
    roughness: 0.22,
    metalness: 0.14,
  });

  const alcoveMat = new THREE.MeshStandardMaterial({
    color: 0x35433b,
    roughness: 0.65,
    metalness: 0.06,
  });

  // Sunlit Herringbone Oak Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(wallX * 2, corridorLen), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, corridorCenterZ);
  scene.add(floor);

  // Side Cream Plaster Walls
  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(corridorLen, 6.2), plasterMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-wallX, 3.1, corridorCenterZ);
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(corridorLen, 6.2), plasterMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(wallX, 3.1, corridorCenterZ);
  scene.add(rightWall);

  // Green-black marble plinth & upper frieze along both walls (like Louvre photo)
  [-wallX + 0.08, wallX - 0.08].forEach(bx => {
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.56, corridorLen), marblePlinthMat);
    plinth.position.set(bx, 0.28, corridorCenterZ);
    scene.add(plinth);

    const upperTrim = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, corridorLen), friezeMat);
    upperTrim.position.set(bx, 5.75, corridorCenterZ);
    scene.add(upperTrim);
  });

  // Far End Wall + Twin Daylight Portal Doorways flanking Centerpiece 09 Contact
  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(wallX * 2, 12.8), plasterMat);
  endWall.position.set(0, 6.4, -63.0);
  scene.add(endWall);

  const endArchOutline = new THREE.Mesh(
    new THREE.TorusGeometry(6.42, 0.12, 8, 28, Math.PI),
    friezeMat
  );
  endArchOutline.position.set(0, 5.8, -62.9);
  scene.add(endArchOutline);

  const doorwayLightMat = new THREE.MeshBasicMaterial({ color: 0xfffaf0 });
  [-4.4, 4.4].forEach(dx => {
    const doorPortal = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 3.8), doorwayLightMat);
    doorPortal.position.set(dx, 1.9, -62.94);
    scene.add(doorPortal);

    const doorFrame = new THREE.Mesh(new THREE.BoxGeometry(1.9, 4.0, 0.12), marblePlinthMat);
    doorFrame.position.set(dx, 2.0, -62.98);
    scene.add(doorFrame);
  });

  // Finished Entrance Rear Wall (for 360° look behind)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(wallX * 2, 12.8), plasterMat);
  backWall.rotation.y = Math.PI;
  backWall.position.set(0, 6.4, 10.0);
  scene.add(backWall);

  const entranceCrest = new THREE.Mesh(
    new THREE.PlaneGeometry(2.8, 2.8),
    new THREE.MeshBasicMaterial({ map: createEntranceSealTexture() })
  );
  entranceCrest.rotation.y = Math.PI;
  entranceCrest.position.set(0, 3.0, 9.92);
  scene.add(entranceCrest);

  // ─── BARREL VAULT CEILING + COFFERED GLASS SKYLIGHT ───
  const vaultGeo = new THREE.CylinderGeometry(wallX, wallX, corridorLen, 24, 1, true, Math.PI / 2, Math.PI);
  vaultGeo.rotateX(Math.PI / 2);
  const vaultMesh = new THREE.Mesh(
    vaultGeo,
    new THREE.MeshStandardMaterial({ color: 0xf0e9da, roughness: 0.78, side: THREE.BackSide })
  );
  vaultMesh.position.set(0, 5.8, corridorCenterZ);
  scene.add(vaultMesh);

  const skylightGeo = new THREE.CylinderGeometry(wallX - 0.04, wallX - 0.04, corridorLen - 4, 14, 1, true, Math.PI - 0.62, 1.24);
  skylightGeo.rotateX(Math.PI / 2);
  const skylightMat = new THREE.MeshBasicMaterial({ map: skylightTex, color: 0xffffff, side: THREE.BackSide });
  const skylightMesh = new THREE.Mesh(skylightGeo, skylightMat);
  skylightMesh.position.set(0, 5.8, corridorCenterZ);
  scene.add(skylightMesh);

  // Transverse arched vault ribs
  const ribGeo = new THREE.TorusGeometry(wallX - 0.06, 0.12, 8, 26, Math.PI);
  for (let z = 6; z >= -60; z -= 6) {
    const rib = new THREE.Mesh(ribGeo, friezeMat);
    rib.position.set(0, 5.8, z);
    scene.add(rib);
  }

  // ─── CENTER MUSEUM VIEWING BENCHES (MATCHING PHOTO) ───
  const leatherMat = new THREE.MeshStandardMaterial({ color: 0x221f1d, roughness: 0.42, metalness: 0.08 });
  const benchBaseMat = new THREE.MeshStandardMaterial({ color: 0xc2b296, roughness: 0.5, metalness: 0.18 });

  function createGalleryBench(zPos) {
    const bench = new THREE.Group();
    bench.position.set(0, 0, zPos);

    const cushion = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 4.2), leatherMat);
    cushion.position.y = 0.48;
    bench.add(cushion);

    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.08, 4.05), benchBaseMat);
    frame.position.y = 0.36;
    bench.add(frame);

    [-0.55, 0.55].forEach(lx => {
      [-1.75, 0, 1.75].forEach(lz => {
        const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.035, 0.34, 8), benchBaseMat);
        leg.position.set(lx, 0.17, lz);
        bench.add(leg);
      });
    });
    scene.add(bench);
  }
  [-4.5, -18.0, -32.0, -46.0].forEach(createGalleryBench);

  // ─── 9 MONUMENTAL FRAMED ARTWORKS IN SAGE-ALCOVE PANELS ───
  const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xcfa34f, roughness: 0.28, metalness: 0.85 });
  const interactiveMeshes = [];
  const paintingObjects = [];
  const portraitImg = new Image();
  portraitImg.src = profileUrl;

  ARTWORKS.forEach((art, idx) => {
    const group = new THREE.Group();
    group.position.set(art.x, art.y, art.z);

    if (art.side === 'left') group.rotation.y = Math.PI / 2;
    else if (art.side === 'right') group.rotation.y = -Math.PI / 2;

    const isEnd = art.side === 'end';
    const canvasW = isEnd ? 5.2 : 3.2;
    const canvasH = isEnd ? 3.2 : 3.55;

    // Sage-olive architectural wall alcove surround (just like photo)
    const alcove = new THREE.Mesh(
      new THREE.BoxGeometry(canvasW + 0.65, canvasH + 0.65, 0.08),
      alcoveMat
    );
    group.add(alcove);

    // Gilded gold picture frame
    const goldFrame = new THREE.Mesh(
      new THREE.BoxGeometry(canvasW + 0.28, canvasH + 0.28, 0.15),
      goldFrameMat
    );
    group.add(goldFrame);

    // Artwork canvas
    const artMat = new THREE.MeshStandardMaterial({
      map: createPaintingTexture(idx, portraitImg),
      roughness: 0.45,
      metalness: 0.04,
      emissive: new THREE.Color(0x2a1f14),
      emissiveIntensity: 0.22,
    });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(canvasW, canvasH), artMat);
    artMesh.position.z = 0.095;
    artMesh.userData.artworkIndex = idx;
    group.add(artMesh);
    interactiveMeshes.push(artMesh);

    // Museum plaque
    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.3, 0.32),
      new THREE.MeshBasicMaterial({ map: createPlaqueTexture(art.num, art.title) })
    );
    plaqueMesh.position.set(0, -canvasH / 2 - 0.56, 0.04);
    plaqueMesh.userData.artworkIndex = idx;
    group.add(plaqueMesh);
    interactiveMeshes.push(plaqueMesh);

    scene.add(group);
    paintingObjects.push({ art, group, artMesh, artMat, goldFrame });
  });

  portraitImg.onload = () => {
    if (paintingObjects[0]) {
      const updated = createPaintingTexture(0, portraitImg);
      paintingObjects[0].artMat.map.dispose();
      paintingObjects[0].artMat.map = updated;
      paintingObjects[0].artMat.needsUpdate = true;
    }
  };

  // ─── DAYLIGHT <-> EVENING AMBIANCE TOGGLE ───
  function applyAmbiance(daylight) {
    isDaylight = daylight;
    document.body.classList.toggle('evening-mode', !daylight);
    if (daylight) {
      scene.background.setHex(0xf4efe4);
      scene.fog.color.setHex(0xf2ece0);
      scene.fog.density = 0.0068;
      renderer.toneMappingExposure = 1.18;
      hemiLight.color.setHex(0xfffcf5);
      hemiLight.groundColor.setHex(0xc99c68);
      hemiLight.intensity = 1.45;
      sunLight.intensity = 1.25;
      ambientFill.intensity = 0.48;
      skylightMat.color.setHex(0xffffff);
      doorwayLightMat.color.setHex(0xfffaf0);
      paintingObjects.forEach(p => { p.artMat.emissiveIntensity = 0.22; });
      ambianceBtn.textContent = '☀ Daylight';
    } else {
      scene.background.setHex(0x11100e);
      scene.fog.color.setHex(0x11100e);
      scene.fog.density = 0.012;
      renderer.toneMappingExposure = 0.92;
      hemiLight.color.setHex(0x887458);
      hemiLight.groundColor.setHex(0x1e1610);
      hemiLight.intensity = 0.68;
      sunLight.intensity = 0.35;
      ambientFill.intensity = 0.22;
      skylightMat.color.setHex(0x3a3228);
      doorwayLightMat.color.setHex(0x504538);
      paintingObjects.forEach(p => { p.artMat.emissiveIntensity = 0.42; });
      ambianceBtn.textContent = '☾ Evening';
    }
  }
  ambianceBtn.addEventListener('click', () => applyAmbiance(!isDaylight));

  // ─── GUIDED CURATOR TOUR ───
  function stopTour() {
    if (!tourActive) return;
    tourActive = false;
    tourBtn.classList.remove('active');
    tourBtn.textContent = '▶ Tour';
  }
  tourBtn.addEventListener('click', () => {
    if (mode !== 'corridor') returnToGallery();
    tourActive = !tourActive;
    tourBtn.classList.toggle('active', tourActive);
    tourBtn.textContent = tourActive ? '❚❚ Tour' : '▶ Tour';
    if (tourActive && targetZ <= Z_END + 1) targetZ = Z_START;
  });

  // ─── FAST PRELOADER & ENTRANCE ───
  const dismissLoader = () => loader.classList.add('done');
  if (document.readyState === 'complete') setTimeout(dismissLoader, 120);
  else window.addEventListener('load', () => setTimeout(dismissLoader, 120));

  if (facade && landing && !isMobile()) {
    landing.addEventListener('mousemove', (e) => {
      if (hasEntered) return;
      const rx = (e.clientX / window.innerWidth - 0.5) * 6;
      const ry = (e.clientY / window.innerHeight - 0.5) * -6;
      facade.style.transform = `rotateX(${ry}deg) rotateY(${rx}deg)`;
    });
    landing.addEventListener('mouseleave', () => { facade.style.transform = ''; });
  }

  function enterMuseum() {
    if (hasEntered) return;
    hasEntered = true;
    doors.classList.add('open');
    tapText.classList.add('hide');

    setTimeout(() => {
      landing.classList.add('entered');
      hud.classList.remove('hidden');
    }, 340);
  }
  doors.addEventListener('click', enterMuseum);
  doors.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterMuseum(); }
  });

  // ─── NAVIGATION & EXHIBITION LOGIC ───
  function clampZ(z) {
    return Math.max(Z_END, Math.min(Z_START, z));
  }

  function updateCorridorProgress() {
    const ratio = Math.max(0, Math.min(1, (Z_START - targetZ) / (Z_START - Z_END)));
    if (corridorFill) corridorFill.style.width = `${ratio * 100}%`;
    if (minimapVisitor) minimapVisitor.style.top = `${4 + ratio * 90}%`;
    if (minimapCone) minimapCone.style.top = `${4 + ratio * 90}%`;

    let closest = 0;
    let bestDist = Infinity;
    ARTWORKS.forEach((a, i) => {
      const d = Math.abs(targetZ - a.z);
      if (d < bestDist) { bestDist = d; closest = i; }
    });
    trackPips.forEach((pip, i) => pip.classList.toggle('active', i === closest));
    minimapDots.forEach((dot, i) => dot.classList.toggle('active', i === closest));
    if (hudProximity) {
      hudProximity.textContent = targetZ > Z_START - 2 ? 'Grand Gallery · Entrance' : `Near ${ARTWORKS[closest].num} · ${ARTWORKS[closest].title}`;
    }
  }

  function showExhibitionContent(index) {
    const art = ARTWORKS[index];
    exPlateNum.textContent = `WORK NO. ${art.num}`;
    exWallTag.textContent = art.bay.toUpperCase();
    exPanel.classList.toggle('side-left', art.side === 'right');

    document.querySelectorAll('.ex-content').forEach((sec, i) => {
      sec.classList.toggle('active', i === index);
    });
    exBody.scrollTop = 0;
    exPanel.classList.add('open');
    exPanel.setAttribute('aria-hidden', 'false');
    hudBottom.classList.add('suppressed');
  }

  function approachPainting(index) {
    if (index < 0 || index >= ARTWORKS.length) return;
    stopTour();
    if (mode === 'corridor') savedCorridorZ = targetZ;

    activeArtworkIndex = index;
    mode = 'approaching';
    const art = ARTWORKS[index];

    if (art.side === 'left') {
      desiredCamPos.set(-1.55, 2.35, art.z);
      targetYaw = currentYaw + shortestAngleDelta(currentYaw, Math.PI / 2);
      targetPitch = 0.04;
    } else if (art.side === 'right') {
      desiredCamPos.set(1.55, 2.35, art.z);
      targetYaw = currentYaw + shortestAngleDelta(currentYaw, -Math.PI / 2);
      targetPitch = 0.04;
    } else {
      desiredCamPos.set(1.3, 2.4, -55.8);
      targetYaw = currentYaw + shortestAngleDelta(currentYaw, 0.18);
      targetPitch = 0.04;
    }

    if (directory.classList.contains('open')) {
      directory.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    hoverPlaque.classList.remove('visible');

    targetZ = clampZ(art.z + (art.side === 'end' ? 6.0 : 4.2));
    updateCorridorProgress();
  }

  function returnToGallery() {
    if (mode === 'corridor') return;
    exPanel.classList.remove('open');
    exPanel.setAttribute('aria-hidden', 'true');
    hudBottom.classList.remove('suppressed');
    mode = 'returning';
    targetZ = clampZ(savedCorridorZ);
    targetYaw = currentYaw + shortestAngleDelta(currentYaw, 0);
    targetPitch = 0.03;
    activeArtworkIndex = -1;
  }

  backGalleryBtn.addEventListener('click', returnToGallery);
  exPrevBtn.addEventListener('click', () => {
    const prev = (activeArtworkIndex - 1 + ARTWORKS.length) % ARTWORKS.length;
    exPanel.classList.remove('open');
    approachPainting(prev);
  });
  exNextBtn.addEventListener('click', () => {
    const next = (activeArtworkIndex + 1) % ARTWORKS.length;
    exPanel.classList.remove('open');
    approachPainting(next);
  });

  // ─── 360° POINTER DRAG + FAST WALK + RAYCAST CLICK ───
  const raycaster = new THREE.Raycaster();
  let isDragging = false;
  let dragPrevX = 0;
  let dragPrevY = 0;
  let totalDragDist = 0;

  window.addEventListener('pointermove', (e) => {
    pointerScreenX = e.clientX;
    pointerScreenY = e.clientY;
    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;

    if (isDragging && hasEntered && mode === 'corridor') {
      const dx = e.clientX - dragPrevX;
      const dy = e.clientY - dragPrevY;
      totalDragDist += Math.hypot(dx, dy);
      dragPrevX = e.clientX;
      dragPrevY = e.clientY;

      if (e.pointerType === 'touch') {
        if (Math.abs(dx) >= Math.abs(dy)) {
          targetYaw += dx * 0.0065;
        } else {
          targetZ = clampZ(targetZ + dy * 0.08);
          updateCorridorProgress();
        }
      } else {
        targetYaw += dx * 0.0052;
        targetPitch = Math.max(-0.72, Math.min(0.84, targetPitch + dy * 0.004));
      }
      if (totalDragDist > 5) stopTour();
    }
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    if (!hasEntered) return;
    isDragging = true;
    dragPrevX = e.clientX;
    dragPrevY = e.clientY;
    totalDragDist = 0;
  });

  window.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (!hasEntered || totalDragDist > 10 || e.target !== canvas) return;

    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);
    if (hits.length > 0) {
      const idx = hits[0].object.userData.artworkIndex;
      if (typeof idx === 'number') approachPainting(idx);
    }
  });

  window.addEventListener('wheel', (e) => {
    if (!hasEntered || mode === 'inspecting' || mode === 'approaching') return;
    stopTour();
    targetZ = clampZ(targetZ - e.deltaY * 0.024);
    updateCorridorProgress();
  }, { passive: true });

  document.addEventListener('keydown', (e) => {
    if (!hasEntered) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterMuseum(); }
      return;
    }
    const tag = document.activeElement && document.activeElement.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;

    if (e.key === 'Escape') {
      if (directory.classList.contains('open')) {
        directory.classList.remove('open');
        menuToggle.classList.remove('active');
        menuToggle.setAttribute('aria-expanded', 'false');
      } else if (mode === 'inspecting' || mode === 'approaching') {
        returnToGallery();
      }
      return;
    }
    keysPressed.add(e.key.toLowerCase());
  });
  document.addEventListener('keyup', (e) => keysPressed.delete(e.key.toLowerCase()));

  // HUD Controls
  compassResetBtn.addEventListener('click', () => {
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    targetYaw = currentYaw + shortestAngleDelta(currentYaw, 0);
    targetPitch = 0.03;
  });

  hudHome.addEventListener('click', () => {
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    targetZ = Z_START;
    targetYaw = currentYaw + shortestAngleDelta(currentYaw, 0);
    targetPitch = 0.03;
    updateCorridorProgress();
  });

  stepBackBtn.addEventListener('click', () => {
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    targetZ = clampZ(targetZ + 9);
    updateCorridorProgress();
  });

  stepForwardBtn.addEventListener('click', () => {
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    targetZ = clampZ(targetZ - 9);
    updateCorridorProgress();
  });

  corridorTrack.addEventListener('click', (e) => {
    if (e.target.classList.contains('track-pip')) return;
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    const rect = corridorTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    targetZ = clampZ(Z_START - ratio * (Z_START - Z_END));
    updateCorridorProgress();
  });

  trackPips.forEach(pip => pip.addEventListener('click', () => approachPainting(parseInt(pip.dataset.artwork, 10))));
  minimapDots.forEach(dot => dot.addEventListener('click', () => approachPainting(parseInt(dot.dataset.artwork, 10))));
  dirItems.forEach(btn => btn.addEventListener('click', () => approachPainting(parseInt(btn.dataset.artwork, 10))));

  menuToggle.addEventListener('click', () => {
    const open = directory.classList.toggle('open');
    menuToggle.classList.toggle('active', open);
    menuToggle.setAttribute('aria-expanded', String(open));
  });

  document.addEventListener('click', (e) => {
    if (directory.classList.contains('open') && !directory.contains(e.target) && !menuToggle.contains(e.target)) {
      directory.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
  });

  window.addEventListener('resize', () => {
    camera.fov = getFov();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ─── SNAPPY 60-120FPS RENDER LOOP ───
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (hasEntered && mode === 'corridor') {
      if (tourActive) {
        targetZ = clampZ(targetZ - 3.6 * dt);
        targetYaw = Math.sin(elapsed * 0.55) * 0.52;
        updateCorridorProgress();
        if (targetZ <= Z_END + 0.2) stopTour();
      }

      const walkSpeed = 17.5 * dt;
      const turnSpeed = 2.1 * dt;
      if (keysPressed.has('w') || keysPressed.has('arrowup')) {
        stopTour(); targetZ = clampZ(targetZ - walkSpeed); updateCorridorProgress();
      }
      if (keysPressed.has('s') || keysPressed.has('arrowdown')) {
        stopTour(); targetZ = clampZ(targetZ + walkSpeed); updateCorridorProgress();
      }
      if (keysPressed.has('a') || keysPressed.has('arrowleft')) {
        stopTour(); targetYaw += turnSpeed;
      }
      if (keysPressed.has('d') || keysPressed.has('arrowright')) {
        stopTour(); targetYaw -= turnSpeed;
      }
    }

    const lerpRate = prefersReducedMotion ? 1 : 1 - Math.exp(-10.5 * dt);

    if (mode === 'corridor') {
      currentZ += (targetZ - currentZ) * lerpRate;
      const swayY = prefersReducedMotion ? 0 : Math.sin(currentZ * 0.65) * 0.015;
      desiredCamPos.set(0, 1.82 + swayY, currentZ);
      camPos.lerp(desiredCamPos, lerpRate);
    } else if (mode === 'approaching' || mode === 'inspecting') {
      camPos.lerp(desiredCamPos, lerpRate);
      if (mode === 'approaching' && camPos.distanceTo(desiredCamPos) < 0.45) {
        mode = 'inspecting';
        showExhibitionContent(activeArtworkIndex);
      }
    } else if (mode === 'returning') {
      desiredCamPos.set(0, 1.82, targetZ);
      camPos.lerp(desiredCamPos, lerpRate);
      currentZ = camPos.z;
      if (camPos.distanceTo(desiredCamPos) < 0.3 && Math.abs(shortestAngleDelta(currentYaw, targetYaw)) < 0.1) {
        mode = 'corridor';
      }
    }

    currentYaw += (targetYaw - currentYaw) * lerpRate;
    currentPitch += (targetPitch - currentPitch) * lerpRate;

    camera.position.copy(camPos);
    camEuler.set(currentPitch, currentYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(camEuler);

    // Update 360° Compass & Floorplan Cone
    const deg = Math.round((((-currentYaw * 180) / Math.PI) % 360 + 360) % 360) % 360;
    if (compassAngleEl) compassAngleEl.textContent = `360° · ${deg}°`;
    if (minimapCone) minimapCone.style.transform = `translate(-50%, -50%) rotate(${deg + 180}deg)`;

    // Fast raycast hover
    if (hasEntered && !isMobile() && mode === 'corridor' && !isDragging && !directory.classList.contains('open')) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && hits[0].distance < 28) {
        const idx = hits[0].object.userData.artworkIndex;
        if (hoveredIndex !== idx) {
          hoveredIndex = idx;
          hoverPlaqueNum.textContent = `NO. ${ARTWORKS[idx].num}`;
          hoverPlaqueTitle.textContent = ARTWORKS[idx].title;
        }
        hoverPlaque.style.left = `${pointerScreenX}px`;
        hoverPlaque.style.top = `${pointerScreenY}px`;
        hoverPlaque.classList.add('visible');
        canvas.style.cursor = 'pointer';
      } else {
        hoveredIndex = -1;
        hoverPlaque.classList.remove('visible');
        canvas.style.cursor = 'grab';
      }
    } else {
      hoveredIndex = -1;
      hoverPlaque.classList.remove('visible');
      canvas.style.cursor = isDragging ? 'grabbing' : 'default';
    }

    // Subtle artwork luminance response on hover
    paintingObjects.forEach((obj, idx) => {
      const active = idx === hoveredIndex || idx === activeArtworkIndex;
      const baseEmissive = isDaylight ? 0.22 : 0.42;
      const targetEmissive = active ? baseEmissive + 0.22 : baseEmissive;
      obj.artMat.emissiveIntensity += (targetEmissive - obj.artMat.emissiveIntensity) * 0.16;
    });

    renderer.render(scene, camera);
  }

  updateCorridorProgress();
  animate();
})();

// ─── RESUME DOWNLOAD ───
window.forceDownloadResume = function (e) {
  e.preventDefault();
  const url = e.currentTarget.getAttribute('href') || 'resume.pdf';
  const btn = e.currentTarget;
  const originalText = btn.innerText;
  btn.innerText = 'Downloading...';

  fetch(url, { cache: 'no-store' })
    .then(res => {
      if (!res.ok) throw new Error('Network response was not ok');
      return res.blob();
    })
    .then(blob => {
      const downloadBlob = new Blob([blob], { type: 'application/pdf' });
      const blobUrl = window.URL.createObjectURL(downloadBlob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = blobUrl;
      a.download = 'Vengatesh_Perumal_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { btn.innerText = originalText; }, 600);
      setTimeout(() => {
        document.body.removeChild(a);
        window.URL.revokeObjectURL(blobUrl);
      }, 2500);
    })
    .catch(err => {
      console.error('Download failed:', err);
      btn.innerText = originalText;
      window.open(url, '_blank');
    });
};
