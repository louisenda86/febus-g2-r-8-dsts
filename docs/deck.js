(function () {
  'use strict';

  /* -------------------------------------------------------------------
     1. SLIDE DECK CONTROLLER (Keyboard, Click, Touch Swipe, Fullscreen)
  ------------------------------------------------------------------- */
  const slides = Array.from(document.querySelectorAll('.slide'));
  const totalSlides = slides.length;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let currentSlide = 0;

  const slideCounterEl = document.getElementById('slideCounter');
  const slideTitleDisplayEl = document.getElementById('slideTitleDisplay');
  const progressBarEl = document.getElementById('progressBar');
  const navDotsEl = document.getElementById('navDots');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');

  // Build jump dots with hover titles
  slides.forEach((slide, idx) => {
    const wrap = document.createElement('button');
    wrap.type = 'button';
    wrap.className = 'nav-dot-wrap' + (idx === 0 ? ' active' : '');
    wrap.setAttribute('aria-label', slide.dataset.title || `Slide ${idx + 1}`);
    if (idx === 0) wrap.setAttribute('aria-current', 'step');
    wrap.innerHTML = `
      <span class="nav-dot"></span>
      <span class="nav-tooltip">${slide.dataset.title || `Slide ${idx + 1}`}</span>
    `;
    wrap.addEventListener('click', () => goToSlide(idx));
    navDotsEl.appendChild(wrap);
  });

  const dotWraps = Array.from(navDotsEl.querySelectorAll('.nav-dot-wrap'));

  function goToSlide(index) {
    if (index < 0) index = 0;
    if (index >= totalSlides) index = totalSlides - 1;
    if (index === currentSlide) return;

    const focusWasInSlide = slides[currentSlide].contains(document.activeElement);
    slides[currentSlide].classList.remove('active');
    slides[currentSlide].inert = true;
    dotWraps[currentSlide].classList.remove('active');
    dotWraps[currentSlide].removeAttribute('aria-current');

    currentSlide = index;
    slides[currentSlide].classList.add('active');
    slides[currentSlide].inert = false;
    slides[currentSlide].scrollTop = 0;
    dotWraps[currentSlide].classList.add('active');
    dotWraps[currentSlide].setAttribute('aria-current', 'step');
    prevBtn.disabled = currentSlide === 0;
    nextBtn.disabled = currentSlide === totalSlides - 1;

    if (focusWasInSlide) {
      const heading = slides[currentSlide].querySelector('h1, h2');
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
    }

    const numStr = String(currentSlide + 1).padStart(2, '0');
    slideCounterEl.textContent = `${numStr} / ${String(totalSlides).padStart(2, '0')}`;
    slideTitleDisplayEl.textContent = (slides[currentSlide].dataset.title || '').replace(/^\d+\s*\/\s*/, '');
    progressBarEl.style.width = `${((currentSlide + 1) / totalSlides) * 100}%`;

    // Resize canvases cleanly when entering canvas slides
    resizeAllCanvases();
  }

  prevBtn.disabled = true;
  prevBtn.addEventListener('click', () => goToSlide(currentSlide - 1));
  nextBtn.addEventListener('click', () => goToSlide(currentSlide + 1));

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === ' ' && e.target instanceof Element && e.target.closest('button, a, input, select, textarea, [contenteditable]')) return;
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') {
      e.preventDefault();
      goToSlide(currentSlide + 1);
    } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
      e.preventDefault();
      goToSlide(currentSlide - 1);
    } else if (e.key === 'Home') {
      e.preventDefault();
      goToSlide(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      goToSlide(totalSlides - 1);
    }
  });

  // Touch swipe navigation
  let touchStartX = 0;
  let touchStartY = 0;
  document.getElementById('deckStage').addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });

  document.getElementById('deckStage').addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].screenX - touchStartX;
    const dy = e.changedTouches[0].screenY - touchStartY;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0) goToSlide(currentSlide + 1);
      else goToSlide(currentSlide - 1);
    }
  }, { passive: true });

  // Fullscreen support varies by browser and embedding context.
  fullscreenBtn.disabled = !document.fullscreenEnabled;
  fullscreenBtn.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (error) {
      console.warn('Fullscreen could not be toggled.', error);
    }
  });
  document.addEventListener('fullscreenchange', () => {
    fullscreenBtn.setAttribute('aria-pressed', String(Boolean(document.fullscreenElement)));
  });

  /* -------------------------------------------------------------------
     2. SLIDE 01 — COVER OPTICAL FIBER PULSE CANVAS
  ------------------------------------------------------------------- */
  const coverCanvas = document.getElementById('coverFiberCanvas');
  const coverCtx = coverCanvas.getContext('2d');
  let coverPhase = 0;

  function drawCoverFiber() {
    const w = coverCanvas.width;
    const h = coverCanvas.height;
    if (!w || !h) return;

    coverCtx.clearRect(0, 0, w, h);

    // Subtle fiber core line
    coverCtx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    coverCtx.lineWidth = 1.5;
    coverCtx.beginPath();
    coverCtx.moveTo(0, h / 2);
    coverCtx.lineTo(w, h / 2);
    coverCtx.stroke();

    // Depth ticks every 250 m
    coverCtx.fillStyle = 'rgba(255,255,255,0.22)';
    for (let i = 1; i < 12; i++) {
      const x = (w / 12) * i;
      coverCtx.fillRect(x, h / 2 - 4, 1, 8);
    }

    // Traveling Vermilion Laser Pulse
    const px = (coverPhase % 1.15) * w;
    const grad = coverCtx.createLinearGradient(px - 110, 0, px + 14, 0);
    grad.addColorStop(0, 'rgba(255, 59, 0, 0)');
    grad.addColorStop(0.75, 'rgba(255, 59, 0, 0.85)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 1)');

    coverCtx.strokeStyle = grad;
    coverCtx.lineWidth = 3;
    coverCtx.beginPath();
    coverCtx.moveTo(Math.max(0, px - 110), h / 2);
    coverCtx.lineTo(Math.min(w, px), h / 2);
    coverCtx.stroke();

    // Returning faint Cobalt Brillouin echo
    const rx = w - ((coverPhase * 0.72) % 1.2) * w;
    const rGrad = coverCtx.createLinearGradient(rx, 0, rx + 70, 0);
    rGrad.addColorStop(0, 'rgba(0, 87, 255, 0.9)');
    rGrad.addColorStop(1, 'rgba(0, 87, 255, 0)');
    coverCtx.strokeStyle = rGrad;
    coverCtx.lineWidth = 2;
    coverCtx.beginPath();
    coverCtx.moveTo(rx, h / 2);
    coverCtx.lineTo(Math.min(w, rx + 70), h / 2);
    coverCtx.stroke();

    if (!reducedMotion.matches) coverPhase += 0.0055;
  }

  /* -------------------------------------------------------------------
     3. SLIDE 03 — "FOR DUMMIES" KINETIC LASER & BRILLOUIN ECHO CANVAS
  ------------------------------------------------------------------- */
  const dummiesCanvas = document.getElementById('dummiesCanvas');
  const dCtx = dummiesCanvas.getContext('2d');
  const firePulseBtn = document.getElementById('firePulseBtn');
  const autoPulseBtn = document.getElementById('autoPulseBtn');
  const s3TempReadout = document.getElementById('s3TempReadout');
  const s3StrainReadout = document.getElementById('s3StrainReadout');

  let autoPulse = !reducedMotion.matches;
  let pulses = [];
  let echoes = [];
  let lastAutoFire = 0;

  function fireLaserPulse() {
    pulses.push({ x: 0.08, speed: 0.0085 });
  }

  firePulseBtn.addEventListener('click', () => {
    fireLaserPulse();
  });

  function renderAutoPulse() {
    autoPulseBtn.setAttribute('aria-pressed', String(autoPulse));
    autoPulseBtn.textContent = autoPulse ? 'AUTO-PULSE: ON' : 'AUTO-PULSE: OFF';
    autoPulseBtn.classList.toggle('bg-ink', autoPulse);
    autoPulseBtn.classList.toggle('text-alabaster', autoPulse);
    autoPulseBtn.classList.toggle('bg-white', !autoPulse);
    autoPulseBtn.classList.toggle('text-ink', !autoPulse);
  }

  renderAutoPulse();
  autoPulseBtn.addEventListener('click', () => {
    autoPulse = !autoPulse;
    renderAutoPulse();
  });

  function drawDummiesStage(ts) {
    const w = dummiesCanvas.width;
    const h = dummiesCanvas.height;
    if (!w || !h) return;

    if (autoPulse && ts - lastAutoFire > 2200) {
      fireLaserPulse();
      lastAutoFire = ts;
    }

    dCtx.clearRect(0, 0, w, h);

    const startX = Math.max(72, w * 0.08);
    const endX = w * 0.94;
    const fiberY = h * 0.52;

    // Draw Surface Interrogator Box
    dCtx.fillStyle = '#181A20';
    dCtx.strokeStyle = 'rgba(255,255,255,0.22)';
    dCtx.lineWidth = 1.5;
    dCtx.beginPath();
    dCtx.roundRect(10, fiberY - 34, startX - 18, 68, 6);
    dCtx.fill();
    dCtx.stroke();

    dCtx.fillStyle = '#FFFFFF';
    dCtx.font = '600 11px "JetBrains Mono", monospace';
    dCtx.textAlign = 'center';
    dCtx.fillText('G2-R-8', 10 + (startX - 18) / 2, fiberY - 4);
    dCtx.fillStyle = '#FF3B00';
    dCtx.font = '500 9px "JetBrains Mono", monospace';
    dCtx.fillText('SURFACE', 10 + (startX - 18) / 2, fiberY + 12);

    // Draw Passive Glass Fiber Line
    dCtx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    dCtx.lineWidth = 3;
    dCtx.beginPath();
    dCtx.moveTo(startX, fiberY);
    dCtx.lineTo(endX, fiberY);
    dCtx.stroke();

    // Single-ended end cap
    dCtx.fillStyle = '#FF3B00';
    dCtx.fillRect(endX - 2, fiberY - 12, 4, 24);
    dCtx.fillStyle = 'rgba(255,255,255,0.5)';
    dCtx.font = '500 10px "JetBrains Mono", monospace';
    dCtx.textAlign = 'right';
    dCtx.fillText('3,000 m TD (SINGLE-ENDED)', endX, fiberY + 43);

    // Virtual sensor nodes every ~250 m along the fiber
    const nodeCount = 12;
    for (let i = 1; i <= nodeCount; i++) {
      const nx = startX + ((endX - startX) * i) / (nodeCount + 0.5);
      dCtx.fillStyle = 'rgba(255,255,255,0.28)';
      dCtx.beginPath();
      dCtx.arc(nx, fiberY, 3, 0, Math.PI * 2);
      dCtx.fill();

      if (i % (w < 360 ? 6 : 3) === 0) {
        dCtx.fillStyle = 'rgba(255,255,255,0.4)';
        dCtx.font = '400 9px "JetBrains Mono", monospace';
        dCtx.textAlign = 'center';
        dCtx.fillText(`${i * 250} m`, nx, fiberY + 22);
      }
    }

    // Update & draw forward Vermilion laser pulses
    for (let i = pulses.length - 1; i >= 0; i--) {
      const p = pulses[i];
      p.x += p.speed;
      const px = startX + (endX - startX) * ((p.x - 0.08) / 0.86);

      // Spawn Brillouin backscatter echo wavelets
      if (Math.random() < 0.28 && px < endX - 10) {
        echoes.push({ x: px, speed: 3.4, alpha: 0.9, isTemp: Math.random() > 0.45 });
      }

      // Draw pulse glow
      const grad = dCtx.createLinearGradient(px - 60, 0, px + 8, 0);
      grad.addColorStop(0, 'rgba(255,59,0,0)');
      grad.addColorStop(0.8, 'rgba(255,59,0,0.95)');
      grad.addColorStop(1, '#FFFFFF');
      dCtx.strokeStyle = grad;
      dCtx.lineWidth = 4;
      dCtx.beginPath();
      dCtx.moveTo(Math.max(startX, px - 60), fiberY);
      dCtx.lineTo(Math.min(endX, px), fiberY);
      dCtx.stroke();

      // Live telemetry update as pulse travels
      const depthRatio = Math.min(1, Math.max(0, (px - startX) / (endX - startX)));
      const simTemp = (18 + depthRatio * 58 - (depthRatio > 0.88 ? 22 : 0)).toFixed(1);
      const simStrain = Math.round(10 + Math.sin(depthRatio * 8) * 18);
      s3TempReadout.textContent = `${simTemp} °C`;
      s3StrainReadout.textContent = `${simStrain >= 0 ? '+' : ''}${simStrain} µε`;

      if (px >= endX) {
        pulses.splice(i, 1);
      }
    }

    // Update & draw returning Brillouin echoes
    for (let i = echoes.length - 1; i >= 0; i--) {
      const ec = echoes[i];
      ec.x -= ec.speed;
      ec.alpha -= 0.008;

      dCtx.strokeStyle = ec.isTemp
        ? `rgba(0, 87, 255, ${Math.max(0, ec.alpha)})`
        : `rgba(255, 59, 0, ${Math.max(0, ec.alpha * 0.75)})`;
      dCtx.lineWidth = 1.8;
      dCtx.beginPath();
      dCtx.arc(ec.x, fiberY, 10, Math.PI * 0.65, Math.PI * 1.35);
      dCtx.stroke();

      if (ec.x <= startX || ec.alpha <= 0) {
        echoes.splice(i, 1);
      }
    }
  }

  /* -------------------------------------------------------------------
     4. SLIDE 04 — INSIDE THE UNIT (MODULE BRIEF & 8-CH SWITCH)
  ------------------------------------------------------------------- */
  const moduleBriefs = {
    laser: {
      title: '01 / LASER PULSE SOURCE',
      desc: 'Generates ultra-stable, narrow-linewidth optical pulses tuned for standard single-mode fiber (SMF). High spectral purity is essential to resolve Brillouin frequency shifts down to 0.1 °C and 2 µm/m.'
    },
    modulator: {
      title: '02 / OPTICAL MODULATOR & AMPLIFIER',
      desc: 'Shapes pulse width (controlling spatial resolution down to 1 m) and amplifies optical power to interrogate fibers exceeding 50 km in G2 mode or 100 km in G1 mode.'
    },
    switch: {
      title: '03 / 8-CHANNEL OPTICAL SWITCH',
      desc: 'Automatically cycles interrogation across up to 8 independent single-ended SMF ports (CH 1–CH 8), allowing one FEBUS G2-R-8 rack unit to monitor multiple CCS wells from a single control room.'
    },
    receiver: {
      title: '04 / BRILLOUIN BACKSCATTER RECEIVER',
      desc: 'Captures faint spontaneous Brillouin light echoes returning from every 0.1 m sampling interval along the fiber via an internal optical circulator.'
    },
    separator: {
      title: '05 / T/S FREQUENCY-AMPLITUDE SEPARATOR',
      desc: 'The G2-R core breakthrough: analyzes both Brillouin frequency shift and power amplitude simultaneously to decouple Temperature (°C) from Mechanical Strain (µε) without ambiguity.'
    },
    processor: {
      title: '06 / ONBOARD PROCESSOR & SCADA/DCS OUTPUT',
      desc: 'Computes real-time depth profiles, triggers automated leak or casing-strain alarms, and streams structured telemetry to FOWell software and Client A SCADA/DCS historians.'
    }
  };

  const unitModules = document.querySelectorAll('.unit-module');
  const modBriefTitle = document.getElementById('modBriefTitle');
  const modBriefDesc = document.getElementById('modBriefDesc');

  unitModules.forEach((mod) => {
    mod.setAttribute('aria-pressed', String(mod.classList.contains('selected')));
    mod.addEventListener('click', () => {
      unitModules.forEach((module) => {
        module.classList.toggle('selected', module === mod);
        module.setAttribute('aria-pressed', String(module === mod));
      });
      const key = mod.dataset.mod;
      modBriefTitle.textContent = moduleBriefs[key].title;
      modBriefDesc.textContent = moduleBriefs[key].desc;
    });
  });

  // Build 8-Channel Switch Buttons
  const channelGrid = document.getElementById('channelGrid');
  const activeChannelBadge = document.getElementById('activeChannelBadge');
  const channelLabels = [
    'WELL B1 PRIMARY',
    'WELL B1 REDUNDANT',
    'WELL B2 INJECTOR',
    'WELL B3 OBSERVATION',
    'WELL B4 OBSERVATION',
    'WELL B5 INJECTOR',
    'SPARE PORT',
    'SPARE PORT'
  ];

  for (let ch = 1; ch <= 8; ch++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(ch === 1));
    btn.className = `arch-btn py-2 px-1 rounded border font-mono text-[10px] cursor-pointer ${
      ch === 1
        ? 'border-vermilion bg-vermilion text-white font-semibold'
        : 'border-white/15 bg-white/[0.03] text-white/70 hover:border-white/50'
    }`;
    btn.textContent = `CH ${ch}`;
    btn.addEventListener('click', () => {
      Array.from(channelGrid.children).forEach((b) => {
        b.className = 'arch-btn py-2 px-1 rounded border border-white/15 bg-white/[0.03] text-white/70 hover:border-white/50 font-mono text-[10px] cursor-pointer';
        b.setAttribute('aria-pressed', String(b === btn));
      });
      btn.className = 'arch-btn py-2 px-1 rounded border border-vermilion bg-vermilion text-white font-semibold font-mono text-[10px] cursor-pointer';
      activeChannelBadge.textContent = `ACTIVE OPTICAL PATH: CH ${ch} — ${channelLabels[ch - 1]}`;
    });
    channelGrid.appendChild(btn);
  }

  /* -------------------------------------------------------------------
     5. SLIDE 05 — END-TO-END ARCHITECTURE INTERACTION
  ------------------------------------------------------------------- */
  const archNodes = document.querySelectorAll('.arch-node');
  const archDetailLabel = document.getElementById('archDetailLabel');
  const archDetailText = document.getElementById('archDetailText');
  const deployCasingBtn = document.getElementById('deployCasingBtn');
  const deployTubingBtn = document.getElementById('deployTubingBtn');
  const fimtCardText = document.getElementById('fimtCardText');
  const deployBadge = document.getElementById('deployBadge');

  const archDetails = [
    {
      label: 'SELECTED NODE — 01 / CONTROL ROOM',
      text: 'Located in a safe-area control room. One FEBUS G2-R-8 unit connects to Well B1 on CH 1 while reserving CH 2–8 for additional CCS injectors, observation wells, or redundant fibers.'
    },
    {
      label: 'SELECTED NODE — 02 / ARMORED SURFACE LEAD-IN',
      text: 'Ruggedized single-mode fiber cable linking the control room to the wellpad. Standard SMF attenuation enables >50 km monitoring range in simultaneous G2 mode.'
    },
    {
      label: 'SELECTED NODE — 03 / WELLHEAD OPTICAL PENETRATOR',
      text: 'High-pressure optical feedthrough rated for CO2 service. Passes light across the wellhead barrier with zero electrical conductors—100% intrinsically safe.'
    },
    {
      label: 'SELECTED NODE — 04 / DOWNHOLE FIMT SINGLE-MODE FIBER',
      text: 'Hermetically sealed Fiber-in-Metal-Tube (FIMT) protects the glass fiber from hydrogen darkening and corrosive CO2 fluids for multi-decade CCS MMV.'
    },
    {
      label: 'SELECTED NODE — 05 / SINGLE-ENDED TERMINATION (3,000 m TD)',
      text: 'No downhole turnaround sub or return loop required. A compact low-reflection termination at total depth simplifies completion and eliminates loop-splice failure points.'
    }
  ];

  archNodes.forEach((node) => {
    node.setAttribute('aria-pressed', String(node.classList.contains('active-node')));
    const activate = () => {
      archNodes.forEach((candidate) => {
        candidate.classList.toggle('active-node', candidate === node);
        candidate.setAttribute('aria-pressed', String(candidate === node));
      });
      const idx = Number(node.dataset.arch);
      archDetailLabel.textContent = archDetails[idx].label;
      archDetailText.textContent = archDetails[idx].text;
    };
    node.addEventListener('click', activate);
    node.addEventListener('mouseenter', activate);
  });

  deployCasingBtn.setAttribute('aria-pressed', 'true');
  deployTubingBtn.setAttribute('aria-pressed', 'false');

  deployCasingBtn.addEventListener('click', () => {
    deployCasingBtn.setAttribute('aria-pressed', 'true');
    deployTubingBtn.setAttribute('aria-pressed', 'false');
    deployCasingBtn.className = 'arch-btn px-3 py-1.5 rounded-md bg-ink text-alabaster mono-label text-[10px] cursor-pointer';
    deployTubingBtn.className = 'arch-btn px-3 py-1.5 rounded-md text-ink/70 hover:text-ink mono-label text-[10px] cursor-pointer';
    fimtCardText.textContent = 'Fiber-in-Metal-Tube (SMF) cemented behind casing—ideal for caprock leak & geomechanical strain coupling.';
    deployBadge.textContent = 'MODE: BEHIND-CASING CEMENTED';
  });

  deployTubingBtn.addEventListener('click', () => {
    deployCasingBtn.setAttribute('aria-pressed', 'false');
    deployTubingBtn.setAttribute('aria-pressed', 'true');
    deployTubingBtn.className = 'arch-btn px-3 py-1.5 rounded-md bg-ink text-alabaster mono-label text-[10px] cursor-pointer';
    deployCasingBtn.className = 'arch-btn px-3 py-1.5 rounded-md text-ink/70 hover:text-ink mono-label text-[10px] cursor-pointer';
    fimtCardText.textContent = 'Fiber-in-Metal-Tube (SMF) clamped externally to injection tubing—ideal for rapid thermal injection profiling & retrievability.';
    deployBadge.textContent = 'MODE: TUBING-CLAMPED';
  });

  /* -------------------------------------------------------------------
     6. SLIDE 06 — INTERACTIVE WELL B1 SIMULATION (SMOOTH MORPHING)
  ------------------------------------------------------------------- */
  const wellCanvas = document.getElementById('wellSchematicCanvas');
  const wCtx = wellCanvas.getContext('2d');
  const profCanvas = document.getElementById('wellProfilesCanvas');
  const pCtx = profCanvas.getContext('2d');

  const scenarioBtns = document.querySelectorAll('.scenario-btn');
  const simStatusBadge = document.getElementById('simStatusBadge');
  const simAlertTitle = document.getElementById('simAlertTitle');
  const simAlertText = document.getElementById('simAlertText');

  let activeScenario = 'normal';
  // Smoothly interpolated anomaly weights
  let leakWeight = 0;
  let shearWeight = 0;
  let simTime = 0;

  const scenarioMeta = {
    normal: {
      badge: 'STATUS: NOMINAL',
      badgeClass: 'mono-label text-[10px] px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400',
      title: 'DIAGNOSTIC: NORMAL CO2 ENTRY',
      titleClass: 'mono-label text-[10px] text-cobalt font-semibold',
      text: 'Expected Joule-Thomson cooling across 2,750–3,000 m confirms uniform CO2 placement. Caprock seal (2,500–2,750 m) and overburden remain stable.'
    },
    leak: {
      badge: 'ALERT: CAPROCK THERMAL ANOMALY',
      badgeClass: 'mono-label text-[10px] px-2 py-0.5 rounded bg-cobalt/30 text-blue-300',
      title: 'EARLY LEAK DETECTION @ 2,600 m',
      titleClass: 'mono-label text-[10px] text-blue-400 font-semibold',
      text: 'Localized -14.2 °C cold spot detected behind casing inside the Caprock primary seal (2,600 m), flagging early CO2 micro-annulus migration.'
    },
    shear: {
      badge: 'ALERT: CASING STRAIN SPIKE',
      badgeClass: 'mono-label text-[10px] px-2 py-0.5 rounded bg-vermilion/30 text-vermilion',
      title: 'PURE MECHANICAL SHEAR @ 2,200 m',
      titleClass: 'mono-label text-[10px] text-vermilion font-semibold',
      text: 'Sharp +420 µε localized strain spike at 2,200 m with ZERO temperature drop—proving FEBUS G2-R-8 separates mechanical casing shear from thermal effects.'
    }
  };

  scenarioBtns.forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.scenario === activeScenario));
    btn.addEventListener('click', () => {
      activeScenario = btn.dataset.scenario;
      scenarioBtns.forEach((b) => {
        b.className = 'scenario-btn arch-btn px-3.5 py-1.5 rounded-full border border-hairline bg-white text-ink hover:border-ink mono-label text-[10px] cursor-pointer';
        b.setAttribute('aria-pressed', String(b === btn));
      });
      btn.className = 'scenario-btn arch-btn px-3.5 py-1.5 rounded-full border border-ink bg-ink text-alabaster mono-label text-[10px] cursor-pointer';

      const m = scenarioMeta[activeScenario];
      simStatusBadge.textContent = m.badge;
      simStatusBadge.className = m.badgeClass;
      simAlertTitle.textContent = m.title;
      simAlertTitle.className = m.titleClass;
      simAlertText.textContent = m.text;
    });
  });

  function drawWellSimulation() {
    // Smooth lerp weights
    const targetLeak = activeScenario === 'leak' ? 1 : 0;
    const targetShear = activeScenario === 'shear' ? 1 : 0;
    const blend = reducedMotion.matches ? 1 : 0.08;
    leakWeight += (targetLeak - leakWeight) * blend;
    shearWeight += (targetShear - shearWeight) * blend;
    if (!reducedMotion.matches) simTime += 0.04;

    // --- A. LEFT: WELL B1 SCHEMATIC ---
    const ww = wellCanvas.width;
    const wh = wellCanvas.height;
    if (ww && wh) {
      wCtx.clearRect(0, 0, ww, wh);
      const padT = 14;
      const padB = 14;
      const plotH = wh - padT - padB;
      const yOf = (depth) => padT + (depth / 3000) * plotH;

      // Geological Zone Bands
      // Overburden 0-2500
      wCtx.fillStyle = 'rgba(255,255,255,0.03)';
      wCtx.fillRect(0, yOf(0), ww, yOf(2500) - yOf(0));
      // Caprock 2500-2750
      wCtx.fillStyle = 'rgba(255,255,255,0.09)';
      wCtx.fillRect(0, yOf(2500), ww, yOf(2750) - yOf(2500));
      // Reservoir 2750-3000
      wCtx.fillStyle = 'rgba(0,87,255,0.14)';
      wCtx.fillRect(0, yOf(2750), ww, yOf(3000) - yOf(2750));

      // Zone Labels
      wCtx.font = '500 9px "JetBrains Mono", monospace';
      wCtx.fillStyle = 'rgba(255,255,255,0.5)';
      wCtx.textAlign = 'left';
      wCtx.fillText('OVERBURDEN (0–2,500 m)', 6, yOf(350));
      wCtx.fillStyle = 'rgba(255,255,255,0.75)';
      wCtx.fillText('CAPROCK SEAL (2,500–2,750 m)', 6, yOf(2640));
      wCtx.fillStyle = '#60A5FA';
      wCtx.fillText('CO2 RESERVOIR (2,750–3,000 m)', 6, yOf(2900));

      // Wellbore Casing
      const cx = ww * 0.78;
      wCtx.strokeStyle = 'rgba(255,255,255,0.45)';
      wCtx.lineWidth = 10;
      wCtx.beginPath();
      wCtx.moveTo(cx, yOf(0));
      wCtx.lineTo(cx, yOf(3000));
      wCtx.stroke();

      // Inner CO2 Flow Animation
      wCtx.strokeStyle = '#0057FF';
      wCtx.lineWidth = 4;
      wCtx.setLineDash([6, 8]);
      wCtx.lineDashOffset = -simTime * 16;
      wCtx.beginPath();
      wCtx.moveTo(cx, yOf(0));
      wCtx.lineTo(cx, yOf(2960));
      wCtx.stroke();
      wCtx.setLineDash([]);

      // Single-Mode Fiber beside casing
      wCtx.strokeStyle = '#FF3B00';
      wCtx.lineWidth = 2;
      wCtx.beginPath();
      wCtx.moveTo(cx + 10, yOf(0));
      wCtx.lineTo(cx + 10, yOf(3000));
      wCtx.stroke();

      // Leak Pulse Ring at 2,600 m
      if (leakWeight > 0.02) {
        const ly = yOf(2600);
        const r = 8 + (Math.sin(simTime * 2) * 0.5 + 0.5) * 10;
        wCtx.strokeStyle = `rgba(0, 140, 255, ${leakWeight})`;
        wCtx.lineWidth = 2;
        wCtx.beginPath();
        wCtx.arc(cx + 10, ly, r, 0, Math.PI * 2);
        wCtx.stroke();
      }

      // Shear Pulse Ring at 2,200 m
      if (shearWeight > 0.02) {
        const sy = yOf(2200);
        const r = 8 + (Math.sin(simTime * 2.5) * 0.5 + 0.5) * 10;
        wCtx.strokeStyle = `rgba(255, 59, 0, ${shearWeight})`;
        wCtx.lineWidth = 2;
        wCtx.beginPath();
        wCtx.arc(cx + 10, sy, r, 0, Math.PI * 2);
        wCtx.stroke();
      }
    }

    // --- B. RIGHT: SYNCHRONIZED DEPTH PROFILES (TEMP & STRAIN) ---
    const pw = profCanvas.width;
    const ph = profCanvas.height;
    if (pw && ph) {
      pCtx.clearRect(0, 0, pw, ph);
      const padT = 18;
      const padB = 22;
      const plotH = ph - padT - padB;
      const yOf = (depth) => padT + (depth / 3000) * plotH;

      // Split into 2 side-by-side panels: Temp (left half) and Strain (right half)
      const gap = 24;
      const colW = (pw - 50 - gap) / 2;
      const tLeft = 44;
      const sLeft = tLeft + colW + gap;

      // Depth gridlines
      pCtx.font = '400 9px "JetBrains Mono", monospace';
      pCtx.textAlign = 'right';
      [0, 500, 1000, 1500, 2000, 2500, 2750, 3000].forEach((d) => {
        const y = yOf(d);
        pCtx.strokeStyle = d === 2500 || d === 2750 ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.07)';
        pCtx.lineWidth = 1;
        pCtx.beginPath();
        pCtx.moveTo(tLeft, y);
        pCtx.lineTo(tLeft + colW, y);
        pCtx.moveTo(sLeft, y);
        pCtx.lineTo(sLeft + colW, y);
        pCtx.stroke();

        pCtx.fillStyle = 'rgba(255,255,255,0.45)';
        pCtx.fillText(`${d}`, tLeft - 6, y + 3);
      });

      // Panel Headers
      pCtx.textAlign = 'left';
      pCtx.fillStyle = '#60A5FA';
      pCtx.fillText('TEMP (°C): 0° → 100°', tLeft, 11, colW);
      pCtx.fillStyle = '#FF3B00';
      pCtx.fillText('STRAIN (µε): -200 → +500', sLeft, 11, colW);

      // Temperature Baseline (Geothermal gradient)
      pCtx.strokeStyle = 'rgba(255,255,255,0.25)';
      pCtx.setLineDash([4, 4]);
      pCtx.lineWidth = 1.2;
      pCtx.beginPath();
      for (let d = 0; d <= 3000; d += 50) {
        const baseT = 15 + (d / 3000) * 75;
        const x = tLeft + (baseT / 100) * colW;
        if (d === 0) pCtx.moveTo(x, yOf(d));
        else pCtx.lineTo(x, yOf(d));
      }
      pCtx.stroke();

      // Strain Baseline (0 µε)
      const zeroStrainX = sLeft + (200 / 700) * colW;
      pCtx.beginPath();
      pCtx.moveTo(zeroStrainX, yOf(0));
      pCtx.lineTo(zeroStrainX, yOf(3000));
      pCtx.stroke();
      pCtx.setLineDash([]);

      // Active Temperature Curve (Cobalt)
      pCtx.strokeStyle = '#0057FF';
      pCtx.lineWidth = 2.5;
      pCtx.beginPath();
      for (let d = 0; d <= 3000; d += 20) {
        let temp = 15 + (d / 3000) * 52; // Cooled wellbore
        // Normal Joule-Thomson cooling in Reservoir (2750-3000 m)
        if (d > 2720) {
          const rFactor = Math.exp(-Math.pow((d - 2875) / 95, 2));
          temp -= 28 * rFactor;
        }
        // Caprock Leak Anomaly at 2600 m
        if (leakWeight > 0.005) {
          const lFactor = Math.exp(-Math.pow((d - 2600) / 48, 2));
          temp -= 14.2 * lFactor * leakWeight;
        }
        const x = tLeft + (Math.max(2, Math.min(98, temp)) / 100) * colW;
        if (d === 0) pCtx.moveTo(x, yOf(d));
        else pCtx.lineTo(x, yOf(d));
      }
      pCtx.stroke();

      // Active Strain Curve (Vermilion)
      pCtx.strokeStyle = '#FF3B00';
      pCtx.lineWidth = 2.5;
      pCtx.beginPath();
      for (let d = 0; d <= 3000; d += 20) {
        // Mild thermal contraction in reservoir
        let strain = -15 * (d / 3000);
        if (d > 2720) {
          strain -= 65 * Math.exp(-Math.pow((d - 2875) / 100, 2));
        }
        // Casing Shear Spike at 2200 m (NO temperature change)
        if (shearWeight > 0.005) {
          strain += 420 * Math.exp(-Math.pow((d - 2200) / 45, 2)) * shearWeight;
        }
        const x = sLeft + ((strain + 200) / 700) * colW;
        if (d === 0) pCtx.moveTo(x, yOf(d));
        else pCtx.lineTo(x, yOf(d));
      }
      pCtx.stroke();
    }
  }

  /* -------------------------------------------------------------------
     7. RESPONSIVE CANVAS SIZING & 60FPS ANIMATION LOOP
  ------------------------------------------------------------------- */
  function resizeCanvas(canvas) {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.floor(rect.width);
    const height = Math.floor(rect.height);
    if (width > 0 && height > 0 && (canvas.width !== width || canvas.height !== height)) {
      canvas.width = width;
      canvas.height = height;
    }
  }

  function resizeAllCanvases() {
    resizeCanvas(coverCanvas);
    resizeCanvas(dummiesCanvas);
    resizeCanvas(wellCanvas);
    resizeCanvas(profCanvas);
  }

  const canvasResizeObserver = new ResizeObserver(resizeAllCanvases);
  [coverCanvas, dummiesCanvas, wellCanvas, profCanvas].forEach((canvas) => {
    canvasResizeObserver.observe(canvas.parentElement);
  });

  function animate(ts) {
    if (currentSlide === 0) drawCoverFiber();
    if (currentSlide === 2) drawDummiesStage(ts);
    if (currentSlide === 5) drawWellSimulation();
    requestAnimationFrame(animate);
  }

  resizeAllCanvases();
  requestAnimationFrame(animate);
})();
