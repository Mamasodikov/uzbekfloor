/* ═══════════════════════════════════════════════════════════════
   AUDIO — a tap on a room plays that room's song, a tap anywhere else
   plays a quiet generated tune; one switch mutes everything.
   Sound is on with every page load (mute lasts until the next refresh):
   the tune starts with the page, and where the browser holds sound back
   until a gesture, the first click, key or touch anywhere releases it
   (the loading screen then asks for that press with an "enter" button).
   ═══════════════════════════════════════════════════════════════ */
(function () {
  const KF = window.KF;

  const FADE_S = 0.8;                       // crossfade between two tracks
  const SONG_GAIN = 0.9, AMBIENT_GAIN = 0.55;
  const AMBIENT = "ambient";

  let ctx = null, master = null;
  let muted = false;
  let currentKey = null;                    // song url or AMBIENT
  const songs = new Map();                  // url → { el, gain }
  let ambient = null;                       // { gain, timer }
  const listeners = new Set();

  // ───────────── Audio graph ─────────────
  function ensureContext() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    // iPhone: play like a video does, even with the silent switch on (this pauses other apps' audio)
    if (navigator.audioSession) navigator.audioSession.type = "playback";
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 1;
    master.connect(ctx.destination);
    return true;
  }

  function fadeTo(gain, value, seconds = FADE_S) {
    const now = ctx.currentTime;
    gain.gain.cancelScheduledValues(now);
    gain.gain.setValueAtTime(gain.gain.value, now);
    gain.gain.linearRampToValueAtTime(value, now + seconds);
  }

  /** The room's song as a streamed <audio> element routed through its own gain (fades work on iOS too). */
  function song(url) {
    if (!songs.has(url)) {
      const el = new Audio(url);
      el.loop = true;                       // the files already start at the chosen second
      el.preload = "auto";
      const gain = ctx.createGain();
      gain.gain.value = 0;
      ctx.createMediaElementSource(el).connect(gain).connect(master);
      songs.set(url, { el, gain });
    }
    return songs.get(url);
  }

  // ───────────── Generated ambient tune: soft pad, dutar-like plucks, a quiet doira ─────────────
  // D hijaz-flavoured scale (D Eb F# G A Bb C), a common colour in Uzbek and Middle-Eastern melodies
  const SCALE = [293.66, 311.13, 369.99, 392.0, 440.0, 466.16, 523.25, 587.33];
  const CHORDS = [[146.83, 220.0, 293.66], [130.81, 196.0, 261.63], [116.54, 174.61, 233.08], [146.83, 185.0, 220.0]];
  const BEAT_S = 0.5, LOOKAHEAD_S = 0.6, TICK_MS = 200;
  const DOIRA = ["dum", null, "tak", "tak", "dum", null, "tak", null];   // one 8-step bar

  function tone(out, freq, at, { type = "triangle", vol = 0.08, attack = 0.005, decay = 0.6 } = {}) {
    const osc = ctx.createOscillator(), env = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0, at);
    env.gain.linearRampToValueAtTime(vol, at + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, at + attack + decay);
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + attack + decay + 0.05);
  }

  function drum(out, kind, at) {
    if (kind === "dum") return tone(out, 85, at, { type: "sine", vol: 0.22, decay: 0.35 });
    const len = 0.08, buf = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * len), ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length);
    const src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), env = ctx.createGain();
    src.buffer = buf;
    bp.type = "bandpass"; bp.frequency.value = 2600; bp.Q.value = 1.2;
    env.gain.value = 0.12;
    src.connect(bp).connect(env).connect(out);
    src.start(at);
  }

  function startAmbient() {
    const gain = ctx.createGain();
    gain.gain.value = 0;
    // a short echo makes the plucks sound like a courtyard
    const echo = ctx.createDelay(1), fb = ctx.createGain(), wet = ctx.createGain();
    echo.delayTime.value = 0.36; fb.gain.value = 0.28; wet.gain.value = 0.35;
    echo.connect(fb).connect(echo); echo.connect(wet).connect(gain);
    const pad = ctx.createBiquadFilter();
    pad.type = "lowpass"; pad.frequency.value = 900;
    pad.connect(gain);
    gain.connect(master);

    let step = 0, nextAt = ctx.currentTime + 0.1;
    const timer = setInterval(() => {
      while (nextAt < ctx.currentTime + LOOKAHEAD_S) {
        const bar = Math.floor(step / 8), inBar = step % 8;
        if (inBar === 0 && bar % 2 === 0) {                     // a new chord every two bars
          for (const f of CHORDS[(bar / 2) % CHORDS.length]) tone(pad, f, nextAt, { vol: 0.035, attack: 1.2, decay: 7 });
        }
        if (DOIRA[inBar]) drum(gain, DOIRA[inBar], nextAt);
        if (Math.random() < 0.55) {                              // a pluck on most steps, never the same twice
          const f = SCALE[Math.floor(Math.random() * SCALE.length)];
          tone(gain, f, nextAt, { vol: 0.07, decay: 0.7 });
          tone(echo, f, nextAt, { vol: 0.05, decay: 0.7 });
        }
        step++;
        nextAt += BEAT_S / 2;
      }
    }, TICK_MS);
    return { gain, timer };
  }

  // ───────────── Sound on by default ─────────────
  // Which events count as a gesture differs by device: on phones the end of a touch does, its start
  // does not. So every one of them retries until sound is really running.
  const GESTURES = ["pointerdown", "pointerup", "touchend", "click", "keydown"];
  const ALLOW_WAIT_MS = 300;                // how long a browser that allows sound may take to start it

  /**
   * Start the ambient tune with the page; if the browser holds it back, gestures anywhere release it.
   * Resolves to whether sound is already audible (false: it waits for a gesture).
   */
  function autoStart() {
    playFor(null);
    if (!ctx || ctx.state === "running") return Promise.resolve(true);   // no Web Audio: nothing to wait for
    const release = (e) => {
      if (e.target instanceof Element && e.target.closest("[data-audio-switch]")) return;   // the switch handles its own press
      if (!muted) ctx.resume();
    };
    const done = () => {
      if (ctx.state !== "running") return;
      for (const g of GESTURES) window.removeEventListener(g, release, true);
      ctx.removeEventListener("statechange", done);
    };
    for (const g of GESTURES) window.addEventListener(g, release, true);
    ctx.addEventListener("statechange", done);
    return new Promise((resolve) => setTimeout(() => resolve(ctx.state === "running"), ALLOW_WAIT_MS));
  }

  // ───────────── Switching tracks ─────────────
  function stopCurrent() {
    if (currentKey === AMBIENT && ambient) {
      const a = ambient;
      fadeTo(a.gain, 0);
      setTimeout(() => { clearInterval(a.timer); a.gain.disconnect(); }, FADE_S * 1000 + 100);
      ambient = null;
    } else if (currentKey && songs.has(currentKey)) {
      const key = currentKey, s = songs.get(key);
      fadeTo(s.gain, 0);
      setTimeout(() => { if (currentKey !== key) s.el.pause(); }, FADE_S * 1000 + 100);   // keeps its place for a later tap
    }
  }

  function startKey(key) {
    if (key === AMBIENT) {
      ambient = startAmbient();
      fadeTo(ambient.gain, AMBIENT_GAIN);
    } else {
      const s = song(key);
      s.el.play().catch(() => { /* blocked or still loading: the next tap retries */ });
      fadeTo(s.gain, SONG_GAIN);
    }
  }

  /** Tap on the floor: the room's song if it has one, otherwise the ambient tune. */
  function playFor(def) {
    if (muted || !ensureContext()) return;
    if (ctx.state === "suspended") ctx.resume();
    const key = (def && def.song) || AMBIENT;
    if (key === currentKey) return;
    stopCurrent();
    currentKey = key;
    startKey(key);
    notify();
  }

  /** Sound switch: mutes everything; turning it back on resumes the last track. */
  function toggleMute() {
    muted = !muted;
    if (ensureContext()) {
      if (muted) {
        master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        for (const { el } of songs.values()) el.pause();
        setTimeout(() => muted && ctx.suspend(), 300);
      } else {
        ctx.resume();
        master.gain.setTargetAtTime(1, ctx.currentTime, 0.05);
        if (!currentKey) { currentKey = AMBIENT; startKey(AMBIENT); }
        else if (songs.has(currentKey)) songs.get(currentKey).el.play().catch(() => {});
      }
    }
    notify();
    return muted;
  }

  function notify() { for (const fn of listeners) fn({ muted, on: !muted }); }
  function onChange(fn) { listeners.add(fn); fn({ muted, on: !muted }); }

  KF.audio = { autoStart, playFor, toggleMute, onChange, isMuted: () => muted };
})();
