// Mend or Sail input: mouse and keyboard, plus self-made WebAudio sounds
// (no files, no network) that can be muted with M.
(function (root) {
  'use strict';
  var audio = null, muted = false;

  function beep(freq, dur, type, gain) {
    if (muted) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var osc = audio.createOscillator(), g = audio.createGain();
      osc.type = type || 'sine'; osc.frequency.value = freq;
      g.gain.setValueAtTime(gain || 0.06, audio.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + (dur || 0.15));
      osc.connect(g); g.connect(audio.destination);
      osc.start(); osc.stop(audio.currentTime + (dur || 0.15));
    } catch (e) { /* sound is decoration; never break the game for it */ }
  }
  function soundFor(action) {
    if (action === 'patch') { beep(660, 0.12, 'triangle'); setTimeout(function () { beep(880, 0.16, 'triangle'); }, 90); }
    else if (action === 'sail') beep(392, 0.25, 'sine', 0.08);
    else if (action === 'reef') beep(262, 0.2, 'sine');
    else if (action === 'select') beep(520, 0.06, 'square', 0.03);
    else if (action === 'win') [523, 659, 784, 1046].forEach(function (f, i) { setTimeout(function () { beep(f, 0.3, 'triangle'); }, i * 140); });
    else if (action === 'loss') beep(146, 0.6, 'sawtooth', 0.05);
  }

  function hit(rect, x, y) { return rect && x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h; }

  // game: {state, start(), redraw()} supplied by scenes.js
  function attachInput(canvas, game) {
    canvas.addEventListener('click', function (ev) {
      var rect = canvas.getBoundingClientRect();
      var x = (ev.clientX - rect.left) * canvas.width / rect.width;
      var y = (ev.clientY - rect.top) * canvas.height / rect.height;
      var s = game.state;
      if (s.screen !== 'table') {
        if (hit(root.MS_LAYOUT.start, x, y)) { game.start(); }
        return;
      }
      for (var i = 0; i < root.MS_LAYOUT.hand.length; i++) {
        if (hit(root.MS_LAYOUT.hand[i], x, y)) { s.selected = i; soundFor('select'); game.redraw(); return; }
      }
      for (var j = 0; j < root.MS_LAYOUT.actions.length; j++) {
        if (hit(root.MS_LAYOUT.actions[j], x, y)) { game.choose(root.MS_LAYOUT.actions[j].id); return; }
      }
    });
    window.addEventListener('keydown', function (ev) {
      var s = game.state, key = ev.key.toLowerCase();
      if (key === 'm') { muted = !muted; return; }
      if (s.screen !== 'table') {
        if (key === 'enter' || key === ' ') { ev.preventDefault(); game.start(); }
        return;
      }
      if (key >= '1' && key <= '5') {
        var idx = Number(key) - 1;
        if (idx < s.hand.length) { s.selected = idx; soundFor('select'); game.redraw(); }
      } else if (key === 'q') game.choose('patch');
      else if (key === 'w') game.choose('sail');
      else if (key === 'e') game.choose('reef');
      else if (key === ' ') { ev.preventDefault(); game.choose(s.action || 'patch'); }
    });
  }

  root.MS_INPUT = { attachInput: attachInput, soundFor: soundFor, isMuted: function () { return muted; } };
})(typeof globalThis !== 'undefined' ? globalThis : this);
