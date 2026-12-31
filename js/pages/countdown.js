/* ==========================================================
   นับถอยหลังปีใหม่ + ตึกเมืองยามค่ำคืน + ระบบพลุ Canvas (หน้าเปิดตัว)
   ========================================================== */
window.Huachuea = window.Huachuea || {};

(function (app) {
  const pad = n => String(Math.max(0, n)).padStart(2, '0');

  app.initCountdown = function () {
    const view = document.getElementById('view-countdown');
    const badge = document.getElementById('countdownBadge');
    const heading = document.getElementById('countdownHeading');
    const grid = document.getElementById('countdownGrid');
    const meta = document.getElementById('countdownMeta');
    const greetingCard = document.getElementById('greetingCard');
    const progress = document.getElementById('countdownProgress');
    const percentLabel = document.getElementById('countdownPercent');
    const targetLabel = document.getElementById('countdownTarget');
    const elDays = document.getElementById('cdDays');
    const elHours = document.getElementById('cdHours');
    const elMinutes = document.getElementById('cdMinutes');
    const elSeconds = document.getElementById('cdSeconds');
    const canvas = document.getElementById('fireworksCanvas');
<<<<<<< Updated upstream
=======
    const settingsBtn = document.getElementById('countdownSettingsBtn');
    const settingsDialog = document.getElementById('countdownSettingsDialog');
    const closeSettingsBtn = document.getElementById('closeCountdownSettings');
>>>>>>> Stashed changes
    const soundBtn = document.getElementById('fireworksSound');
    const soundText = document.getElementById('fireworksSoundText');
    const fireworkTextInput = document.getElementById('fireworkTextInput');
    const launchTextBtn = document.getElementById('launchTextFirework');
    const testBtn = document.getElementById('testCountdown10');
    const resetTestBtn = document.getElementById('resetCountdownTest');
    const testStatus = document.getElementById('testCountdownStatus');
    const shareBtn = document.getElementById('shareCountdown');
    const finalNum = document.getElementById('countdownFinal');

    if (!grid || !elDays || !elHours || !elMinutes || !elSeconds) return;

    /* ---------------- Synthesized Firework Audio (Web Audio API) ---------------- */
    let soundEnabled = false;
    let audioCtx = null;

    function ensureAudioCtx() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
      return audioCtx;
    }

    let lastBoomTime = 0;

    function playBoom(power = 1, kind = 'chrysanthemum') {
      if (!soundEnabled) return;
      const ac = ensureAudioCtx();
      if (!ac) return;
      const now = ac.currentTime;
      if (now - lastBoomTime < 0.045) return;
      lastBoomTime = now;

      const p = Math.min(1.45, Math.max(0.65, power));
      const dur = 0.48 + p * 0.28;
      const bufferSize = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.0);
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(520 + (1.4 - p) * 260, now);
      filter.frequency.exponentialRampToValueAtTime(75, now + dur);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(Math.min(0.32, 0.17 * p), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      noise.start(now);
      noise.stop(now + dur);

      // Sub-bass thump for big shells
      if (p >= 1.05) {
        const osc = ac.createOscillator();
        const oscGain = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(108, now);
        osc.frequency.exponentialRampToValueAtTime(34, now + 0.34);
        oscGain.gain.setValueAtTime(Math.min(0.22, 0.12 * p), now);
        oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
        osc.connect(oscGain);
        oscGain.connect(ac.destination);
        osc.start(now);
        osc.stop(now + 0.38);
      }

      // Soft sparkle crackle for willow / finale bursts
      if (kind === 'finale' || kind === 'willow') {
        const ticks = kind === 'finale' ? 4 : 2;
        for (let t = 0; t < ticks; t++) {
          const offset = 0.18 + Math.random() * 0.42;
          const cDur = 0.06;
          const cBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * cDur), ac.sampleRate);
          const cData = cBuf.getChannelData(0);
          for (let i = 0; i < cData.length; i++) {
            cData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / cData.length, 3);
          }
          const cSrc = ac.createBufferSource();
          cSrc.buffer = cBuf;
          const cFilt = ac.createBiquadFilter();
          cFilt.type = 'highpass';
          cFilt.frequency.setValueAtTime(1800, now + offset);
          const cGain = ac.createGain();
          cGain.gain.setValueAtTime(0.055, now + offset);
          cGain.gain.exponentialRampToValueAtTime(0.001, now + offset + cDur);
          cSrc.connect(cFilt);
          cFilt.connect(cGain);
          cGain.connect(ac.destination);
          cSrc.start(now + offset);
          cSrc.stop(now + offset + cDur);
        }
      }
    }

    function playCountdownTick(sec) {
      if (!soundEnabled) return;
      const ac = ensureAudioCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const isUrgent = sec <= 3;

      // Ascending pitch on final 3..2..1 for maximum anticipation
      const freqMap = { 3: 784, 2: 880, 1: 1046.5 };
      const freq = freqMap[sec] || 587.33;
      const dur = isUrgent ? 0.28 : 0.17;
      const peak = isUrgent ? 0.24 : 0.16;

      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = isUrgent ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      if (isUrgent) {
        osc.frequency.exponentialRampToValueAtTime(freq * 1.015, now + 0.04);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);

      // Subtle high harmonic click so ticks cut through on phone speakers
      const clickOsc = ac.createOscillator();
      const clickGain = ac.createGain();
      clickOsc.type = 'sine';
      clickOsc.frequency.setValueAtTime(freq * 2, now);
      clickGain.gain.setValueAtTime(0.001, now);
      clickGain.gain.linearRampToValueAtTime(peak * 0.28, now + 0.006);
      clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      clickOsc.connect(clickGain);
      clickGain.connect(ac.destination);
      clickOsc.start(now);
      clickOsc.stop(now + 0.08);
    }

    function playMidnightChime() {
      if (!soundEnabled) return;
      const ac = ensureAudioCtx();
      if (!ac) return;
      const now = ac.currentTime;
      // Bright celebratory C major shimmer chord
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const start = now + i * 0.045;
        const osc = ac.createOscillator();
        const gain = ac.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 1.05);
        osc.connect(gain);
        gain.connect(ac.destination);
        osc.start(start);
        osc.stop(start + 1.08);
      });
    }

    /* ---------------- Fireworks Canvas Engine ---------------- */
    const ctx = canvas ? canvas.getContext('2d') : null;
    const COLORS = ['#ffbd0b', '#faf8f0', '#ffe066', '#ff7b54', '#ff5d8f', '#7bdff2', '#c8b6ff'];
    const GOLD_COLORS = ['#ffbd0b', '#ffe066', '#faf8f0', '#ffd166'];
    const SHELL_TYPES = ['chrysanthemum', 'double', 'willow', 'chrysanthemum', 'double'];
    const DEFAULT_TEXTS = ['2570', 'HNY 2027', 'สวัสดีปีใหม่'];
    const MAX_PARTICLES = 950;
    const stars = [];
    const rockets = [];
    const particles = [];
    const textParticles = [];
    const flashes = [];
    let rafId = null;
    let cw = 0;
    let ch = 0;
    let showRunning = false;
    let showTimers = [];
    let patternCursor = 0;
    let textCursor = 0;
    let textSideCursor = 0;
    let customFireworkText = '';

    function getNextFireworkText() {
      if (customFireworkText) return customFireworkText;
      const t = DEFAULT_TEXTS[textCursor % DEFAULT_TEXTS.length];
      textCursor++;
      return t;
    }

    function getSideTextPlacement(side) {
      if (!cw || !ch) resizeCanvas();
      const chosen = side || (textSideCursor++ % 2 === 0 ? 'left' : 'right');
      const isWide = cw >= 860;
      if (isWide) {
        // Compute empty sky lane on each side of the centered greeting card/heading
        const centerReserve = Math.min(520, cw * 0.44);
        const sideLane = (cw - centerReserve) / 2;
        const maxW = Math.max(150, sideLane - 32);
        const x = chosen === 'left' ? sideLane / 2 : cw - sideLane / 2;
        const y = ch * 0.34;
        return { x, y, maxW, maxPoints: 300, side: chosen };
      }
      // On narrower screens, keep text tucked toward upper left/right above the heading
      const x = chosen === 'left' ? cw * 0.32 : cw * 0.68;
      const y = ch * 0.14;
      const maxW = Math.max(160, cw * 0.56);
      return { x, y, maxW, maxPoints: 260, side: chosen };
    }

    function queueShow(fn, delay) {
      const id = setTimeout(() => {
        showTimers = showTimers.filter(t => t !== id);
        if (showRunning) fn();
      }, delay);
      showTimers.push(id);
      return id;
    }

    function pick(arr) {
      return arr[Math.floor(Math.random() * arr.length)];
    }

    function resizeCanvas() {
      if (!canvas || !ctx) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = view ? view.clientWidth : window.innerWidth;
      ch = view ? view.clientHeight : window.innerHeight;
      if (!cw || !ch) return;
      canvas.width = Math.floor(cw * dpr);
      canvas.height = Math.floor(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      stars.length = 0;
      const count = Math.min(100, Math.floor((cw * ch) / 13000));
      for (let i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * cw,
          y: Math.random() * (ch * 0.68),
          r: Math.random() * 1.4 + 0.4,
          phase: Math.random() * Math.PI * 2,
          speed: 0.015 + Math.random() * 0.025
        });
      }
    }

    function spawnRocket(targetX, targetY, opts = {}) {
      if (!cw || !ch) resizeCanvas();
      if (!cw || !ch) return;
      const tx = typeof targetX === 'number' ? targetX : cw * (0.12 + Math.random() * 0.76);
      const startX = typeof opts.startX === 'number'
        ? opts.startX
        : Math.max(cw * 0.06, Math.min(cw * 0.94, tx + (Math.random() - 0.5) * cw * 0.08));
      const y = ch * 0.88;
      const ty = typeof targetY === 'number' ? targetY : ch * (0.11 + Math.random() * 0.30);
      const kind = opts.kind || pick(SHELL_TYPES);
      const color = opts.color || (kind === 'willow' ? pick(GOLD_COLORS) : pick(COLORS));
      const scale = typeof opts.scale === 'number' ? opts.scale : (kind === 'finale' ? 1.38 : (0.95 + Math.random() * 0.35));
      const frames = typeof opts.frames === 'number' ? opts.frames : (24 + Math.floor(Math.random() * 14));
      rockets.push({
        x: startX,
        y,
        vx: (tx - startX) / frames,
        vy: (ty - y) / frames,
        color,
        kind,
        scale,
        framesLeft: frames,
        trail: []
      });
    }

    function spawnTextRocket(text, targetX, targetY, opts = {}) {
      const label = (text || '').trim();
      if (!label) return;
      if (!cw || !ch) resizeCanvas();
      if (!cw || !ch) return;
      const tx = typeof targetX === 'number' ? targetX : cw * 0.18;
      const ty = typeof targetY === 'number' ? targetY : ch * 0.34;
      const startX = typeof opts.startX === 'number' ? opts.startX : tx;
      const y = ch * 0.88;
      const frames = typeof opts.frames === 'number' ? opts.frames : 26;
      rockets.push({
        x: startX,
        y,
        vx: (tx - startX) / frames,
        vy: (ty - y) / frames,
        color: opts.color || '#ffbd0b',
        kind: 'finale',
        scale: 1.24,
        text: label,
        textMaxW: opts.maxW,
        textMaxPoints: opts.maxPoints,
        isText: true,
        framesLeft: frames,
        trail: []
      });
    }

    function sampleTextPoints(text, opts = {}) {
      const off = document.createElement('canvas');
      const octx = off.getContext('2d');
      if (!octx) return [];

      const maxW = typeof opts.maxW === 'number' ? opts.maxW : Math.max(200, cw * 0.34);
      const maxH = Math.max(84, ch * 0.22);
      let fontSize = Math.min(116, Math.floor(maxW * 0.38), Math.floor(maxH * 0.72));
      fontSize = Math.max(30, fontSize);

      const fontSpec = size => `700 ${size}px "Anuphan", "K2D", system-ui, sans-serif`;
      octx.font = fontSpec(fontSize);
      let measured = octx.measureText(text).width;
      if (measured > maxW && measured > 0) {
        fontSize = Math.max(26, Math.floor(fontSize * (maxW / measured)));
        octx.font = fontSpec(fontSize);
        measured = octx.measureText(text).width;
      }

      const padX = 20;
      const padY = Math.ceil(fontSize * 0.54);
      const width = Math.ceil(measured + padX * 2);
      const height = Math.ceil(fontSize + padY * 2);
      off.width = Math.max(1, width);
      off.height = Math.max(1, height);

      octx.font = fontSpec(fontSize);
      octx.fillStyle = '#ffffff';
      octx.textAlign = 'center';
      octx.textBaseline = 'middle';
      octx.fillText(text, width / 2, height / 2);

      const img = octx.getImageData(0, 0, width, height).data;
      const maxPoints = typeof opts.maxPoints === 'number' ? opts.maxPoints : 320;
      let step = Math.max(3, Math.floor(fontSize / 20));
      let pts = [];

      while (step <= 12) {
        pts = [];
        for (let y = 0; y < height; y += step) {
          for (let x = 0; x < width; x += step) {
            if (img[(y * width + x) * 4 + 3] > 120) {
              pts.push({ dx: x - width / 2, dy: y - height / 2 });
            }
          }
        }
        if (pts.length <= maxPoints) break;
        step++;
      }

      return pts;
    }

    function explodeText(text, x, y, color = '#ffbd0b', opts = {}) {
      const pts = sampleTextPoints(text, opts);
      if (!pts.length) {
        explode(x, y, color, 'finale', 1.2);
        return;
      }
      playBoom(1.25, 'finale');

      // Warm expanding halo behind the glowing letters
      const haloR = typeof opts.maxW === 'number'
        ? Math.min(240, Math.max(110, opts.maxW * 0.72))
        : Math.min(cw * 0.30, 220);
      flashes.push({
        x,
        y,
        r: haloR,
        life: 0.34,
        decay: 0.016,
        color
      });

      const dotSize = cw < 640 ? 1.8 : 2.2;
      // Keep room for dual left+right side text bursts simultaneously
      if (textParticles.length > 760) {
        textParticles.splice(0, textParticles.length - 360);
      }

      for (let i = 0; i < pts.length; i++) {
        const pt = pts[i];
        const jx = (Math.random() - 0.5) * 1.4;
        const jy = (Math.random() - 0.5) * 1.4;
        const ox = x + (Math.random() - 0.5) * 18;
        const oy = y + (Math.random() - 0.5) * 18;
        textParticles.push({
          x: ox,
          y: oy,
          px: ox,
          py: oy,
          tx: x + pt.dx + jx,
          ty: y + pt.dy + jy,
          vx: (Math.random() - 0.5) * 0.45,
          vy: 0.15 + Math.random() * 0.55,
          age: 0,
          expandFrames: 20 + Math.floor(Math.random() * 8),
          holdFrames: 112 + Math.floor(Math.random() * 24),
          life: 1,
          decay: 0.014 + Math.random() * 0.012,
          twinkle: Math.random() * Math.PI * 2,
          color: i % 4 === 0 ? '#faf8f0' : (i % 5 === 0 ? '#ffe066' : color),
          size: dotSize * (0.85 + Math.random() * 0.35)
        });
      }
    }

    function pushParticle(p) {
      if (particles.length >= MAX_PARTICLES) {
        particles.shift();
      }
      particles.push(p);
    }

    function explode(x, y, color, kind = 'chrysanthemum', scale = 1) {
      playBoom(scale, kind);
      const secondary = color === '#ffbd0b' ? '#faf8f0' : pick(COLORS);
      const ringColor = kind === 'willow' ? '#ffe066' : color;

      // Soft expanding sky glow at burst center
      flashes.push({
        x,
        y,
        r: 90 * scale,
        life: 0.36,
        decay: 0.032,
        color: kind === 'willow' ? '#ffbd0b' : color
      });

      if (kind === 'willow') {
        const count = Math.round(78 * scale);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.18;
          const speed = (1.1 + Math.random() * 3.8) * scale;
          pushParticle({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed - 0.6,
            life: 1,
            decay: 0.0068 + Math.random() * 0.006,
            drag: 0.974,
            gravity: 0.072,
            color: i % 4 === 0 ? '#faf8f0' : (i % 2 === 0 ? '#ffbd0b' : '#ffe066'),
            size: (1.7 + Math.random() * 1.4) * Math.min(1.2, scale)
          });
        }
      } else if (kind === 'double') {
        const outerCount = Math.round(62 * scale);
        const innerCount = Math.round(30 * scale);
        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.09;
          const speed = (4.2 + Math.random() * 1.8) * scale;
          pushParticle({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.011 + Math.random() * 0.01,
            drag: 0.978,
            gravity: 0.052,
            color: ringColor,
            size: (2.0 + Math.random() * 1.5) * Math.min(1.25, scale)
          });
        }
        for (let i = 0; i < innerCount; i++) {
          const angle = (Math.PI * 2 * i) / innerCount + (Math.random() - 0.5) * 0.14;
          const speed = (1.8 + Math.random() * 1.3) * scale;
          pushParticle({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.014 + Math.random() * 0.01,
            drag: 0.976,
            gravity: 0.045,
            color: secondary,
            size: (1.8 + Math.random() * 1.2) * Math.min(1.2, scale)
          });
        }
      } else if (kind === 'finale') {
        const outerCount = Math.round(88 * scale);
        const midCount = Math.round(44 * scale);
        for (let i = 0; i < outerCount; i++) {
          const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.1;
          const speed = (3.8 + Math.random() * 3.0) * scale;
          pushParticle({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.0085 + Math.random() * 0.009,
            drag: 0.978,
            gravity: 0.056,
            color: i % 3 === 0 ? '#faf8f0' : (i % 3 === 1 ? color : '#ffe066'),
            size: (2.2 + Math.random() * 1.8) * Math.min(1.25, scale)
          });
        }
        for (let i = 0; i < midCount; i++) {
          const angle = (Math.PI * 2 * i) / midCount + (Math.random() - 0.5) * 0.2;
          const speed = (1.4 + Math.random() * 2.2) * scale;
          pushParticle({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.012 + Math.random() * 0.01,
            drag: 0.975,
            gravity: 0.05,
            color: secondary,
            size: (1.8 + Math.random() * 1.4) * Math.min(1.2, scale)
          });
        }
      } else {
        const count = Math.round((64 + Math.random() * 28) * scale);
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = (1.9 + Math.random() * 4.9) * scale;
          pushParticle({
            x, y, px: x, py: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 1,
            decay: 0.010 + Math.random() * 0.013,
            drag: 0.980,
            gravity: 0.054,
            color: i % 3 === 0 ? secondary : color,
            size: (1.8 + Math.random() * 1.8) * Math.min(1.25, scale)
          });
        }
      }

      // Bright center flash sparks
      const coreCount = Math.round(16 * scale);
      for (let i = 0; i < coreCount; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2.4 * scale;
        pushParticle({
          x, y, px: x, py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.028 + Math.random() * 0.02,
          drag: 0.96,
          gravity: 0.02,
          color: '#faf8f0',
          size: 2.0 + Math.random() * 1.4
        });
      }
    }

    function renderFrame() {
      if (!ctx || !cw || !ch) return;
      ctx.clearRect(0, 0, cw, ch);

      // Subtle twinkling stars
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        s.phase += s.speed;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(250,248,240,${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ambient burst glow in the night sky
      for (let i = flashes.length - 1; i >= 0; i--) {
        const f = flashes[i];
        f.life -= f.decay;
        if (f.life <= 0) {
          flashes.splice(i, 1);
          continue;
        }
        const grad = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r);
        grad.addColorStop(0, f.color);
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = f.life;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Rockets rising from behind the skyline
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 14) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft--;

        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          const a = (t + 1) / r.trail.length;
          ctx.fillStyle = `rgba(255,205,72,${(a * 0.72).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.2 + a * 1.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#faf8f0';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.8, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0) {
          if (r.isText) {
            explodeText(r.text, r.x, r.y, r.color, { maxW: r.textMaxW, maxPoints: r.textMaxPoints });
          } else {
            explode(r.x, r.y, r.color, r.kind, r.scale);
          }
          rockets.splice(i, 1);
        }
      }

      // Explosion particles with glowing streak trails
      ctx.lineCap = 'round';
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.px = p.x;
        p.py = p.y;
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        const alpha = Math.max(0, p.life);
        ctx.globalAlpha = alpha * 0.52;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = Math.max(1, p.size * alpha * 0.9);
        ctx.beginPath();
        ctx.moveTo(p.px, p.py);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * alpha * 0.65 + 0.55, 0, Math.PI * 2);
        ctx.fill();
      }

      // Text-shaped firework sparks (expand -> crisp hold & shimmer -> gentle fall)
      for (let i = textParticles.length - 1; i >= 0; i--) {
        const p = textParticles[i];
        p.px = p.x;
        p.py = p.y;
        p.age++;

        if (p.age <= p.expandFrames) {
          p.x += (p.tx - p.x) * 0.2;
          p.y += (p.ty - p.y) * 0.2;
        } else if (p.age <= p.expandFrames + p.holdFrames) {
          p.x += (p.tx - p.x) * 0.14;
          p.y += (p.ty - p.y) * 0.14 + 0.04;
          p.ty += 0.05;
        } else {
          p.x += p.vx;
          p.y += p.vy;
          p.vy += 0.032;
          p.vx *= 0.99;
          p.life -= p.decay;
        }

        if (p.life <= 0) {
          textParticles.splice(i, 1);
          continue;
        }

        const shimmer = 0.72 + 0.28 * Math.sin(p.twinkle + p.age * 0.24);
        const alpha = Math.max(0, p.life * shimmer);
        if (p.age <= p.expandFrames + 4) {
          ctx.globalAlpha = alpha * 0.45;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1, p.size * 0.7);
          ctx.beginPath();
          ctx.moveTo(p.px, p.py);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
        }
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (0.72 + 0.28 * p.life), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (view && !view.hidden) {
        rafId = requestAnimationFrame(renderFrame);
      } else {
        rafId = null;
      }
    }

    function ensureLoop() {
      if (!ctx || rafId) return;
      resizeCanvas();
      rafId = requestAnimationFrame(renderFrame);
    }

    function launchVolley(count) {
      ensureLoop();
      const total = count || 5;
      for (let i = 0; i < total; i++) {
        setTimeout(() => {
          spawnRocket(undefined, undefined, { scale: 1.05 + Math.random() * 0.25 });
        }, i * 190);
      }
    }

    function playOpeningSalvo() {
      ensureLoop();
      if (!cw || !ch) resizeCanvas();
      // Celebratory midnight chord + instant hero burst so there's zero dead air
      playMidnightChime();
      explode(cw * 0.5, ch * 0.24, '#ffbd0b', 'finale', 1.42);
      // Twin golden framing bursts racing up beside it
      spawnRocket(cw * 0.22, ch * 0.28, { color: '#ffe066', kind: 'double', scale: 1.18, frames: 20 });
      spawnRocket(cw * 0.78, ch * 0.28, { color: '#ffe066', kind: 'double', scale: 1.18, frames: 20 });

      queueShow(() => {
        spawnRocket(cw * 0.34, ch * 0.20, { color: '#ff7b54', kind: 'chrysanthemum', scale: 1.2, frames: 22 });
        spawnRocket(cw * 0.66, ch * 0.20, { color: '#7bdff2', kind: 'chrysanthemum', scale: 1.2, frames: 22 });
      }, 280);

      // Sweeping 5-shot fan across the skyline
      const fanStops = [0.14, 0.32, 0.50, 0.68, 0.86];
      fanStops.forEach((xr, idx) => {
        queueShow(() => {
          const arcY = 0.34 - Math.sin((idx / (fanStops.length - 1)) * Math.PI) * 0.14;
          spawnRocket(cw * xr, ch * arcY, {
            startX: cw * (0.5 + (xr - 0.5) * 0.5),
            kind: idx === 2 ? 'finale' : 'chrysanthemum',
            scale: idx === 2 ? 1.32 : 1.05,
            frames: 22
          });
        }, 760 + idx * 140);
      });

      // Side-flanking text fireworks (both left & right on wide screens, single upper-corner on narrow)
      queueShow(() => {
        const label = customFireworkText || '2570';
        const leftSpot = getSideTextPlacement('left');
        spawnTextRocket(label, leftSpot.x, leftSpot.y, {
          color: '#ffbd0b',
          maxW: leftSpot.maxW,
          maxPoints: leftSpot.maxPoints,
          frames: 24
        });
        if (cw >= 860) {
          const rightSpot = getSideTextPlacement('right');
          queueShow(() => {
            spawnTextRocket(label, rightSpot.x, rightSpot.y, {
              color: '#ffe066',
              maxW: rightSpot.maxW,
              maxPoints: rightSpot.maxPoints,
              frames: 24
            });
          }, 180);
        }
      }, 1780);
    }

    function scheduleNextPattern() {
      if (!showRunning) return;
      if (view && view.hidden) {
        queueShow(scheduleNextPattern, 800);
        return;
      }

      const mode = patternCursor % 5;
      patternCursor++;
      let duration = 2600;

      if (mode === 0) {
        // Mirror pairs converging inward + big center hero shell
        const pairs = [
          [0.14, 0.86, 0.32],
          [0.28, 0.72, 0.25],
          [0.40, 0.60, 0.20]
        ];
        pairs.forEach(([lx, rx, y], i) => {
          queueShow(() => {
            const c = pick(COLORS);
            spawnRocket(cw * lx, ch * y, { color: c, kind: i === 1 ? 'double' : 'chrysanthemum', scale: 1.08 + i * 0.08, frames: 24 });
            spawnRocket(cw * rx, ch * y, { color: c, kind: i === 1 ? 'double' : 'chrysanthemum', scale: 1.08 + i * 0.08, frames: 24 });
          }, i * 320);
        });
        queueShow(() => {
          spawnRocket(cw * 0.5, ch * 0.16, { color: '#ffbd0b', kind: 'finale', scale: 1.38, frames: 26 });
        }, 1060);
        duration = 2850;
      } else if (mode === 1) {
        // Rapid sweeping fan left-to-right (or reversed)
        const reverse = Math.random() > 0.5;
        const stops = [0.14, 0.28, 0.42, 0.58, 0.72, 0.86];
        if (reverse) stops.reverse();
        stops.forEach((xr, i) => {
          queueShow(() => {
            const arcY = 0.36 - Math.sin((i / (stops.length - 1)) * Math.PI) * 0.17;
            spawnRocket(cw * xr, ch * arcY, {
              startX: cw * (0.5 + (xr - 0.5) * 0.55),
              color: i % 2 === 0 ? '#ffbd0b' : pick(COLORS),
              kind: i === 2 || i === 3 ? 'double' : 'chrysanthemum',
              scale: 1.04 + (i === 2 || i === 3 ? 0.18 : 0),
              frames: 22
            });
          }, i * 145);
        });
        duration = 2350;
      } else if (mode === 2) {
        // Grand golden willow rain + accent pops
        const spots = [0.22, 0.50, 0.78];
        spots.forEach((xr, i) => {
          queueShow(() => {
            spawnRocket(cw * xr, ch * (i === 1 ? 0.14 : 0.22), {
              color: '#ffbd0b',
              kind: 'willow',
              scale: i === 1 ? 1.38 : 1.18,
              frames: 26
            });
          }, i * 380);
        });
        queueShow(() => {
          spawnRocket(cw * 0.36, ch * 0.34, { color: '#ff5d8f', kind: 'double', scale: 0.96, frames: 20 });
          spawnRocket(cw * 0.64, ch * 0.34, { color: '#7bdff2', kind: 'double', scale: 0.96, frames: 20 });
        }, 1250);
        duration = 3200;
      } else if (mode === 3) {
        // Rapid crescendo barrage ending in triple finale
        for (let i = 0; i < 6; i++) {
          queueShow(() => {
            spawnRocket(cw * (0.14 + Math.random() * 0.72), ch * (0.14 + Math.random() * 0.24), {
              scale: 0.95 + Math.random() * 0.3,
              frames: 20 + Math.floor(Math.random() * 8)
            });
          }, i * 135);
        }
        queueShow(() => {
          spawnRocket(cw * 0.20, ch * 0.24, { color: '#ffe066', kind: 'finale', scale: 1.26, frames: 24 });
          spawnRocket(cw * 0.50, ch * 0.15, { color: '#ffbd0b', kind: 'finale', scale: 1.44, frames: 25 });
          spawnRocket(cw * 0.80, ch * 0.24, { color: '#faf8f0', kind: 'finale', scale: 1.26, frames: 24 });
        }, 1020);
        duration = 3100;
      } else {
        // Side-displayed text firework balanced with an accent shell on the opposite side
        const label = getNextFireworkText();
        const spot = getSideTextPlacement();
        const oppositeX = spot.side === 'left' ? cw * 0.82 : cw * 0.18;
        spawnRocket(oppositeX, ch * 0.28, { color: pick(COLORS), kind: 'double', scale: 1.14, frames: 22 });
        queueShow(() => {
          spawnTextRocket(label, spot.x, spot.y, {
            color: pick(GOLD_COLORS),
            maxW: spot.maxW,
            maxPoints: spot.maxPoints,
            frames: 24
          });
        }, 200);
        duration = 3650;
      }

      queueShow(scheduleNextPattern, duration);
    }

    function startAutoShow() {
      if (showRunning) return;
      showRunning = true;
      patternCursor = 0;
      textCursor = 1; // opening salvo already launches 2570
      playOpeningSalvo();
      queueShow(scheduleNextPattern, 4400);
    }

    function stopAutoShow() {
      showRunning = false;
      for (let i = 0; i < showTimers.length; i++) {
        clearTimeout(showTimers[i]);
      }
      showTimers = [];
    }

<<<<<<< Updated upstream
=======
    function closeSettings() {
      if (settingsDialog && settingsDialog.open) settingsDialog.close();
    }

    if (settingsBtn && settingsDialog) {
      settingsBtn.onclick = () => {
        if (typeof settingsDialog.showModal === 'function') settingsDialog.showModal();
        else settingsDialog.setAttribute('open', '');
      };
      settingsDialog.onclick = e => {
        if (e.target === settingsDialog) closeSettings();
      };
    }

    if (closeSettingsBtn) {
      closeSettingsBtn.onclick = closeSettings;
    }

>>>>>>> Stashed changes
    if (soundBtn) {
      soundBtn.onclick = () => {
        soundEnabled = !soundEnabled;
        const label = soundEnabled ? 'ปิดเสียงพลุ' : 'เปิดเสียงพลุ';
        soundBtn.setAttribute('aria-pressed', String(soundEnabled));
        soundBtn.setAttribute('aria-label', label);
<<<<<<< Updated upstream
        soundBtn.title = label;
=======
        if (soundText) {
          soundText.textContent = soundEnabled ? 'เปิดเสียงอยู่ (แตะเพื่อปิด)' : 'ปิดเสียงอยู่ (แตะเพื่อเปิด)';
        }
>>>>>>> Stashed changes
        if (soundEnabled) {
          ensureAudioCtx();
          launchVolley(2);
        }
      };
    }

    function triggerManualTextFirework() {
      const val = fireworkTextInput ? fireworkTextInput.value.trim() : '';
      customFireworkText = val;
      const label = val || getNextFireworkText();
      if (soundEnabled) ensureAudioCtx();
      ensureLoop();
      closeSettings();
      const spot = getSideTextPlacement();
      spawnTextRocket(label, spot.x, spot.y, {
        color: '#ffbd0b',
        maxW: spot.maxW,
        maxPoints: spot.maxPoints,
        frames: 24
      });
    }

    if (fireworkTextInput) {
      fireworkTextInput.addEventListener('input', () => {
        customFireworkText = fireworkTextInput.value.trim();
      });
      fireworkTextInput.addEventListener('keydown', e => {
        if (e.key === 'Enter') {
          e.preventDefault();
          triggerManualTextFirework();
        }
      });
    }

    if (launchTextBtn) {
      launchTextBtn.onclick = triggerManualTextFirework;
    }

    if (shareBtn) {
      shareBtn.onclick = async () => {
        const url = location.href;
        if (navigator.share) {
          try {
            await navigator.share({
              title: 'หัวเชื้อสตูดิโอ — นับถอยหลังปีใหม่ 2570',
              text: 'มาร่วมนับถอยหลังสู่ปีใหม่ 2570 ด้วยกัน',
              url
            });
            return;
          } catch (e) {}
        }
        try {
          await navigator.clipboard.writeText(url);
          shareBtn.textContent = 'คัดลอกลิงก์แล้ว';
        } catch (e) {
          shareBtn.textContent = 'คัดลอกไม่สำเร็จ';
        }
        setTimeout(() => { shareBtn.textContent = 'คัดลอกลิงก์'; }, 2200);
      };
    }

    // แตะหรือคลิกบนท้องฟ้าเพื่อจุดพลุตรงตำแหน่งนั้น
    if (view) {
      view.addEventListener('pointerdown', e => {
        if (e.target.closest('button, a')) return;
        if (soundEnabled) ensureAudioCtx();
        const rect = view.getBoundingClientRect();
        const tx = e.clientX - rect.left;
        const ty = Math.min(rect.height * 0.56, Math.max(rect.height * 0.08, e.clientY - rect.top));
        ensureLoop();
        spawnRocket(tx, ty);
      });
    }

    window.addEventListener('resize', () => {
      if (view && !view.hidden) resizeCanvas();
    });

    /* ---------------- Countdown Logic ---------------- */
    const FIXED_TARGET_YEAR = 2027; // ปีใหม่ 2570 (2027) — ล็อกเวลาเป้าหมายเป็นเที่ยงคืนเวลาไทย (+07:00)
    const START_TIME_MS = Date.parse(`${FIXED_TARGET_YEAR - 1}-01-01T00:00:00+07:00`);
    const TARGET_TIME_MS = Date.parse(`${FIXED_TARGET_YEAR}-01-01T00:00:00+07:00`);
<<<<<<< Updated upstream

    function getTargetInfo(now) {
      if (now.getTime() >= TARGET_TIME_MS) {
        return { celebrating: true, targetYear: FIXED_TARGET_YEAR, startTime: START_TIME_MS, targetTime: TARGET_TIME_MS };
      }

      return { celebrating: false, targetYear: FIXED_TARGET_YEAR, startTime: START_TIME_MS, targetTime: TARGET_TIME_MS };
=======
    let testTargetTime = null;
    let lastFinalSec = null;

    if (testBtn) {
      testBtn.onclick = () => {
        testTargetTime = Date.now() + 10000;
        lastFinalSec = null;
        if (resetTestBtn) resetTestBtn.hidden = false;
        if (testStatus) testStatus.textContent = 'กำลังอยู่ในโหมดทดสอบ (10 วินาทีสุดท้าย)';
        if (soundEnabled) ensureAudioCtx();
        closeSettings();
        update();
      };
    }

    if (resetTestBtn) {
      resetTestBtn.onclick = () => {
        testTargetTime = null;
        lastFinalSec = null;
        resetTestBtn.hidden = true;
        if (testStatus) testStatus.textContent = 'จำลองช่วง 10 วินาทีสุดท้ายก่อนขึ้นปีใหม่ 2570';
        closeSettings();
        update();
      };
    }

    function getTargetInfo(now) {
      if (testTargetTime !== null) {
        return {
          celebrating: now.getTime() >= testTargetTime,
          targetYear: FIXED_TARGET_YEAR,
          startTime: START_TIME_MS,
          targetTime: testTargetTime,
          isTest: true
        };
      }
      if (now.getTime() >= TARGET_TIME_MS) {
        return { celebrating: true, targetYear: FIXED_TARGET_YEAR, startTime: START_TIME_MS, targetTime: TARGET_TIME_MS, isTest: false };
      }

      return { celebrating: false, targetYear: FIXED_TARGET_YEAR, startTime: START_TIME_MS, targetTime: TARGET_TIME_MS, isTest: false };
>>>>>>> Stashed changes
    }

    function update() {
      const now = new Date();
      const info = getTargetInfo(now);
      const thaiYear = info.targetYear + 543;
      const currentThaiYear = now.getFullYear() + 543;

      if (view && !view.hidden) ensureLoop();

      if (info.celebrating) {
        lastFinalSec = null;
        if (view) view.classList.remove('is-final');
        if (finalNum) finalNum.hidden = true;
        if (info.isTest && testStatus) {
          testStatus.textContent = 'กำลังแสดงหน้าปีใหม่ในโหมดทดสอบ';
        }
        badge.textContent = `1 มกราคม ${thaiYear}`;
        heading.textContent = `สวัสดีปีใหม่ ${thaiYear}`;
        heading.classList.add('celebrate');
        grid.hidden = true;
        if (meta) meta.hidden = true;
        if (greetingCard) greetingCard.hidden = false;
        startAutoShow();
        return;
      }

      stopAutoShow();
      if (greetingCard) greetingCard.hidden = true;
      heading.classList.remove('celebrate');
      badge.textContent = `นับถอยหลังสู่ปีใหม่ ${thaiYear} (${info.targetYear})`;
      targetLabel.textContent = `วันที่ 1 มกราคม ${thaiYear} เวลา 00:00 น.`;

      const diff = Math.max(0, info.targetTime - now.getTime());
      const ceilSec = Math.ceil(diff / 1000);
      const totalSec = Math.floor(diff / 1000);

      // ช่วง 10 วินาทีสุดท้ายก่อนเที่ยงคืน: ซ่อนการ์ดสี่เหลี่ยมแล้วแสดงตัวเลขใหญ่กลางจอ
      if (ceilSec >= 1 && ceilSec <= 10) {
        if (view) view.classList.add('is-final');
        grid.hidden = true;
        if (meta) meta.hidden = true;
        if (finalNum) {
          finalNum.hidden = false;
          if (lastFinalSec !== ceilSec) {
            lastFinalSec = ceilSec;
            finalNum.textContent = String(ceilSec);
            finalNum.style.animation = 'none';
            void finalNum.offsetWidth;
            finalNum.style.animation = '';
            playCountdownTick(ceilSec);
          }
        }
        heading.textContent = 'เตรียมตัวนับถอยหลัง';
        return;
      }

      lastFinalSec = null;

      if (view) view.classList.remove('is-final');
      grid.hidden = false;
      if (meta) meta.hidden = false;
      if (finalNum) finalNum.hidden = true;
      heading.textContent = 'เหลือเวลาอีก';
      const days = Math.floor(totalSec / 86400);
      const hours = Math.floor((totalSec % 86400) / 3600);
      const minutes = Math.floor((totalSec % 3600) / 60);
      const seconds = totalSec % 60;

      elDays.textContent = pad(days);
      elHours.textContent = pad(hours);
      elMinutes.textContent = pad(minutes);
      elSeconds.textContent = pad(seconds);

      const totalYearMs = Math.max(1, info.targetTime - info.startTime);
      const elapsedMs = Math.min(totalYearMs, Math.max(0, now.getTime() - info.startTime));
      const pct = (elapsedMs / totalYearMs) * 100;
      if (progress) progress.style.width = `${pct.toFixed(2)}%`;
      if (percentLabel) percentLabel.textContent = `ผ่านปี ${currentThaiYear} มาแล้ว ${pct.toFixed(1)}%`;
    }

    resizeCanvas();
    update();
    setInterval(update, 250);
  };
})(window.Huachuea);
