/* ==========================================================
   เกมไพ่หัวเชื้อ (ระบบสุ่มไพ่ + การ์ดเพิ่มเอง + เสียงพากย์ MP3 / TTS)
   ========================================================== */
window.Huachuea = window.Huachuea || {};

(function (app) {
  app.initCardGame = function () {
    const H = app.CARDS_DATA.character;
    const C = app.CARDS_DATA.challenge;
    const PENS = app.CARDS_DATA.penalties;
    const AUDIO_DIR = 'assets/audio/';

    const $ = id => document.getElementById(id);
    const pad2 = n => String(n).padStart(2, '0');

    let custom = [];
    try { custom = JSON.parse(localStorage.getItem('huachuea') || '[]'); } catch (e) {}

    let players = [];
    let turn = 0;
    let deck = [];
    let last = null;

    function build() {
      deck = [...H.map(t => ['h', t]), ...C.map(t => ['c', t]), ...custom];
      for (let i = deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [deck[i], deck[j]] = [deck[j], deck[i]];
      }
    }

    function show() {
      $('turn').textContent = 'ตาของ ' + players[turn].name;
      const held = players.filter(p => p.role);
      $('held').replaceChildren(...held.map(p => {
        const li = document.createElement('li');
        li.textContent = p.name + ': ' + p.role;
        return li;
      }));
    }

    const tts = window.speechSynthesis;
    const clip = new Audio();
    clip.preload = 'auto';

    let muted = false;
    let seq = [];
    let playToken = 0;
    let ttsTimer = null;
    let audioUnlocked = false;

    function getThaiVoice() {
      if (!tts) return null;
      const list = tts.getVoices().filter(v => v.lang.replace('_', '-').startsWith('th'));
      return list.find(v => v.name === $('vsel').value)
        || list.find(v => /premwadee/i.test(v.name))
        || list.find(v => /natural|online|google/i.test(v.name))
        || list[0]
        || null;
    }

    function updateVoiceStatus() {
      const th = getThaiVoice();
      $('voice').textContent = 'เสียงบทการ์ด: NiwatNeural (MP3) • ชื่อผู้เล่น: '
        + (th ? th.name : (tts ? 'เสียงเว็บอัตโนมัติ' : 'เบราว์เซอร์ไม่รองรับเสียงเว็บ'));
    }

    function stopAudio() {
      playToken++;
      clearTimeout(ttsTimer);
      ttsTimer = null;
      if (tts) tts.cancel();
      clip.onended = clip.onerror = clip.onloadedmetadata = null;
      clip.pause();
      if (clip.readyState > 0) try { clip.currentTime = 0; } catch (e) {}
    }

    app.stopAudio = stopAudio;

    function playTTS(text, token, done) {
      if (token !== playToken || !tts || !text) { done(); return; }
      const th = getThaiVoice();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'th-TH';
      if (th) u.voice = th;
      u.rate = +$('rate').value;
      u.pitch = 1;
      u.volume = 1;
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        clearTimeout(ttsTimer);
        ttsTimer = null;
        if (token === playToken) done();
      };
      u.onend = finish;
      u.onerror = finish;
      ttsTimer = setTimeout(finish, Math.max(2500, text.length * 260 + 1500));
      try { tts.speak(u); } catch (e) { finish(); }
    }

    function playMP3(src, fallback, token, done) {
      if (token !== playToken) return;
      let finished = false;
      const rate = +$('rate').value;
      const applyRate = () => {
        clip.defaultPlaybackRate = rate;
        clip.playbackRate = rate;
        clip.preservesPitch = true;
      };
      const finish = () => {
        if (finished) return;
        finished = true;
        clip.onended = clip.onerror = clip.onloadedmetadata = null;
        if (token === playToken) done();
      };
      const fail = () => {
        if (finished) return;
        finished = true;
        clip.onended = clip.onerror = clip.onloadedmetadata = null;
        playTTS(fallback, token, done);
      };
      clip.onended = finish;
      clip.onerror = fail;
      clip.onloadedmetadata = applyRate;
      clip.src = src;
      applyRate();
      const p = clip.play();
      if (p && p.catch) p.catch(fail);
    }

    function say() {
      stopAudio();
      updateVoiceStatus();
      if (muted || !seq.length) return;
      const token = playToken;
      let i = 0;
      const step = () => {
        if (token !== playToken || i >= seq.length) return;
        const item = seq[i++];
        if (item.type === 'tts') playTTS(item.text, token, step);
        else playMP3(item.src, item.fallback, token, step);
      };
      step();
    }

    function voices() {
      const old = $('vsel').value;
      const list = tts.getVoices().filter(v => v.lang.replace('_', '-').startsWith('th'));
      $('vsel').replaceChildren(new Option('เลือกเสียงอัตโนมัติ', ''), ...list.map(v => new Option(v.name, v.name)));
      $('vsel').value = old;
      updateVoiceStatus();
    }

    if (tts) {
      voices();
      tts.onvoiceschanged = voices;
    } else {
      updateVoiceStatus();
    }

    $('vsel').onchange = $('rate').onchange = say;
    $('again').onclick = say;
    $('mute').onclick = () => {
      muted = !muted;
      $('mute').textContent = muted ? 'เปิดเสียง' : 'ปิดเสียง';
      $('mute').setAttribute('aria-pressed', muted);
      if (muted) stopAudio();
    };

    function reveal() {
      if (!deck.length) build();
      last = deck.pop();
      const [k, t] = last;
      $('front').className = 'face ' + k;
      $('type').textContent = k === 'h' ? 'คาแรคเตอร์ (ค้างถึงตาหน้า)' : 'ท้าทาย';
      $('text').textContent = t;
      players[turn].role = k === 'h' ? t : '';
      $('card').classList.add('flip');
      $('draw').textContent = 'ส่งให้คนถัดไป';
      $('skip').hidden = players[turn].skipped;

      const penIdx = Math.floor(Math.random() * PENS.length);
      const pen = PENS[penIdx];
      const rule = (k === 'h' ? 'หลุดบทบาท: ' : 'ไม่ทำ: ') + pen;
      const p = document.createElement('small');
      p.className = 'card-penalty';
      p.textContent = rule;
      $('text').append(p);

      const cardIdx = (k === 'h' ? H : C).indexOf(t);
      seq = [
        { type: 'tts', text: players[turn].name },
        { type: 'mp3', src: AUDIO_DIR + 'intro_' + k + '.mp3', fallback: k === 'h' ? 'ได้ไพ่คาแรคเตอร์' : 'ได้ไพ่ท้าทาย' },
        cardIdx >= 0
          ? { type: 'mp3', src: AUDIO_DIR + k + '_' + pad2(cardIdx + 1) + '.mp3', fallback: t }
          : { type: 'tts', text: t },
        { type: 'mp3', src: AUDIO_DIR + 'pen_' + k + '_' + pad2(penIdx + 1) + '.mp3', fallback: rule.replace(':', '') },
      ];
      say();
      show();
    }

    function next() {
      seq = [];
      stopAudio();
      turn = (turn + 1) % players.length;
      players[turn].role = '';
      $('card').classList.remove('flip');
      $('draw').textContent = 'จั่วการ์ด';
      $('skip').hidden = true;
      show();
    }

    let busy = false;
    function act() {
      if (busy) return;
      busy = true;
      setTimeout(() => { busy = false; }, 500);
      $('card').classList.contains('flip') ? next() : reveal();
    }

    $('fan').onclick = function () { this.classList.toggle('open'); };
    $('draw').onclick = $('card').onclick = act;
    $('card').onkeydown = e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        act();
      }
    };
    $('skip').onclick = () => {
      players[turn].skipped = true;
      players[turn].role = '';
      next();
    };

    try { $('names').value = localStorage.getItem('huachuea-names') || ''; } catch (e) {}
    $('names').oninput = () => {
      try { localStorage.setItem('huachuea-names', $('names').value); } catch (e) {}
    };

    $('start').onclick = () => {
      const n = $('names').value.split('\n').map(s => s.trim()).filter(Boolean);
      if (n.length < 3 || n.length > 15) {
        $('err').textContent = 'ต้องมีผู้เล่น 3–15 คน';
        return;
      }
      $('err').textContent = '';
      if (!audioUnlocked) {
        audioUnlocked = true;
        clip.src = 'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';
        clip.play().then(() => {
          clip.pause();
          if (clip.readyState > 0) clip.currentTime = 0;
        }).catch(() => {});
      }
      players = n.map(name => ({ name, role: '', skipped: false }));
      turn = 0;
      build();
      show();
      $('setup').hidden = true;
      $('game').hidden = false;
    };

    $('add').onclick = () => {
      const t = $('new').value.trim();
      if (!t) return;
      const c = [$('kind').value, t];
      custom.push(c);
      deck.splice(Math.floor(Math.random() * (deck.length + 1)), 0, c);
      try { localStorage.setItem('huachuea', JSON.stringify(custom)); } catch (e) {}
      $('new').value = '';
      $('added').textContent = 'เพิ่มการ์ดแล้ว';
    };

    $('reset').onclick = () => {
      seq = [];
      stopAudio();
      $('card').classList.remove('flip');
      $('draw').textContent = 'จั่วการ์ด';
      $('skip').hidden = true;
      $('game').hidden = true;
      $('setup').hidden = false;
    };

    $('gear').onclick = () => $('pop').showModal();
    $('close').onclick = () => $('pop').close();
    $('pop').onclick = e => { if (e.target === $('pop')) $('pop').close(); };
  };
})(window.Huachuea);
