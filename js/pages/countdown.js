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
    const testBtn = document.getElementById('testFireworks');
    const testFinalBtn = document.getElementById('testFinal10');
    const soundBtn = document.getElementById('fireworksSound');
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

    function playBoom() {
      if (!soundEnabled) return;
      const ac = ensureAudioCtx();
      if (!ac) return;
      const now = ac.currentTime;
      const dur = 0.55;
      const bufferSize = Math.floor(ac.sampleRate * dur);
      const buffer = ac.createBuffer(1, bufferSize, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2.2);
      }
      const noise = ac.createBufferSource();
      noise.buffer = buffer;

      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, now);
      filter.frequency.exponentialRampToValueAtTime(110, now + dur);

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ac.destination);
      noise.start(now);
      noise.stop(now + dur);
    }

    /* ---------------- Fireworks Canvas Engine ---------------- */
    const ctx = canvas ? canvas.getContext('2d') : null;
    const COLORS = ['#ffbd0b', '#faf8f0', '#ffe066', '#ff7b54', '#7bdff2', '#c8b6ff'];
    const stars = [];
    const rockets = [];
    const particles = [];
    let rafId = null;
    let cw = 0;
    let ch = 0;
    let autoFireTimer = null;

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
      const count = Math.min(90, Math.floor((cw * ch) / 14000));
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

    function spawnRocket(targetX, targetY) {
      if (!cw || !ch) resizeCanvas();
      if (!cw || !ch) return;
      const x = typeof targetX === 'number' ? targetX : cw * (0.14 + Math.random() * 0.72);
      const y = ch * 0.86;
      const tx = x + (Math.random() - 0.5) * cw * 0.06;
      const ty = typeof targetY === 'number' ? targetY : ch * (0.12 + Math.random() * 0.34);
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      const frames = 34 + Math.floor(Math.random() * 16);
      rockets.push({
        x, y,
        vx: (tx - x) / frames,
        vy: (ty - y) / frames,
        color,
        framesLeft: frames,
        trail: []
      });
    }

    function explode(x, y, color) {
      playBoom();
      const count = 48 + Math.floor(Math.random() * 34);
      const secondary = COLORS[Math.floor(Math.random() * COLORS.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const speed = 1.6 + Math.random() * 4.8;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.012 + Math.random() * 0.016,
          color: i % 3 === 0 ? secondary : color,
          size: 1.6 + Math.random() * 2.2
        });
      }
      // Bright center flash sparks
      for (let i = 0; i < 14; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 2;
        particles.push({
          x, y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.032 + Math.random() * 0.02,
          color: '#faf8f0',
          size: 2 + Math.random() * 1.4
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

      // Rockets rising from behind the skyline
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 10) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.framesLeft--;

        for (let t = 0; t < r.trail.length; t++) {
          const p = r.trail[t];
          const a = (t + 1) / r.trail.length;
          ctx.fillStyle = `rgba(255,189,11,${(a * 0.6).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.5 + a, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#faf8f0';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.5, 0, Math.PI * 2);
        ctx.fill();

        if (r.framesLeft <= 0) {
          explode(r.x, r.y, r.color);
          rockets.splice(i, 1);
        }
      }

      // Explosion particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.982;
        p.vy = p.vy * 0.982 + 0.055;
        p.life -= p.decay;

        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * p.life + 0.5, 0, Math.PI * 2);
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
          spawnRocket();
        }, i * 240);
      }
    }

    function startAutoShow() {
      if (autoFireTimer) return;
      launchVolley(5);
      autoFireTimer = setInterval(() => {
        if (view && !view.hidden) {
          spawnRocket();
          if (Math.random() > 0.45) setTimeout(spawnRocket, 260);
        }
      }, 1500);
    }

    function stopAutoShow() {
      if (autoFireTimer) {
        clearInterval(autoFireTimer);
        autoFireTimer = null;
      }
    }

    if (testBtn) {
      testBtn.onclick = () => {
        if (soundEnabled) ensureAudioCtx();
        launchVolley(6);
      };
    }

    if (soundBtn) {
      soundBtn.onclick = () => {
        soundEnabled = !soundEnabled;
        soundBtn.setAttribute('aria-pressed', String(soundEnabled));
        soundBtn.textContent = soundEnabled ? 'ปิดเสียงพลุ' : 'เปิดเสียงพลุ';
        if (soundEnabled) {
          ensureAudioCtx();
          launchVolley(2);
        }
      };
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
    let demoTargetTime = null;

    if (testFinalBtn) {
      testFinalBtn.onclick = () => {
        if (demoTargetTime !== null) {
          demoTargetTime = null;
          testFinalBtn.textContent = 'ทดสอบ 10 วิสุดท้าย';
          testFinalBtn.setAttribute('aria-pressed', 'false');
          stopAutoShow();
          update();
          return;
        }
        demoTargetTime = Date.now() + 10000;
        testFinalBtn.textContent = 'กลับเวลานับจริง';
        testFinalBtn.setAttribute('aria-pressed', 'true');
        if (soundEnabled) ensureAudioCtx();
        update();
      };
    }

    const FIXED_TARGET_YEAR = 2027; // ปีใหม่ 2570 (2027) — ล็อกเวลาเป้าหมายเป็นเที่ยงคืนเวลาไทย (+07:00)
    const START_TIME_MS = Date.parse(`${FIXED_TARGET_YEAR - 1}-01-01T00:00:00+07:00`);
    const TARGET_TIME_MS = Date.parse(`${FIXED_TARGET_YEAR}-01-01T00:00:00+07:00`);

    function getTargetInfo(now) {
      if (demoTargetTime !== null) {
        if (now.getTime() >= demoTargetTime) {
          return { celebrating: true, isDemo: true, targetYear: FIXED_TARGET_YEAR, startTime: demoTargetTime - 10000, targetTime: demoTargetTime };
        }
        return { celebrating: false, isDemo: true, targetYear: FIXED_TARGET_YEAR, startTime: demoTargetTime - 10000, targetTime: demoTargetTime };
      }

      if (now.getTime() >= TARGET_TIME_MS) {
        return { celebrating: true, isDemo: false, targetYear: FIXED_TARGET_YEAR, startTime: START_TIME_MS, targetTime: TARGET_TIME_MS };
      }

      return { celebrating: false, isDemo: false, targetYear: FIXED_TARGET_YEAR, startTime: START_TIME_MS, targetTime: TARGET_TIME_MS };
    }

    function update() {
      const now = new Date();
      const info = getTargetInfo(now);
      const thaiYear = info.targetYear + 543;
      const currentThaiYear = now.getFullYear() + 543;

      if (view && !view.hidden) ensureLoop();

      if (info.celebrating) {
        if (view) view.classList.remove('is-final');
        if (finalNum) finalNum.hidden = true;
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
          finalNum.textContent = String(ceilSec);
        }
        heading.textContent = 'เตรียมตัวนับถอยหลัง';
        return;
      }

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
