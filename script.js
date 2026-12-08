/* ═══════════════════════════════════════════════════════
   VENGATESH PERUMAL — 3D LUXURY DIGITAL ART MUSEUM
   Real-time Three.js Architecture, Marble Reflections & Camera
   ═══════════════════════════════════════════════════════ */

import * as THREE from 'three';
import { Reflector } from 'three/examples/jsm/objects/Reflector.js';
import profileUrl from './profile.jpg';

(function () {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => window.innerWidth <= 900;

  // ─── MUSEUM ARTWORK DEFINITIONS (9 TOPICS) ───
  const ARTWORKS = [
    { id: 0, num: '01', title: 'About Me',     side: 'left',  x: -5.42, y: 2.25, z: -2.0,  bay: 'Left · Bay I' },
    { id: 1, num: '02', title: 'Education',    side: 'right', x:  5.42, y: 2.25, z: -6.2,  bay: 'Right · Bay I' },
    { id: 2, num: '03', title: 'Skills',       side: 'left',  x: -5.42, y: 2.25, z: -15.5, bay: 'Left · Bay II' },
    { id: 3, num: '04', title: 'Projects',     side: 'right', x:  5.42, y: 2.25, z: -19.8, bay: 'Right · Bay II' },
    { id: 4, num: '05', title: 'Awards',       side: 'left',  x: -5.42, y: 2.25, z: -29.5, bay: 'Left · Bay III' },
    { id: 5, num: '06', title: 'Certificates', side: 'right', x:  5.42, y: 2.25, z: -33.8, bay: 'Right · Bay III' },
    { id: 6, num: '07', title: 'Achievements', side: 'left',  x: -5.42, y: 2.25, z: -43.5, bay: 'Left · Bay IV' },
    { id: 7, num: '08', title: 'Experience',   side: 'right', x:  5.42, y: 2.25, z: -47.8, bay: 'Right · Bay IV' },
    { id: 8, num: '09', title: 'Contact',      side: 'end',   x:  0.0,  y: 2.35, z: -61.75, bay: 'Sanctum · End' },
  ];

  const Z_START = 6.2;
  const Z_END = -55.2;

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
  const menuToggle       = document.getElementById('menu-toggle');
  const directory        = document.getElementById('gallery-directory');
  const corridorTrack    = document.getElementById('corridor-track');
  const corridorFill     = document.getElementById('corridor-fill');
  const stepBackBtn      = document.getElementById('step-back');
  const stepForwardBtn   = document.getElementById('step-forward');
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
  let targetZ = Z_START;
  let currentZ = Z_START;
  let savedCorridorZ = Z_START;
  let activeArtworkIndex = -1;
  let hoveredIndex = -1;
  let mouseNX = 0;
  let mouseNY = 0;
  let pointerScreenX = 0;
  let pointerScreenY = 0;
  const keysPressed = new Set();

  // Camera smooth state
  const camPos = new THREE.Vector3(0, 1.78, Z_START);
  const camLookAt = new THREE.Vector3(0, 1.78, Z_START - 12);
  const desiredCamPos = new THREE.Vector3(0, 1.78, Z_START);
  const desiredLookAt = new THREE.Vector3(0, 1.78, Z_START - 12);
  const tempLookMat = new THREE.Matrix4();
  const targetQuat = new THREE.Quaternion();

  // ─── THREE.JS RENDERER & SCENE ───
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060605);
  scene.fog = new THREE.FogExp2(0x090807, 0.0175);

  const getFov = () => (isMobile() ? 64 : 52);
  const camera = new THREE.PerspectiveCamera(getFov(), window.innerWidth / window.innerHeight, 0.1, 120);
  camera.position.copy(camPos);
  camera.lookAt(camLookAt);

  // ─── BASE LIGHTING ───
  const hemiLight = new THREE.HemisphereLight(0x524536, 0x0d0b0a, 0.85);
  scene.add(hemiLight);

  const entranceFill = new THREE.PointLight(0xffdfb0, 14.0, 26, 1.5);
  entranceFill.position.set(0, 5.2, 5.2);
  scene.add(entranceFill);

  // ─── PROCEDURAL MUSEUM TEXTURES ───
  function createStoneTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e1c1a';
    ctx.fillRect(0, 0, 512, 512);

    // Organic stone grain
    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 22 + Math.floor(Math.random() * 20);
      ctx.fillStyle = `rgba(${v}, ${v - 1}, ${v - 3}, 0.25)`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Architectural block joints
    ctx.strokeStyle = 'rgba(8, 8, 7, 0.72)';
    ctx.lineWidth = 2;
    for (let y = 0; y <= 512; y += 128) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
    }
    for (let x = 0; x <= 512; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createSideWallTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#171513';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 18 + Math.floor(Math.random() * 18);
      ctx.fillStyle = `rgba(${v}, ${v - 1}, ${v - 2}, 0.28)`;
      ctx.fillRect(x, y, 2, 2);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createMarbleOverlayTexture() {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 1024;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#070706';
    ctx.fillRect(0, 0, 1024, 1024);

    // Calcite ivory & warm gold veins
    for (let v = 0; v < 26; v++) {
      ctx.beginPath();
      let x = Math.random() * 1024;
      let y = Math.random() * 1024;
      ctx.moveTo(x, y);
      const isGold = v % 3 === 0;
      ctx.strokeStyle = isGold ? 'rgba(201, 163, 91, 0.22)' : 'rgba(185, 178, 166, 0.14)';
      ctx.lineWidth = Math.random() * 2.2 + 0.6;
      for (let s = 0; s < 5; s++) {
        const cx = x + (Math.random() - 0.5) * 240;
        const cy = y + (Math.random() - 0.5) * 240;
        x += (Math.random() - 0.5) * 280;
        y += (Math.random() - 0.5) * 280;
        ctx.quadraticCurveTo(cx, cy, x, y);
      }
      ctx.stroke();
    }

    // Subtle dark marble tile grid
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.78)';
    ctx.lineWidth = 3;
    for (let i = 0; i <= 1024; i += 256) {
      ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 1024); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(1024, i); ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 10);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createLightBeamTexture() {
    const c = document.createElement('canvas');
    c.width = 128; c.height = 256;
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, 256);
    grad.addColorStop(0.0, 'rgba(255, 224, 162, 0.45)');
    grad.addColorStop(0.45, 'rgba(225, 182, 105, 0.14)');
    grad.addColorStop(1.0, 'rgba(200, 155, 80, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
    const tex = new THREE.CanvasTexture(c);
    return tex;
  }

  function createDustSprite() {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255, 232, 178, 1)');
    g.addColorStop(0.4, 'rgba(235, 195, 118, 0.4)');
    g.addColorStop(1, 'rgba(235, 195, 118, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }

  function createPlaqueTexture(num, title) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');

    ctx.fillStyle = '#181410';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#c9a35b';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 112);

    ctx.fillStyle = '#c9a35b';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`NO. ${num}`, 256, 46);

    ctx.fillStyle = '#f2ece1';
    ctx.font = '600 36px "Cinzel", serif';
    ctx.fillText(title.toUpperCase(), 256, 94);

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Bespoke Chiaroscuro Oil Painting Generator for each of the 9 works
  function createPaintingTexture(artIndex, portraitImg) {
    const c = document.createElement('canvas');
    c.width = artIndex === 8 ? 900 : 720;
    c.height = artIndex === 8 ? 660 : 880;
    const ctx = c.getContext('2d');
    const W = c.width;
    const H = c.height;

    // Warm dark canvas ground
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.5, W * 0.78);
    const palettes = [
      ['#3b2a19', '#120e0b'], // 01 About Me
      ['#3e2c1a', '#100d0a'], // 02 Education
      ['#2f271d', '#0f0e0c'], // 03 Skills
      ['#342a1c', '#0d0d0d'], // 04 Projects
      ['#453017', '#120d09'], // 05 Awards
      ['#3a2b1c', '#100d0a'], // 06 Certificates
      ['#382917', '#0e0c0a'], // 07 Achievements
      ['#342618', '#0d0b09'], // 08 Experience
      ['#4a351b', '#0d0b09'], // 09 Contact (Sanctum)
    ];
    const [mid, edge] = palettes[artIndex] || palettes[0];
    bg.addColorStop(0, mid);
    bg.addColorStop(1, edge);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (artIndex === 0 && portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
      // Portrait oil-painting chiaroscuro composite
      const aspect = portraitImg.naturalWidth / portraitImg.naturalHeight;
      let dw = W * 0.86;
      let dh = dw / aspect;
      if (dh < H * 0.86) { dh = H * 0.86; dw = dh * aspect; }
      ctx.globalAlpha = 0.88;
      ctx.drawImage(portraitImg, (W - dw) / 2, (H - dh) * 0.32, dw, dh);
      ctx.globalAlpha = 1;
      const vig = ctx.createRadialGradient(W / 2, H * 0.44, W * 0.16, W / 2, H * 0.5, W * 0.65);
      vig.addColorStop(0, 'rgba(218, 165, 82, 0.08)');
      vig.addColorStop(0.65, 'rgba(20, 14, 10, 0.55)');
      vig.addColorStop(1, 'rgba(10, 8, 6, 0.96)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    } else if (artIndex === 1) {
      // Education: Classical illuminated rotunda arch & columns
      ctx.strokeStyle = 'rgba(230, 190, 120, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.42, 180, Math.PI, 0); ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(215, 174, 102, 0.25)' : 'rgba(215, 174, 102, 0.12)';
        ctx.fillRect(W / 2 + i * 58 - 10, H * 0.42, 20, 290);
      }
      ctx.fillStyle = 'rgba(245, 214, 148, 0.35)';
      ctx.beginPath(); ctx.arc(W / 2, H * 0.34, 48, 0, Math.PI * 2); ctx.fill();
    } else if (artIndex === 2) {
      // Skills: Vitruvian geometric polyhedron & compass circles
      ctx.strokeStyle = 'rgba(229, 193, 122, 0.52)';
      ctx.lineWidth = 2.5;
      [120, 195, 240].forEach(r => { ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.strokeRect(W / 2 - 170, H / 2 - 170, 340, 340);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-140, -140, 280, 280);
      ctx.restore();
    } else if (artIndex === 3) {
      // Projects: Architectural skyline & illuminated bridge reflection
      for (let i = 0; i < 9; i++) {
        const bx = 90 + i * 62;
        const bh = 140 + ((i * 73) % 240);
        ctx.fillStyle = `rgba(218, 178, 106, ${0.14 + (i % 3) * 0.08})`;
        ctx.fillRect(bx, H * 0.62 - bh, 44, bh);
      }
      ctx.strokeStyle = 'rgba(244, 212, 145, 0.6)';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(60, H * 0.62); ctx.lineTo(W - 60, H * 0.62); ctx.stroke();
    } else if (artIndex === 4) {
      // Awards: Golden laurel wreath & triumphal chalice silhouette
      ctx.strokeStyle = 'rgba(235, 198, 118, 0.65)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.45, 175, 0.35 * Math.PI, 0.65 * Math.PI, true); ctx.stroke();
      ctx.fillStyle = 'rgba(232, 190, 108, 0.42)';
      ctx.beginPath();
      ctx.moveTo(W / 2 - 80, H * 0.34); ctx.lineTo(W / 2 + 80, H * 0.34);
      ctx.lineTo(W / 2 + 26, H * 0.54); ctx.lineTo(W / 2 - 26, H * 0.54); ctx.closePath(); ctx.fill();
      ctx.fillRect(W / 2 - 12, H * 0.54, 24, 110);
      ctx.fillRect(W / 2 - 64, H * 0.66, 128, 18);
    } else if (artIndex === 5) {
      // Certificates: Parchment scroll & wax seal emblem
      ctx.fillStyle = 'rgba(235, 220, 192, 0.16)';
      ctx.fillRect(W * 0.22, H * 0.22, W * 0.56, H * 0.56);
      ctx.strokeStyle = 'rgba(220, 182, 112, 0.5)';
      ctx.lineWidth = 2;
      ctx.strokeRect(W * 0.25, H * 0.25, W * 0.5, H * 0.5);
      ctx.fillStyle = 'rgba(182, 74, 58, 0.72)';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.63, 38, 0, Math.PI * 2); ctx.fill();
    } else if (artIndex === 6) {
      // Achievements: Ascending chiaroscuro monolith steps
      for (let i = 0; i < 4; i++) {
        const mw = 68;
        const mh = 130 + i * 85;
        ctx.fillStyle = `rgba(226, 184, 108, ${0.18 + i * 0.08})`;
        ctx.fillRect(150 + i * 115, H * 0.74 - mh, mw, mh);
      }
    } else if (artIndex === 7) {
      // Experience: Interlocking watchmaker horology gears
      [[W * 0.42, H * 0.44, 125], [W * 0.62, H * 0.58, 86]].forEach(([gx, gy, gr]) => {
        ctx.strokeStyle = 'rgba(229, 192, 118, 0.55)';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(gx, gy, gr * 0.6, 0, Math.PI * 2); ctx.stroke();
      });
    } else {
      // 09 Contact (Sanctum vanishing point): Luminous figure / golden portal light
      const glow = ctx.createRadialGradient(W / 2, H * 0.42, 18, W / 2, H * 0.45, 250);
      glow.addColorStop(0, 'rgba(255, 232, 178, 0.85)');
      glow.addColorStop(0.45, 'rgba(212, 166, 86, 0.34)');
      glow.addColorStop(1, 'rgba(20, 14, 10, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(244, 214, 146, 0.6)';
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.48, 120, Math.PI, 0); ctx.lineTo(W / 2 + 120, H * 0.8);
      ctx.moveTo(W / 2 - 120, H * 0.48); ctx.lineTo(W / 2 - 120, H * 0.8); ctx.stroke();
    }

    // Fine canvas linen weave overlay
    ctx.fillStyle = 'rgba(255, 240, 210, 0.025)';
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);

    // Inner artwork frame title subtly integrated at bottom edge
    ctx.fillStyle = 'rgba(242, 236, 225, 0.7)';
    ctx.font = '500 22px "Cinzel", serif';
    ctx.textAlign = 'center';
    ctx.fillText(ARTWORKS[artIndex].title.toUpperCase(), W / 2, H - 36);
    ctx.restore();

    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // ─── BUILD MUSEUM CORRIDOR ARCHITECTURE ───
  const stoneTex = createStoneTexture();
  stoneTex.repeat.set(3, 2);
  const sideWallTex = createSideWallTexture();
  const marbleOverlayTex = createMarbleOverlayTexture();
  const lightBeamTex = createLightBeamTexture();

  const wallMat = new THREE.MeshStandardMaterial({
    map: sideWallTex,
    roughness: 0.88,
    metalness: 0.08,
  });

  const archWallMat = new THREE.MeshStandardMaterial({
    map: stoneTex,
    roughness: 0.82,
    metalness: 0.1,
  });

  const archWoodMat = new THREE.MeshStandardMaterial({
    color: 0x3b2616,
    roughness: 0.48,
    metalness: 0.22,
  });

  const ceilingMat = new THREE.MeshStandardMaterial({
    color: 0x0e0d0c,
    roughness: 0.92,
  });

  // Floor: Real-time Reflector + Glossy Veined Black Marble Overlay
  const floorGeo = new THREE.PlaneGeometry(12, 76);
  const reflectorRes = isMobile() ? 512 : 1024;
  const floorReflector = new Reflector(floorGeo, {
    clipBias: 0.003,
    textureWidth: reflectorRes,
    textureHeight: reflectorRes,
    color: 0x524c44,
  });
  floorReflector.rotation.x = -Math.PI / 2;
  floorReflector.position.set(0, 0, -28);
  scene.add(floorReflector);

  const marbleOverlay = new THREE.Mesh(
    floorGeo,
    new THREE.MeshStandardMaterial({
      map: marbleOverlayTex,
      roughness: 0.14,
      metalness: 0.18,
      transparent: true,
      opacity: 0.72,
    })
  );
  marbleOverlay.rotation.x = -Math.PI / 2;
  marbleOverlay.position.set(0, 0.005, -28);
  scene.add(marbleOverlay);

  // Corridor Length Geometry (z = +10 to -62.5)
  const corridorLen = 73;
  const corridorCenterZ = -26.5;

  const leftWall = new THREE.Mesh(new THREE.PlaneGeometry(corridorLen, 7.6), wallMat);
  leftWall.rotation.y = Math.PI / 2;
  leftWall.position.set(-5.6, 3.8, corridorCenterZ);
  scene.add(leftWall);

  const rightWall = new THREE.Mesh(new THREE.PlaneGeometry(corridorLen, 7.6), wallMat);
  rightWall.rotation.y = -Math.PI / 2;
  rightWall.position.set(5.6, 3.8, corridorCenterZ);
  scene.add(rightWall);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(11.4, corridorLen), ceilingMat);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.set(0, 7.5, corridorCenterZ);
  scene.add(ceiling);

  const endWall = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 7.6), archWallMat);
  endWall.position.set(0, 3.8, -62.2);
  scene.add(endWall);

  // Back wall behind entrance so reflections don't clip into void
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 7.6), archWallMat);
  backWall.rotation.y = Math.PI;
  backWall.position.set(0, 3.8, 10.0);
  scene.add(backWall);

  // Baseboards along left and right walls
  const baseboardMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.4, metalness: 0.3 });
  [-5.52, 5.52].forEach(bx => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, corridorLen), baseboardMat);
    base.position.set(bx, 0.12, corridorCenterZ);
    scene.add(base);
  });

  // ─── 4 GRAND ARCHITECTURAL ARCHES ───
  function createArchway(zPos) {
    const group = new THREE.Group();
    group.position.set(0, 0, zPos);

    const W = 11.2;
    const H = 7.5;
    const R = 3.7;
    const springY = 2.45;

    const wallShape = new THREE.Shape();
    wallShape.moveTo(-W / 2, 0);
    wallShape.lineTo(W / 2, 0);
    wallShape.lineTo(W / 2, H);
    wallShape.lineTo(-W / 2, H);
    wallShape.closePath();

    const archHole = new THREE.Path();
    archHole.moveTo(-R, 0);
    archHole.lineTo(-R, springY);
    archHole.absarc(0, springY, R, Math.PI, 0, true);
    archHole.lineTo(R, 0);
    archHole.closePath();
    wallShape.holes.push(archHole);

    const wallGeo = new THREE.ExtrudeGeometry(wallShape, { depth: 0.55, bevelEnabled: false });
    wallGeo.translate(0, 0, -0.275);
    const pierMesh = new THREE.Mesh(wallGeo, archWallMat);
    group.add(pierMesh);

    // Sculpted dark walnut/bronze inner arch molding
    const trimShape = new THREE.Shape();
    const ROuter = R + 0.34;
    trimShape.moveTo(-ROuter, 0);
    trimShape.lineTo(-ROuter, springY);
    trimShape.absarc(0, springY, ROuter, Math.PI, 0, true);
    trimShape.lineTo(ROuter, 0);
    trimShape.lineTo(R, 0);
    trimShape.lineTo(R, springY);
    trimShape.absarc(0, springY, R, 0, Math.PI, false);
    trimShape.lineTo(-R, 0);
    trimShape.closePath();

    const trimGeo = new THREE.ExtrudeGeometry(trimShape, { depth: 0.72, bevelEnabled: true, bevelThickness: 0.04, bevelSize: 0.04, bevelSegments: 2 });
    trimGeo.translate(0, 0, -0.36);
    const trimMesh = new THREE.Mesh(trimGeo, archWoodMat);
    group.add(trimMesh);

    // Soft warm downlight under each arch
    const archLight = new THREE.PointLight(0xffdca3, 12.0, 18, 1.5);
    archLight.position.set(0, 6.1, 0);
    group.add(archLight);

    scene.add(group);
  }

  [-10, -24, -38, -52].forEach(createArchway);

  // ─── 9 FRAMED PAINTINGS + SPOTLIGHTS + VOLUMETRIC CONES ───
  const goldFrameMat = new THREE.MeshStandardMaterial({
    color: 0xcfa44e,
    roughness: 0.28,
    metalness: 0.86,
  });
  const innerBezelMat = new THREE.MeshStandardMaterial({
    color: 0x16120e,
    roughness: 0.65,
    metalness: 0.2,
  });
  const coneMatBase = new THREE.MeshBasicMaterial({
    map: lightBeamTex,
    transparent: true,
    opacity: 0.16,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });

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
    const canvasW = isEnd ? 3.2 : 2.3;
    const canvasH = isEnd ? 2.4 : 2.85;
    const frameThick = 0.22;

    // Ornate multi-tier gold frame
    const outerFrame = new THREE.Mesh(
      new THREE.BoxGeometry(canvasW + frameThick * 2, canvasH + frameThick * 2, 0.16),
      goldFrameMat
    );
    group.add(outerFrame);

    const innerMat = new THREE.Mesh(
      new THREE.BoxGeometry(canvasW + 0.14, canvasH + 0.14, 0.19),
      innerBezelMat
    );
    group.add(innerMat);

    // Artwork canvas
    const artTex = createPaintingTexture(idx, portraitImg);
    const artMat = new THREE.MeshStandardMaterial({
      map: artTex,
      roughness: 0.45,
      metalness: 0.05,
      emissive: new THREE.Color(0x22170a),
      emissiveIntensity: 0.16,
    });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(canvasW, canvasH), artMat);
    artMesh.position.z = 0.105;
    artMesh.userData.artworkIndex = idx;
    group.add(artMesh);
    interactiveMeshes.push(artMesh);

    // Museum brass title plaque mounted below frame
    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.28),
      new THREE.MeshBasicMaterial({ map: createPlaqueTexture(art.num, art.title) })
    );
    plaqueMesh.position.set(0, -canvasH / 2 - 0.44, 0.02);
    plaqueMesh.userData.artworkIndex = idx;
    group.add(plaqueMesh);
    interactiveMeshes.push(plaqueMesh);

    // Dedicated warm gallery spotlight aimed at painting
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, 0, 0.1);
    group.add(spotTarget);

    const spot = new THREE.SpotLight(0xffe1a6, isEnd ? 26 : 19, 15, Math.PI / 5.4, 0.75, 1.35);
    spot.position.set(0, 3.3, 2.35);
    spot.target = spotTarget;
    group.add(spot);

    // Ceiling fixture housing + soft volumetric dust light cone
    const fixture = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.24, 12),
      new THREE.MeshStandardMaterial({ color: 0x1a1815, metalness: 0.6, roughness: 0.4 })
    );
    fixture.position.set(0, 3.35, 2.35);
    fixture.rotation.x = Math.PI / 5;
    group.add(fixture);

    const coneGeo = new THREE.ConeGeometry(1.45, 4.4, 24, 1, true);
    const coneMat = coneMatBase.clone();
    const cone = new THREE.Mesh(coneGeo, coneMat);
    cone.position.set(0, 1.4, 1.2);
    cone.rotation.x = -0.58;
    group.add(cone);

    scene.add(group);
    paintingObjects.push({ art, group, artMesh, artMat, spot, coneMat, baseSpot: isEnd ? 26 : 19 });
  });

  // Refresh About Me portrait once profile.jpg finishes decoding
  portraitImg.onload = () => {
    if (paintingObjects[0]) {
      const updated = createPaintingTexture(0, portraitImg);
      paintingObjects[0].artMat.map.dispose();
      paintingObjects[0].artMat.map = updated;
      paintingObjects[0].artMat.needsUpdate = true;
    }
  };

  // ─── ATMOSPHERIC FLOATING DUST MOTES ───
  const dustCount = isMobile() ? 120 : 240;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3]     = (Math.random() - 0.5) * 9.5;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 5.8;
    dustPos[i * 3 + 2] = 6 - Math.random() * 67;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = new THREE.PointsMaterial({
    size: 0.085,
    map: createDustSprite(),
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const dustPoints = new THREE.Points(dustGeo, dustMat);
  scene.add(dustPoints);

  // ─── LANDING ENTRANCE LOGIC ───
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 600);
  });

  if (facade && landing && !isMobile()) {
    landing.addEventListener('mousemove', (e) => {
      if (hasEntered) return;
      const rx = (e.clientX / window.innerWidth - 0.5) * 7;
      const ry = (e.clientY / window.innerHeight - 0.5) * -7;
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
    }, 950);
  }

  doors.addEventListener('click', enterMuseum);
  doors.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enterMuseum(); }
  });

  // ─── CAMERA TARGET & EXHIBITION INTERACTION ───
  function clampZ(z) {
    return Math.max(Z_END, Math.min(Z_START, z));
  }

  function updateCorridorProgress() {
    const pct = ((Z_START - targetZ) / (Z_START - Z_END)) * 100;
    if (corridorFill) corridorFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;

    // Highlight nearest pip
    let closest = 0;
    let bestDist = Infinity;
    ARTWORKS.forEach((a, i) => {
      const d = Math.abs(targetZ - a.z);
      if (d < bestDist) { bestDist = d; closest = i; }
    });
    trackPips.forEach((pip, i) => pip.classList.toggle('active', i === closest));
  }

  function showExhibitionContent(index) {
    const art = ARTWORKS[index];
    exPlateNum.textContent = `WORK NO. ${art.num}`;
    exWallTag.textContent = art.bay.toUpperCase();

    // Position panel opposite the inspected wall so the 3D painting stays visible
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
    if (mode === 'corridor') savedCorridorZ = targetZ;

    activeArtworkIndex = index;
    mode = 'approaching';
    const art = ARTWORKS[index];

    if (art.side === 'left') {
      desiredCamPos.set(-1.55, 2.15, art.z);
      desiredLookAt.set(art.x, 2.2, art.z);
    } else if (art.side === 'right') {
      desiredCamPos.set(1.55, 2.15, art.z);
      desiredLookAt.set(art.x, 2.2, art.z);
    } else {
      desiredCamPos.set(1.1, 2.2, -56.0);
      desiredLookAt.set(0.75, 2.3, art.z);
    }

    // Close directory drawer if open
    if (directory.classList.contains('open')) {
      directory.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    hoverPlaque.classList.remove('visible');

    // Sync corridor progress to this painting
    targetZ = clampZ(art.z + (art.side === 'end' ? 5.5 : 4.2));
    updateCorridorProgress();
  }

  function returnToGallery() {
    if (mode === 'corridor') return;
    exPanel.classList.remove('open');
    exPanel.setAttribute('aria-hidden', 'true');
    hudBottom.classList.remove('suppressed');
    mode = 'returning';
    targetZ = clampZ(savedCorridorZ);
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

  // ─── CORRIDOR NAVIGATION CONTROLS ───
  window.addEventListener('wheel', (e) => {
    if (!hasEntered) return;
    if (mode === 'inspecting' || mode === 'approaching') return; // let exhibition drawer scroll naturally
    targetZ = clampZ(targetZ - e.deltaY * 0.014);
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

  // Touch drag to walk on mobile
  let touchStartY = null;
  let touchMoved = false;
  canvas.addEventListener('touchstart', (e) => {
    if (!hasEntered || mode !== 'corridor') return;
    touchStartY = e.touches[0].clientY;
    touchMoved = false;
  }, { passive: true });

  canvas.addEventListener('touchmove', (e) => {
    if (!hasEntered || mode !== 'corridor' || touchStartY === null) return;
    const dy = touchStartY - e.touches[0].clientY;
    if (Math.abs(dy) > 4) touchMoved = true;
    touchStartY = e.touches[0].clientY;
    targetZ = clampZ(targetZ - dy * 0.055);
    updateCorridorProgress();
  }, { passive: true });

  canvas.addEventListener('touchend', () => { touchStartY = null; });

  // HUD Navigation Buttons
  hudHome.addEventListener('click', () => {
    if (mode !== 'corridor') returnToGallery();
    targetZ = Z_START;
    updateCorridorProgress();
  });

  stepBackBtn.addEventListener('click', () => {
    if (mode !== 'corridor') returnToGallery();
    targetZ = clampZ(targetZ + 7);
    updateCorridorProgress();
  });

  stepForwardBtn.addEventListener('click', () => {
    if (mode !== 'corridor') returnToGallery();
    targetZ = clampZ(targetZ - 7);
    updateCorridorProgress();
  });

  corridorTrack.addEventListener('click', (e) => {
    if (e.target.classList.contains('track-pip')) return;
    if (mode !== 'corridor') returnToGallery();
    const rect = corridorTrack.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    targetZ = clampZ(Z_START - ratio * (Z_START - Z_END));
    updateCorridorProgress();
  });

  trackPips.forEach(pip => {
    pip.addEventListener('click', () => approachPainting(parseInt(pip.dataset.artwork, 10)));
  });

  dirItems.forEach(btn => {
    btn.addEventListener('click', () => approachPainting(parseInt(btn.dataset.artwork, 10)));
  });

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

  // ─── RAYCASTING FOR PAINTING HOVER & CLICK ───
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  let pointerDownX = 0;
  let pointerDownY = 0;

  window.addEventListener('pointermove', (e) => {
    pointerScreenX = e.clientX;
    pointerScreenY = e.clientY;
    mouseNX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseNY = (e.clientY / window.innerHeight - 0.5) * 2;
    pointerNDC.x = mouseNX;
    pointerNDC.y = -mouseNY;
  }, { passive: true });

  canvas.addEventListener('pointerdown', (e) => {
    pointerDownX = e.clientX;
    pointerDownY = e.clientY;
  });

  canvas.addEventListener('pointerup', (e) => {
    if (!hasEntered || touchMoved) return;
    const dist = Math.hypot(e.clientX - pointerDownX, e.clientY - pointerDownY);
    if (dist > 10) return;

    pointerNDC.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointerNDC.y = -(e.clientY / window.innerHeight) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(interactiveMeshes, false);

    if (hits.length > 0) {
      const idx = hits[0].object.userData.artworkIndex;
      if (typeof idx === 'number') {
        approachPainting(idx);
      }
    }
  });

  // ─── RESIZE HANDLER ───
  window.addEventListener('resize', () => {
    camera.fov = getFov();
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // ─── MAIN RENDER & CAMERA LOOP ───
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    // Keyboard corridor walking
    if (hasEntered && mode === 'corridor') {
      const walkSpeed = 12 * dt;
      if (keysPressed.has('w') || keysPressed.has('arrowup')) {
        targetZ = clampZ(targetZ - walkSpeed);
        updateCorridorProgress();
      }
      if (keysPressed.has('s') || keysPressed.has('arrowdown')) {
        targetZ = clampZ(targetZ + walkSpeed);
        updateCorridorProgress();
      }
    }

    // Update camera depending on mode
    const lerpRate = prefersReducedMotion ? 1 : 1 - Math.exp(-5.2 * dt);

    if (mode === 'corridor') {
      currentZ += (targetZ - currentZ) * (prefersReducedMotion ? 1 : 1 - Math.exp(-7 * dt));
      const swayY = prefersReducedMotion ? 0 : Math.sin(currentZ * 0.65) * 0.022;
      const swayX = prefersReducedMotion ? 0 : Math.cos(currentZ * 0.32) * 0.02;
      const lookParallaxX = (!isMobile() && hasEntered && !prefersReducedMotion) ? mouseNX * 0.55 : 0;
      const lookParallaxY = (!isMobile() && hasEntered && !prefersReducedMotion) ? -mouseNY * 0.25 : 0;

      desiredCamPos.set(swayX, 1.78 + swayY, currentZ);
      desiredLookAt.set(lookParallaxX, 1.85 + lookParallaxY, currentZ - 14);
      camPos.lerp(desiredCamPos, lerpRate);
      camLookAt.lerp(desiredLookAt, lerpRate);
    } else if (mode === 'approaching' || mode === 'inspecting') {
      camPos.lerp(desiredCamPos, lerpRate);
      camLookAt.lerp(desiredLookAt, lerpRate);
      if (mode === 'approaching' && camPos.distanceTo(desiredCamPos) < 0.38) {
        mode = 'inspecting';
        showExhibitionContent(activeArtworkIndex);
      }
    } else if (mode === 'returning') {
      desiredCamPos.set(0, 1.78, targetZ);
      desiredLookAt.set(0, 1.85, targetZ - 14);
      camPos.lerp(desiredCamPos, lerpRate);
      camLookAt.lerp(desiredLookAt, lerpRate);
      currentZ = camPos.z;
      if (camPos.distanceTo(desiredCamPos) < 0.28) {
        mode = 'corridor';
      }
    }

    // Smooth quaternion camera orientation
    camera.position.copy(camPos);
    tempLookMat.lookAt(camera.position, camLookAt, camera.up);
    targetQuat.setFromRotationMatrix(tempLookMat);
    camera.quaternion.slerp(targetQuat, prefersReducedMotion ? 1 : 1 - Math.exp(-7 * dt));

    // Raycast hover highlights when in corridor
    if (hasEntered && !isMobile() && mode === 'corridor' && !directory.classList.contains('open')) {
      raycaster.setFromCamera(pointerNDC, camera);
      const hits = raycaster.intersectObjects(interactiveMeshes, false);
      if (hits.length > 0 && hits[0].distance < 26) {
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
      canvas.style.cursor = 'default';
    }

    // Dynamic spotlight hover & inspection emphasis
    paintingObjects.forEach((obj, idx) => {
      const isHighlighted = idx === hoveredIndex || idx === activeArtworkIndex;
      const targetIntensity = isHighlighted ? obj.baseSpot * 1.45 : obj.baseSpot;
      const targetCone = isHighlighted ? 0.24 : 0.14;
      obj.spot.intensity += (targetIntensity - obj.spot.intensity) * 0.1;
      obj.coneMat.opacity += (targetCone - obj.coneMat.opacity) * 0.1;
    });

    // Drift subtle atmospheric dust motes
    if (!prefersReducedMotion) {
      const posAttr = dustGeo.getAttribute('position');
      for (let i = 0; i < dustCount; i++) {
        let y = posAttr.getY(i) + Math.sin(elapsed * 0.5 + i) * 0.0012;
        if (y > 6.4) y = 0.5;
        posAttr.setY(i, y);
      }
      posAttr.needsUpdate = true;
    }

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
