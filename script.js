/* ═══════════════════════════════════════════════════════
   VENGATESH PERUMAL — 3D LUXURY DIGITAL ART MUSEUM
   360° Free-Look • Luminous Gallery Lighting • Guided Tour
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
    { id: 0, num: '01', title: 'About Me',     side: 'left',  x: -5.42, y: 2.25, z: -2.0,   bay: 'Left · Bay I' },
    { id: 1, num: '02', title: 'Education',    side: 'right', x:  5.42, y: 2.25, z: -6.2,   bay: 'Right · Bay I' },
    { id: 2, num: '03', title: 'Skills',       side: 'left',  x: -5.42, y: 2.25, z: -15.5,  bay: 'Left · Bay II' },
    { id: 3, num: '04', title: 'Projects',     side: 'right', x:  5.42, y: 2.25, z: -19.8,  bay: 'Right · Bay II' },
    { id: 4, num: '05', title: 'Awards',       side: 'left',  x: -5.42, y: 2.25, z: -29.5,  bay: 'Left · Bay III' },
    { id: 5, num: '06', title: 'Certificates', side: 'right', x:  5.42, y: 2.25, z: -33.8,  bay: 'Right · Bay III' },
    { id: 6, num: '07', title: 'Achievements', side: 'left',  x: -5.42, y: 2.25, z: -43.5,  bay: 'Left · Bay IV' },
    { id: 7, num: '08', title: 'Experience',   side: 'right', x:  5.42, y: 2.25, z: -47.8,  bay: 'Right · Bay IV' },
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
  let isLuminous = true; // Bright gallery lighting by default
  let tourActive = false;

  let targetZ = Z_START;
  let currentZ = Z_START;
  let savedCorridorZ = Z_START;

  // 360° Camera Yaw & Pitch
  let targetYaw = 0;
  let currentYaw = 0;
  let targetPitch = 0.02;
  let currentPitch = 0.02;

  let activeArtworkIndex = -1;
  let hoveredIndex = -1;
  let pointerScreenX = 0;
  let pointerScreenY = 0;
  const pointerNDC = new THREE.Vector2();
  const keysPressed = new Set();

  // Camera smooth state
  const camPos = new THREE.Vector3(0, 1.78, Z_START);
  const desiredCamPos = new THREE.Vector3(0, 1.78, Z_START);
  const camEuler = new THREE.Euler(0, 0, 0, 'YXZ');

  function shortestAngleDelta(from, to) {
    let diff = (to - from) % (Math.PI * 2);
    if (diff > Math.PI) diff -= Math.PI * 2;
    if (diff < -Math.PI) diff += Math.PI * 2;
    return diff;
  }

  // ─── THREE.JS RENDERER & SCENE ───
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance',
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.38;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x161412);
  scene.fog = new THREE.FogExp2(0x161412, 0.0105);

  const getFov = () => (isMobile() ? 68 : 54);
  const camera = new THREE.PerspectiveCamera(getFov(), window.innerWidth / window.innerHeight, 0.1, 130);
  camera.position.copy(camPos);

  // ─── ILLUMINATION SYSTEM (LUMINOUS DEFAULT + EVENING GALA) ───
  const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x3a3228, 1.65);
  scene.add(hemiLight);

  const ambientLight = new THREE.AmbientLight(0xffe8c8, 0.55);
  scene.add(ambientLight);

  const entranceFill = new THREE.PointLight(0xffe8c4, 24.0, 28, 1.35);
  entranceFill.position.set(0, 5.4, 5.2);
  scene.add(entranceFill);

  const bayLights = [];
  const skylightMats = [];

  // ─── PROCEDURAL ARCHITECTURAL TEXTURES ───
  function createStoneTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#312e29';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6500; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 38 + Math.floor(Math.random() * 24);
      ctx.fillStyle = `rgba(${v + 2}, ${v}, ${v - 4}, 0.25)`;
      ctx.fillRect(x, y, 2, 2);
    }

    ctx.strokeStyle = 'rgba(18, 16, 14, 0.65)';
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
    ctx.fillStyle = '#292622';
    ctx.fillRect(0, 0, 512, 512);

    for (let i = 0; i < 6000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const v = 30 + Math.floor(Math.random() * 22);
      ctx.fillStyle = `rgba(${v + 2}, ${v}, ${v - 3}, 0.28)`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Subtle vertical architectural panel seams
    ctx.strokeStyle = 'rgba(15, 14, 12, 0.45)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= 512; x += 256) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 512); ctx.stroke();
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
    ctx.fillStyle = '#0c0b0a';
    ctx.fillRect(0, 0, 1024, 1024);

    for (let v = 0; v < 30; v++) {
      ctx.beginPath();
      let x = Math.random() * 1024;
      let y = Math.random() * 1024;
      ctx.moveTo(x, y);
      const isGold = v % 2 === 0;
      ctx.strokeStyle = isGold ? 'rgba(218, 180, 105, 0.28)' : 'rgba(210, 202, 190, 0.18)';
      ctx.lineWidth = Math.random() * 2.4 + 0.6;
      for (let s = 0; s < 5; s++) {
        const cx = x + (Math.random() - 0.5) * 240;
        const cy = y + (Math.random() - 0.5) * 240;
        x += (Math.random() - 0.5) * 280;
        y += (Math.random() - 0.5) * 280;
        ctx.quadraticCurveTo(cx, cy, x, y);
      }
      ctx.stroke();
    }

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.72)';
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
    grad.addColorStop(0.0, 'rgba(255, 232, 178, 0.5)');
    grad.addColorStop(0.5, 'rgba(232, 192, 118, 0.16)');
    grad.addColorStop(1.0, 'rgba(205, 162, 88, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 256);
    return new THREE.CanvasTexture(c);
  }

  function createDustSprite() {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const ctx = c.getContext('2d');
    const g = ctx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, 'rgba(255, 238, 192, 1)');
    g.addColorStop(0.4, 'rgba(238, 200, 128, 0.45)');
    g.addColorStop(1, 'rgba(238, 200, 128, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 32, 32);
    return new THREE.CanvasTexture(c);
  }

  function createPlaqueTexture(num, title) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e1913';
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = '#d4ae64';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 112);
    ctx.fillStyle = '#d4ae64';
    ctx.font = '600 22px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`NO. ${num}`, 256, 46);
    ctx.fillStyle = '#f5efe6';
    ctx.font = '600 36px "Cinzel", serif';
    ctx.fillText(title.toUpperCase(), 256, 94);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createEntranceSealTexture() {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#201c17';
    ctx.fillRect(0, 0, 512, 512);
    ctx.strokeStyle = '#cfa44e';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(256, 256, 200, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(256, 256, 176, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#e7c888';
    ctx.font = '700 116px "Cinzel", serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('VP', 256, 232);
    ctx.fillStyle = '#f2ece1';
    ctx.font = '500 24px "Space Grotesk", sans-serif';
    ctx.fillText('PRIVATE GALLERY', 256, 332);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  function createPaintingTexture(artIndex, portraitImg) {
    const c = document.createElement('canvas');
    c.width = artIndex === 8 ? 900 : 720;
    c.height = artIndex === 8 ? 660 : 880;
    const ctx = c.getContext('2d');
    const W = c.width;
    const H = c.height;

    const bg = ctx.createRadialGradient(W * 0.5, H * 0.42, 30, W * 0.5, H * 0.5, W * 0.78);
    const palettes = [
      ['#523b23', '#1a140e'],
      ['#563e24', '#18130e'],
      ['#463826', '#161410'],
      ['#4a3b26', '#141312'],
      ['#5e4220', '#1a130c'],
      ['#503b25', '#17130e'],
      ['#503a20', '#16130e'],
      ['#4a3622', '#15120e'],
      ['#684b24', '#18130e'],
    ];
    const [mid, edge] = palettes[artIndex] || palettes[0];
    bg.addColorStop(0, mid);
    bg.addColorStop(1, edge);
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    ctx.save();
    if (artIndex === 0 && portraitImg && portraitImg.complete && portraitImg.naturalWidth > 0) {
      const aspect = portraitImg.naturalWidth / portraitImg.naturalHeight;
      let dw = W * 0.86;
      let dh = dw / aspect;
      if (dh < H * 0.86) { dh = H * 0.86; dw = dh * aspect; }
      ctx.globalAlpha = 0.94;
      ctx.drawImage(portraitImg, (W - dw) / 2, (H - dh) * 0.32, dw, dh);
      ctx.globalAlpha = 1;
      const vig = ctx.createRadialGradient(W / 2, H * 0.44, W * 0.2, W / 2, H * 0.5, W * 0.68);
      vig.addColorStop(0, 'rgba(235, 190, 108, 0.08)');
      vig.addColorStop(0.68, 'rgba(26, 18, 12, 0.45)');
      vig.addColorStop(1, 'rgba(12, 10, 8, 0.92)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);
    } else if (artIndex === 1) {
      ctx.strokeStyle = 'rgba(242, 206, 138, 0.72)';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.42, 180, Math.PI, 0); ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(230, 188, 114, 0.36)' : 'rgba(230, 188, 114, 0.18)';
        ctx.fillRect(W / 2 + i * 58 - 10, H * 0.42, 20, 290);
      }
      ctx.fillStyle = 'rgba(255, 224, 158, 0.45)';
      ctx.beginPath(); ctx.arc(W / 2, H * 0.34, 48, 0, Math.PI * 2); ctx.fill();
    } else if (artIndex === 2) {
      ctx.strokeStyle = 'rgba(240, 204, 132, 0.68)';
      ctx.lineWidth = 3;
      [120, 195, 240].forEach(r => { ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2); ctx.stroke(); });
      ctx.strokeRect(W / 2 - 170, H / 2 - 170, 340, 340);
      ctx.save(); ctx.translate(W / 2, H / 2); ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-140, -140, 280, 280);
      ctx.restore();
    } else if (artIndex === 3) {
      for (let i = 0; i < 9; i++) {
        const bx = 90 + i * 62;
        const bh = 140 + ((i * 73) % 240);
        ctx.fillStyle = `rgba(232, 192, 120, ${0.2 + (i % 3) * 0.1})`;
        ctx.fillRect(bx, H * 0.62 - bh, 44, bh);
      }
      ctx.strokeStyle = 'rgba(250, 220, 156, 0.72)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(60, H * 0.62); ctx.lineTo(W - 60, H * 0.62); ctx.stroke();
    } else if (artIndex === 4) {
      ctx.strokeStyle = 'rgba(246, 210, 132, 0.78)';
      ctx.lineWidth = 4;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.45, 175, 0.35 * Math.PI, 0.65 * Math.PI, true); ctx.stroke();
      ctx.fillStyle = 'rgba(244, 202, 118, 0.56)';
      ctx.beginPath();
      ctx.moveTo(W / 2 - 80, H * 0.34); ctx.lineTo(W / 2 + 80, H * 0.34);
      ctx.lineTo(W / 2 + 26, H * 0.54); ctx.lineTo(W / 2 - 26, H * 0.54); ctx.closePath(); ctx.fill();
      ctx.fillRect(W / 2 - 12, H * 0.54, 24, 110);
      ctx.fillRect(W / 2 - 64, H * 0.66, 128, 18);
    } else if (artIndex === 5) {
      ctx.fillStyle = 'rgba(242, 228, 200, 0.24)';
      ctx.fillRect(W * 0.22, H * 0.22, W * 0.56, H * 0.56);
      ctx.strokeStyle = 'rgba(232, 194, 122, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(W * 0.25, H * 0.25, W * 0.5, H * 0.5);
      ctx.fillStyle = 'rgba(196, 82, 64, 0.82)';
      ctx.beginPath(); ctx.arc(W * 0.5, H * 0.63, 38, 0, Math.PI * 2); ctx.fill();
    } else if (artIndex === 6) {
      for (let i = 0; i < 4; i++) {
        const mw = 68;
        const mh = 130 + i * 85;
        ctx.fillStyle = `rgba(238, 196, 120, ${0.26 + i * 0.1})`;
        ctx.fillRect(150 + i * 115, H * 0.74 - mh, mw, mh);
      }
    } else if (artIndex === 7) {
      [[W * 0.42, H * 0.44, 125], [W * 0.62, H * 0.58, 86]].forEach(([gx, gy, gr]) => {
        ctx.strokeStyle = 'rgba(240, 204, 130, 0.68)';
        ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.arc(gx, gy, gr, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(gx, gy, gr * 0.6, 0, Math.PI * 2); ctx.stroke();
      });
    } else {
      const glow = ctx.createRadialGradient(W / 2, H * 0.42, 18, W / 2, H * 0.45, 270);
      glow.addColorStop(0, 'rgba(255, 238, 188, 0.94)');
      glow.addColorStop(0.45, 'rgba(226, 182, 102, 0.44)');
      glow.addColorStop(1, 'rgba(24, 18, 12, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(250, 222, 158, 0.72)';
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(W / 2, H * 0.48, 120, Math.PI, 0); ctx.lineTo(W / 2 + 120, H * 0.8);
      ctx.moveTo(W / 2 - 120, H * 0.48); ctx.lineTo(W / 2 - 120, H * 0.8); ctx.stroke();
    }

    ctx.fillStyle = 'rgba(255, 240, 210, 0.025)';
    for (let y = 0; y < H; y += 6) ctx.fillRect(0, y, W, 1);

    ctx.fillStyle = 'rgba(245, 239, 228, 0.82)';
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

  const wallMat = new THREE.MeshStandardMaterial({ map: sideWallTex, roughness: 0.78, metalness: 0.08 });
  const archWallMat = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.74, metalness: 0.1 });
  const archWoodMat = new THREE.MeshStandardMaterial({ color: 0x4b321e, roughness: 0.42, metalness: 0.24 });
  const ceilingMat = new THREE.MeshStandardMaterial({ color: 0x1c1916, roughness: 0.86 });

  // Reflective Black Marble Floor
  const floorGeo = new THREE.PlaneGeometry(12, 76);
  const reflectorRes = isMobile() ? 512 : 1024;
  const floorReflector = new Reflector(floorGeo, {
    clipBias: 0.003,
    textureWidth: reflectorRes,
    textureHeight: reflectorRes,
    color: 0x7a7266,
  });
  floorReflector.rotation.x = -Math.PI / 2;
  floorReflector.position.set(0, 0, -28);
  scene.add(floorReflector);

  const marbleOverlay = new THREE.Mesh(
    floorGeo,
    new THREE.MeshStandardMaterial({
      map: marbleOverlayTex,
      roughness: 0.12,
      metalness: 0.18,
      transparent: true,
      opacity: 0.58,
    })
  );
  marbleOverlay.rotation.x = -Math.PI / 2;
  marbleOverlay.position.set(0, 0.005, -28);
  scene.add(marbleOverlay);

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

  // Finished Grand Entrance Wall behind camera (for 360° look behind!)
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 7.6), archWallMat);
  backWall.rotation.y = Math.PI;
  backWall.position.set(0, 3.8, 10.0);
  scene.add(backWall);

  const entranceCrest = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.6),
    new THREE.MeshStandardMaterial({ map: createEntranceSealTexture(), roughness: 0.4, metalness: 0.35 })
  );
  entranceCrest.rotation.y = Math.PI;
  entranceCrest.position.set(0, 3.0, 9.94);
  scene.add(entranceCrest);

  // Baseboards
  const baseboardMat = new THREE.MeshStandardMaterial({ color: 0x221d18, roughness: 0.35, metalness: 0.35 });
  [-5.52, 5.52].forEach(bx => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, corridorLen), baseboardMat);
    base.position.set(bx, 0.12, corridorCenterZ);
    scene.add(base);
  });

  // Recessed Warm Ceiling Skylights & Bay Illumination
  function createSkylightCoffer(zPos) {
    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(4.2, 0.18, 4.2),
      archWoodMat
    );
    frame.position.set(0, 7.42, zPos);
    scene.add(frame);

    const glowMat = new THREE.MeshBasicMaterial({ color: 0xfbe5be });
    skylightMats.push(glowMat);
    const panel = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.8), glowMat);
    panel.rotation.x = Math.PI / 2;
    panel.position.set(0, 7.32, zPos);
    scene.add(panel);

    const bayLight = new THREE.PointLight(0xffe6bd, 26.0, 24, 1.35);
    bayLight.position.set(0, 6.4, zPos);
    scene.add(bayLight);
    bayLights.push(bayLight);
  }
  [-3.5, -17.0, -31.0, -45.0, -57.0].forEach(createSkylightCoffer);

  // Luxury Gallery Viewing Benches (Reflects crisply on marble floor & completes 360° room)
  function createGalleryBench(zPos) {
    const benchGroup = new THREE.Group();
    benchGroup.position.set(0, 0, zPos);

    const seat = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 0.12, 0.85),
      new THREE.MeshStandardMaterial({ color: 0x221912, roughness: 0.35, metalness: 0.2 })
    );
    seat.position.y = 0.48;
    benchGroup.add(seat);

    const brassLegMat = new THREE.MeshStandardMaterial({ color: 0xc9a35b, roughness: 0.28, metalness: 0.85 });
    [-1.05, 1.05].forEach(lx => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.44, 0.72), brassLegMat);
      leg.position.set(lx, 0.22, 0);
      benchGroup.add(leg);
    });
    scene.add(benchGroup);
  }
  createGalleryBench(-17.5);
  createGalleryBench(-45.5);

  // ─── 4 GRAND ARCHITECTURAL ARCHES ───
  function createArchway(zPos) {
    const group = new THREE.Group();
    group.position.set(0, 0, zPos);

    const W = 11.2, H = 7.5, R = 3.75, springY = 2.45;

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
    group.add(new THREE.Mesh(wallGeo, archWallMat));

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
    group.add(new THREE.Mesh(trimGeo, archWoodMat));

    const archLight = new THREE.PointLight(0xffe1ae, 16.0, 18, 1.4);
    archLight.position.set(0, 6.1, 0);
    group.add(archLight);
    bayLights.push(archLight);

    scene.add(group);
  }
  [-10, -24, -38, -52].forEach(createArchway);

  // ─── 9 FRAMED PAINTINGS + SPOTLIGHTS + VOLUMETRIC CONES ───
  const goldFrameMat = new THREE.MeshStandardMaterial({ color: 0xd6aa52, roughness: 0.25, metalness: 0.88 });
  const innerBezelMat = new THREE.MeshStandardMaterial({ color: 0x1a1510, roughness: 0.58, metalness: 0.2 });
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

    group.add(new THREE.Mesh(
      new THREE.BoxGeometry(canvasW + frameThick * 2, canvasH + frameThick * 2, 0.16),
      goldFrameMat
    ));
    group.add(new THREE.Mesh(
      new THREE.BoxGeometry(canvasW + 0.14, canvasH + 0.14, 0.19),
      innerBezelMat
    ));

    const artMat = new THREE.MeshStandardMaterial({
      map: createPaintingTexture(idx, portraitImg),
      roughness: 0.42,
      metalness: 0.05,
      emissive: new THREE.Color(0x3a2812),
      emissiveIntensity: 0.28,
    });
    const artMesh = new THREE.Mesh(new THREE.PlaneGeometry(canvasW, canvasH), artMat);
    artMesh.position.z = 0.105;
    artMesh.userData.artworkIndex = idx;
    group.add(artMesh);
    interactiveMeshes.push(artMesh);

    const plaqueMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(1.15, 0.28),
      new THREE.MeshBasicMaterial({ map: createPlaqueTexture(art.num, art.title) })
    );
    plaqueMesh.position.set(0, -canvasH / 2 - 0.44, 0.02);
    plaqueMesh.userData.artworkIndex = idx;
    group.add(plaqueMesh);
    interactiveMeshes.push(plaqueMesh);

    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, 0, 0.1);
    group.add(spotTarget);

    const baseSpot = isEnd ? 44 : 34;
    const spot = new THREE.SpotLight(0xffe6b6, baseSpot, 16, Math.PI / 5.2, 0.78, 1.25);
    spot.position.set(0, 3.3, 2.35);
    spot.target = spotTarget;
    group.add(spot);

    const fixture = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 0.24, 12),
      new THREE.MeshStandardMaterial({ color: 0x201d19, metalness: 0.6, roughness: 0.4 })
    );
    fixture.position.set(0, 3.35, 2.35);
    fixture.rotation.x = Math.PI / 5;
    group.add(fixture);

    const coneMat = coneMatBase.clone();
    const cone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 4.4, 24, 1, true), coneMat);
    cone.position.set(0, 1.4, 1.2);
    cone.rotation.x = -0.58;
    group.add(cone);

    scene.add(group);
    paintingObjects.push({ art, group, artMesh, artMat, spot, coneMat, baseSpot });
  });

  portraitImg.onload = () => {
    if (paintingObjects[0]) {
      const updated = createPaintingTexture(0, portraitImg);
      paintingObjects[0].artMat.map.dispose();
      paintingObjects[0].artMat.map = updated;
      paintingObjects[0].artMat.needsUpdate = true;
    }
  };

  // ─── FLOATING ATMOSPHERIC DUST MOTES ───
  const dustCount = isMobile() ? 120 : 220;
  const dustPos = new Float32Array(dustCount * 3);
  for (let i = 0; i < dustCount; i++) {
    dustPos[i * 3]     = (Math.random() - 0.5) * 9.5;
    dustPos[i * 3 + 1] = 0.4 + Math.random() * 5.8;
    dustPos[i * 3 + 2] = 6 - Math.random() * 67;
  }
  const dustGeo = new THREE.BufferGeometry();
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustPoints = new THREE.Points(dustGeo, new THREE.PointsMaterial({
    size: 0.085,
    map: createDustSprite(),
    transparent: true,
    opacity: 0.46,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  }));
  scene.add(dustPoints);

  // ─── AMBIANCE TOGGLE (LUMINOUS <-> EVENING) ───
  function applyAmbiance(luminous) {
    isLuminous = luminous;
    if (luminous) {
      scene.background.setHex(0x161412);
      scene.fog.color.setHex(0x161412);
      scene.fog.density = 0.0105;
      renderer.toneMappingExposure = 1.38;
      hemiLight.intensity = 1.65;
      ambientLight.intensity = 0.55;
      entranceFill.intensity = 24.0;
      bayLights.forEach(l => { l.intensity = l.position.y > 6.2 ? 26.0 : 16.0; });
      skylightMats.forEach(m => { m.color.setHex(0xfbe5be); });
      paintingObjects.forEach(p => { p.artMat.emissiveIntensity = 0.28; });
      ambianceBtn.textContent = '☀ Luminous';
    } else {
      scene.background.setHex(0x070706);
      scene.fog.color.setHex(0x070706);
      scene.fog.density = 0.018;
      renderer.toneMappingExposure = 1.05;
      hemiLight.intensity = 0.6;
      ambientLight.intensity = 0.18;
      entranceFill.intensity = 8.0;
      bayLights.forEach(l => { l.intensity = l.position.y > 6.2 ? 8.0 : 6.0; });
      skylightMats.forEach(m => { m.color.setHex(0x52412c); });
      paintingObjects.forEach(p => { p.artMat.emissiveIntensity = 0.14; });
      ambianceBtn.textContent = '☾ Evening';
    }
  }
  ambianceBtn.addEventListener('click', () => applyAmbiance(!isLuminous));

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

  // ─── LANDING ENTRANCE LOGIC ───
  window.addEventListener('load', () => {
    setTimeout(() => loader.classList.add('done'), 550);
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
    }, 900);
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
    const pct = ((Z_START - targetZ) / (Z_START - Z_END)) * 100;
    if (corridorFill) corridorFill.style.width = `${Math.max(0, Math.min(100, pct))}%`;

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
      desiredCamPos.set(-1.55, 2.15, art.z);
      targetYaw = currentYaw + shortestAngleDelta(currentYaw, Math.PI / 2);
      targetPitch = 0.02;
    } else if (art.side === 'right') {
      desiredCamPos.set(1.55, 2.15, art.z);
      targetYaw = currentYaw + shortestAngleDelta(currentYaw, -Math.PI / 2);
      targetPitch = 0.02;
    } else {
      desiredCamPos.set(1.05, 2.2, -56.0);
      targetYaw = currentYaw + shortestAngleDelta(currentYaw, 0.18);
      targetPitch = 0.02;
    }

    if (directory.classList.contains('open')) {
      directory.classList.remove('open');
      menuToggle.classList.remove('active');
      menuToggle.setAttribute('aria-expanded', 'false');
    }
    hoverPlaque.classList.remove('visible');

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
    targetYaw = currentYaw + shortestAngleDelta(currentYaw, 0);
    targetPitch = 0.02;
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

  // ─── 360° POINTER DRAG + WALK + RAYCAST CLICK ───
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
        // Mobile 2-axis: horizontal = 360° look, vertical swipe up = walk forward
        if (Math.abs(dx) >= Math.abs(dy)) {
          targetYaw += dx * 0.0055;
        } else {
          targetZ = clampZ(targetZ + dy * 0.055);
          updateCorridorProgress();
        }
      } else {
        // Desktop click-drag = silky 360° panoramic look
        targetYaw += dx * 0.0042;
        targetPitch = Math.max(-0.72, Math.min(0.82, targetPitch + dy * 0.0032));
      }
      if (totalDragDist > 6) stopTour();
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

    if (!hasEntered || totalDragDist > 10) return;
    // Check if pointerup happened on the canvas itself
    if (e.target !== canvas) return;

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
    targetZ = clampZ(targetZ - e.deltaY * 0.015);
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
    targetPitch = 0.02;
  });

  hudHome.addEventListener('click', () => {
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    targetZ = Z_START;
    targetYaw = currentYaw + shortestAngleDelta(currentYaw, 0);
    targetPitch = 0.02;
    updateCorridorProgress();
  });

  stepBackBtn.addEventListener('click', () => {
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    targetZ = clampZ(targetZ + 7);
    updateCorridorProgress();
  });

  stepForwardBtn.addEventListener('click', () => {
    stopTour();
    if (mode !== 'corridor') returnToGallery();
    targetZ = clampZ(targetZ - 7);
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

    if (hasEntered && mode === 'corridor') {
      // Guided Curator Tour auto-walk & panoramic sweep
      if (tourActive) {
        targetZ = clampZ(targetZ - 2.6 * dt);
        targetYaw = Math.sin(elapsed * 0.45) * 0.48;
        updateCorridorProgress();
        if (targetZ <= Z_END + 0.2) stopTour();
      }

      // Keyboard walking & 360° turning
      const walkSpeed = 11.5 * dt;
      const turnSpeed = 1.65 * dt;
      if (keysPressed.has('w') || keysPressed.has('arrowup')) {
        stopTour();
        targetZ = clampZ(targetZ - walkSpeed);
        updateCorridorProgress();
      }
      if (keysPressed.has('s') || keysPressed.has('arrowdown')) {
        stopTour();
        targetZ = clampZ(targetZ + walkSpeed);
        updateCorridorProgress();
      }
      if (keysPressed.has('a') || keysPressed.has('arrowleft')) {
        stopTour();
        targetYaw += turnSpeed;
      }
      if (keysPressed.has('d') || keysPressed.has('arrowright')) {
        stopTour();
        targetYaw -= turnSpeed;
      }
    }

    const lerpRate = prefersReducedMotion ? 1 : 1 - Math.exp(-6.0 * dt);

    if (mode === 'corridor') {
      currentZ += (targetZ - currentZ) * lerpRate;
      const swayY = prefersReducedMotion ? 0 : Math.sin(currentZ * 0.65) * 0.02;
      desiredCamPos.set(0, 1.78 + swayY, currentZ);
      camPos.lerp(desiredCamPos, lerpRate);
    } else if (mode === 'approaching' || mode === 'inspecting') {
      camPos.lerp(desiredCamPos, lerpRate);
      if (mode === 'approaching' && camPos.distanceTo(desiredCamPos) < 0.36) {
        mode = 'inspecting';
        showExhibitionContent(activeArtworkIndex);
      }
    } else if (mode === 'returning') {
      desiredCamPos.set(0, 1.78, targetZ);
      camPos.lerp(desiredCamPos, lerpRate);
      currentZ = camPos.z;
      if (camPos.distanceTo(desiredCamPos) < 0.28 && Math.abs(shortestAngleDelta(currentYaw, targetYaw)) < 0.08) {
        mode = 'corridor';
      }
    }

    // Smooth 360° rotation via Yaw + Pitch Euler (YXZ)
    currentYaw += (targetYaw - currentYaw) * lerpRate;
    currentPitch += (targetPitch - currentPitch) * lerpRate;

    camera.position.copy(camPos);
    camEuler.set(currentPitch, currentYaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(camEuler);

    // Update live 360° compass readout
    if (compassAngleEl) {
      let deg = Math.round((((-currentYaw * 180) / Math.PI) % 360 + 360) % 360);
      if (deg === 360) deg = 0;
      compassAngleEl.textContent = `360° · ${deg}°`;
    }

    // Hover raycast
    if (hasEntered && !isMobile() && mode === 'corridor' && !isDragging && !directory.classList.contains('open')) {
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
      canvas.style.cursor = isDragging ? 'grabbing' : 'default';
    }

    // Dynamic spotlight hover emphasis
    paintingObjects.forEach((obj, idx) => {
      const isHighlighted = idx === hoveredIndex || idx === activeArtworkIndex;
      const targetIntensity = isHighlighted ? obj.baseSpot * 1.45 : obj.baseSpot;
      const targetCone = isHighlighted ? 0.25 : 0.14;
      obj.spot.intensity += (targetIntensity - obj.spot.intensity) * 0.1;
      obj.coneMat.opacity += (targetCone - obj.coneMat.opacity) * 0.1;
    });

    // Drift subtle dust motes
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
