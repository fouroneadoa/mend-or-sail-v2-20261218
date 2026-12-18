// Mend or Sail art: one dawn-harbor world, sun top-left, shadows falling
// down-right, hand grain and hatch over every surface. No flat diagram look.
(function (root) {
  'use strict';
  var D = root.MS_DATA;
  var INK = '#263238', CREAM = '#fff6df', PAPER = '#fffaf0', RED = '#c1272d';
  var TEAL = '#14635d', ORANGE = '#e76f51', GOLD = '#e8b64c';

  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function panel(ctx, x, y, w, h, fill) {
    ctx.save();
    ctx.fillStyle = 'rgba(38,50,56,0.28)'; rr(ctx, x + 5, y + 6, w, h, 14); ctx.fill();
    ctx.fillStyle = fill || PAPER; rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.restore();
  }
  function txt(ctx, s, x, y, size, color, align, weight) {
    ctx.save();
    ctx.font = (weight || 700) + ' ' + size + 'px Georgia, "Times New Roman", serif';
    ctx.fillStyle = color || INK; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(s, x, y);
    ctx.restore();
  }
  function grain(ctx, x, y, w, h, n, seed) {
    var s = seed || 99;
    ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
    for (var i = 0; i < n; i++) {
      s = (s * 1664525 + 1013904223) >>> 0; var gx = x + (s % 1000) / 1000 * w;
      s = (s * 1664525 + 1013904223) >>> 0; var gy = y + (s % 1000) / 1000 * h;
      ctx.fillStyle = i % 3 ? 'rgba(38,50,56,0.10)' : 'rgba(255,255,255,0.16)';
      ctx.fillRect(gx, gy, 2, 2);
    }
    ctx.restore();
  }
  function badge(ctx, s, x, y, fill, color, size) {
    ctx.save();
    ctx.font = '800 ' + (size || 14) + 'px Georgia, serif';
    var w = ctx.measureText(s).width + 20;
    ctx.fillStyle = fill; rr(ctx, x, y, w, 26, 13); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
    txt(ctx, s, x + w / 2, y + 14, size || 14, color || '#fff', 'center', 800);
    ctx.restore();
    return w;
  }
  function dashedArrow(ctx, x1, y1, x2, y2, color) {
    ctx.save();
    ctx.strokeStyle = color || RED; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.min(y1, y2) - 46, x2, y2); ctx.stroke();
    ctx.setLineDash([]);
    var a = Math.atan2(y2 - (Math.min(y1, y2) - 46), x2 - (x1 + x2) / 2);
    ctx.fillStyle = color || RED; ctx.beginPath();
    ctx.moveTo(x2, y2); ctx.lineTo(x2 - 18 * Math.cos(a - 0.45), y2 - 18 * Math.sin(a - 0.45));
    ctx.lineTo(x2 - 18 * Math.cos(a + 0.45), y2 - 18 * Math.sin(a + 0.45)); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Layered dawn harbor: sky, sun, far hills, harbor houses, sea with light path.
  function drawHarbor(ctx, x, y, w, h, storm) {
    ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
    var sky = ctx.createLinearGradient(x, y, x, y + h * 0.62);
    if (storm) { sky.addColorStop(0, '#7d8aa0'); sky.addColorStop(0.6, '#c9a37e'); sky.addColorStop(1, '#e8b07d'); }
    else { sky.addColorStop(0, '#f9e2ae'); sky.addColorStop(0.55, '#f7c873'); sky.addColorStop(1, '#f2a65a'); }
    ctx.fillStyle = sky; ctx.fillRect(x, y, w, h * 0.64);
    // Sun top-left with halo; every shadow in the game falls down-right.
    var sun = ctx.createRadialGradient(x + 74, y + 62, 8, x + 74, y + 62, 120);
    sun.addColorStop(0, 'rgba(255,246,200,0.95)'); sun.addColorStop(1, 'rgba(255,246,200,0)');
    ctx.fillStyle = sun; ctx.fillRect(x, y, 260, 220);
    ctx.fillStyle = '#fff3c4'; ctx.beginPath(); ctx.arc(x + 74, y + 62, 30, 0, 7); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.stroke();
    // Far hills (atmospheric, pale) then near headland (darker).
    ctx.fillStyle = storm ? '#8b93a4' : '#d9a05b';
    ctx.beginPath(); ctx.moveTo(x, y + h * 0.52);
    ctx.quadraticCurveTo(x + w * 0.3, y + h * 0.34, x + w * 0.58, y + h * 0.5);
    ctx.quadraticCurveTo(x + w * 0.82, y + h * 0.4, x + w, y + h * 0.52);
    ctx.lineTo(x + w, y + h * 0.64); ctx.lineTo(x, y + h * 0.64); ctx.closePath(); ctx.fill();
    // Harbor houses with lit windows along the quay.
    var houses = ['#b5523c', '#e8b64c', '#2a9d8f', '#e76f51', '#f4e1c1', '#4a4e69', '#c97b4a'];
    for (var i = 0; i < 7; i++) {
      var hx = x + 18 + i * (w - 40) / 7, hw = (w - 40) / 7 - 8, hh = 44 + (i % 3) * 16;
      var hy = y + h * 0.64 - hh;
      ctx.fillStyle = 'rgba(38,50,56,0.25)'; ctx.fillRect(hx + 5, hy + 6, hw, hh);
      ctx.fillStyle = houses[i]; ctx.fillRect(hx, hy, hw, hh);
      ctx.fillStyle = '#5d3a2a'; ctx.beginPath();
      ctx.moveTo(hx - 4, hy); ctx.lineTo(hx + hw / 2, hy - 20); ctx.lineTo(hx + hw + 4, hy); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.fillRect(hx + 8, hy + 12, 11, 13); ctx.fillRect(hx + hw - 19, hy + 12, 11, 13);
      ctx.strokeStyle = 'rgba(38,50,56,0.5)'; ctx.lineWidth = 1.5;
      ctx.strokeRect(hx + 8, hy + 12, 11, 13); ctx.strokeRect(hx + hw - 19, hy + 12, 11, 13);
    }
    // Sea with sun path and wave hatch.
    var sea = ctx.createLinearGradient(x, y + h * 0.64, x, y + h);
    sea.addColorStop(0, storm ? '#2c5f63' : '#1d7874'); sea.addColorStop(1, '#0f3d4a');
    ctx.fillStyle = sea; ctx.fillRect(x, y + h * 0.64, w, h * 0.36);
    ctx.fillStyle = 'rgba(255,220,150,0.35)';
    ctx.beginPath(); ctx.moveTo(x + 40, y + h * 0.64); ctx.lineTo(x + 112, y + h * 0.64);
    ctx.lineTo(x + 170, y + h); ctx.lineTo(x + 10, y + h); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
    for (var r2 = 0; r2 < 5; r2++) for (var c = 0; c < 9; c++) {
      var wx = x + 24 + c * (w - 48) / 8 + (r2 % 2) * 18, wy = y + h * (0.7 + r2 * 0.06);
      ctx.beginPath(); ctx.arc(wx, wy, 13, Math.PI * 1.08, Math.PI * 1.92); ctx.stroke();
    }
    // Gulls.
    ctx.strokeStyle = 'rgba(38,50,56,0.75)'; ctx.lineWidth = 2.5;
    [[0.62, 0.16], [0.72, 0.11], [0.82, 0.2]].forEach(function (g) {
      var gx = x + w * g[0], gy = y + h * g[1];
      ctx.beginPath(); ctx.arc(gx - 9, gy, 9, Math.PI * 1.15, Math.PI * 1.95);
      ctx.arc(gx + 9, gy, 9, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
    });
    grain(ctx, x, y, w, h, 500, 1234);
    ctx.restore();
    ctx.save(); ctx.strokeStyle = INK; ctx.lineWidth = 3; rr(ctx, x, y, w, h, 16); ctx.stroke(); ctx.restore();
  }

  function drawNia(ctx, x, y, s, reachX, reachY) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(38,50,56,0.3)'; ctx.beginPath(); ctx.ellipse(14, 128, 44, 11, 0, 0, 7); ctx.fill();
    // Dress, apron, legs.
    ctx.fillStyle = TEAL; ctx.beginPath();
    ctx.moveTo(-16, 18); ctx.lineTo(18, 18); ctx.lineTo(34, 108); ctx.lineTo(-30, 108); ctx.closePath(); ctx.fill();
    ctx.fillStyle = CREAM; ctx.beginPath();
    ctx.moveTo(-9, 34); ctx.lineTo(13, 34); ctx.lineTo(20, 96); ctx.lineTo(-16, 96); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#7a4a2b'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-10, 104); ctx.lineTo(-14, 128); ctx.moveTo(14, 104); ctx.lineTo(22, 128); ctx.stroke();
    // Arms: one reaching with the wooden needle toward the tear.
    ctx.strokeStyle = '#a9713f'; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(12, 30); ctx.lineTo(52, -6); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-14, 32); ctx.lineTo(-40, 66); ctx.stroke();
    // Needle + red thread.
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(50, -8); ctx.lineTo(78, -26); ctx.stroke();
    ctx.strokeStyle = RED; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(76, -25); ctx.quadraticCurveTo(40, 22, 6, 44); ctx.stroke();
    // Head, hair bun, face in profile-ish three-quarter.
    ctx.fillStyle = '#c68642'; ctx.beginPath(); ctx.arc(2, -8, 24, 0, 7); ctx.fill();
    ctx.fillStyle = '#2d1d12'; ctx.beginPath(); ctx.arc(-4, -20, 23, Math.PI * 0.85, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(-22, -30, 11, 0, 7); ctx.fill();
    ctx.fillStyle = GOLD; ctx.beginPath(); ctx.arc(-22, -30, 4, 0, 7); ctx.fill();
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(12, -8, 3, 0, 7); ctx.fill();
    ctx.strokeStyle = '#7a3b2e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(13, 2, 7, 0.2, 1.5); ctx.stroke();
    ctx.fillStyle = 'rgba(231,111,81,0.55)'; ctx.beginPath(); ctx.arc(16, 3, 6, 0, 7); ctx.fill();
    ctx.restore();
  }

  function drawTomas(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = 'rgba(38,50,56,0.3)'; ctx.beginPath(); ctx.ellipse(12, 128, 42, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#31556e'; ctx.fillRect(-18, 66, 16, 62); ctx.fillRect(6, 66, 16, 62);
    ctx.fillStyle = ORANGE; rr(ctx, -24, 12, 52, 62, 12); ctx.fill();
    ctx.strokeStyle = '#f4e1c1'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(-24, 34); ctx.lineTo(28, 34); ctx.moveTo(-24, 52); ctx.lineTo(28, 52); ctx.stroke();
    // Arms hauling a rope up-left.
    ctx.strokeStyle = '#8a5a3b'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-18, 26); ctx.lineTo(-52, -18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(20, 28); ctx.lineTo(-34, 6); ctx.stroke();
    ctx.strokeStyle = '#a98a5b'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(-54, -20); ctx.quadraticCurveTo(-88, -70, -70, -128); ctx.stroke();
    ctx.fillStyle = '#a9713f'; ctx.beginPath(); ctx.arc(2, -12, 23, 0, 7); ctx.fill();
    ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(4, 2, 15, 0.15, Math.PI - 0.4); ctx.fill();
    ctx.fillStyle = '#31556e'; ctx.beginPath(); ctx.arc(2, -24, 24, Math.PI, 0); ctx.fill();
    ctx.fillRect(-26, -26, 58, 7);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-8, -12, 3, 0, 7); ctx.arc(12, -12, 3, 0, 7); ctx.fill();
    ctx.restore();
  }

  // The hero: a big cream sail on a wooden boat, tear torn into it, Nia on a
  // platform sewing, Tomas hauling the sheet rope. Sail fills the frame.
  function drawBoat(ctx, x, y, w, h, tear, tearLabel, storm) {
    drawHarbor(ctx, x, y, w, h, storm);
    ctx.save(); rr(ctx, x, y, w, h, 16); ctx.clip();
    var mastX = x + w * 0.3, topY = y + 26, deckY = y + h - 74;
    // Rigging behind sail.
    ctx.strokeStyle = 'rgba(60,40,24,0.8)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(mastX, topY); ctx.lineTo(x + w - 26, deckY - 8);
    ctx.moveTo(mastX, topY); ctx.lineTo(x + 30, deckY - 4); ctx.stroke();
    // Sail shadow then cloth with belly curve, seams and old patches.
    function sailPath(dx, dy) {
      ctx.beginPath();
      ctx.moveTo(mastX + dx, topY + dy);
      ctx.quadraticCurveTo(x + w * 0.78 + dx, y + h * 0.34 + dy, x + w * 0.9 + dx, deckY - 66 + dy);
      ctx.quadraticCurveTo(x + w * 0.6 + dx, deckY - 30 + dy, mastX + 8 + dx, deckY - 44 + dy);
      ctx.closePath();
    }
    ctx.fillStyle = 'rgba(38,50,56,0.3)'; sailPath(12, 14); ctx.fill();
    var cloth = ctx.createLinearGradient(mastX, topY, x + w, deckY);
    cloth.addColorStop(0, '#fff8e3'); cloth.addColorStop(0.55, '#f7e3b4'); cloth.addColorStop(1, '#e9c98d');
    ctx.fillStyle = cloth; sailPath(0, 0); ctx.fill();
    ctx.strokeStyle = '#8a6a3b'; ctx.lineWidth = 4; ctx.stroke();
    ctx.save(); sailPath(0, 0); ctx.clip();
    ctx.strokeStyle = 'rgba(138,106,59,0.45)'; ctx.lineWidth = 2;
    for (var i = 1; i < 6; i++) {
      ctx.beginPath(); ctx.moveTo(mastX + 6, topY + i * (deckY - topY) / 6);
      ctx.quadraticCurveTo(x + w * 0.62, topY + i * (deckY - topY) / 6 + 18, x + w * 0.92, deckY - 60 - (5 - i) * 8); ctx.stroke();
    }
    // Old sewn patches in suit colours.
    [['#2a9d8f', 0.52, 0.2], ['#e76f51', 0.72, 0.52], ['#e8b64c', 0.44, 0.66]].forEach(function (p) {
      var px = x + w * p[1], py = y + h * p[2];
      ctx.fillStyle = p[0]; ctx.globalAlpha = 0.85; rr(ctx, px, py, 56, 44, 6); ctx.fill(); ctx.globalAlpha = 1;
      ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.setLineDash([6, 5]); rr(ctx, px + 5, py + 5, 46, 34, 5); ctx.stroke(); ctx.setLineDash([]);
    });
    grain(ctx, x, y, w, h, 350, 777);
    ctx.restore();
    // Mast and boom.
    ctx.fillStyle = '#6b4423'; ctx.fillRect(mastX - 7, topY - 8, 14, deckY - topY + 18);
    ctx.save(); ctx.translate(mastX, deckY - 40); ctx.rotate(-0.1); ctx.fillRect(0, -6, w * 0.58, 12); ctx.restore();
    ctx.fillStyle = RED; ctx.beginPath();
    ctx.moveTo(mastX, topY - 8); ctx.lineTo(mastX + 52, topY + 4); ctx.lineTo(mastX, topY + 16); ctx.closePath(); ctx.fill();
    // The tear: jagged red rip with the number pinned on the sail itself.
    var tx = x + w * 0.58, ty = y + h * 0.42;
    if (tear > 0) {
    ctx.fillStyle = '#3a1512'; ctx.beginPath();
    ctx.moveTo(tx - 16, ty - 58); ctx.lineTo(tx + 2, ty - 30); ctx.lineTo(tx - 20, ty - 8);
    ctx.lineTo(tx + 6, ty + 18); ctx.lineTo(tx - 12, ty + 62); ctx.lineTo(tx + 22, ty + 26);
    ctx.lineTo(tx + 8, ty - 2); ctx.lineTo(tx + 34, ty - 34); ctx.lineTo(tx + 10, ty - 38);
    ctx.lineTo(tx + 6, ty - 64); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = RED; ctx.lineWidth = 5; ctx.stroke();
    ctx.strokeStyle = 'rgba(193,39,45,0.7)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(tx - 70, ty - 56); ctx.lineTo(tx - 30, ty - 20);
    ctx.moveTo(tx + 66, ty + 40); ctx.lineTo(tx + 30, ty + 14); ctx.stroke();
    badge(ctx, tearLabel, tx - 52, ty + 66, RED, '#fff', 17);
    } else {
      badge(ctx, tearLabel, tx - 62, ty + 40, TEAL, '#fff', 17);
    }
    // Hull, deck, crates, lantern.
    ctx.fillStyle = 'rgba(15,40,50,0.45)'; ctx.beginPath(); ctx.ellipse(x + w * 0.52, deckY + 58, w * 0.42, 16, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#7a4a2b'; ctx.beginPath();
    ctx.moveTo(x + 36, deckY); ctx.lineTo(x + w - 30, deckY); ctx.lineTo(x + w - 92, deckY + 52);
    ctx.lineTo(x + 96, deckY + 52); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#96603a'; ctx.fillRect(x + 36, deckY - 12, w - 66, 16);
    ctx.strokeStyle = 'rgba(60,40,24,0.6)'; ctx.lineWidth = 2;
    for (var p2 = 0; p2 < 6; p2++) { ctx.beginPath(); ctx.moveTo(x + 60 + p2 * (w - 120) / 5, deckY + 6); ctx.lineTo(x + 84 + p2 * (w - 160) / 5, deckY + 48); ctx.stroke(); }
    txt(ctx, 'NIA & TOMAS', x + w * 0.52, deckY + 30, 17, '#ffe9a8', 'center', 800);
    ctx.fillStyle = '#a9713f'; ctx.fillRect(x + 54, deckY - 52, 44, 40);
    ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(x + 54, deckY - 52, 44, 40);
    ctx.beginPath(); ctx.moveTo(x + 54, deckY - 52); ctx.lineTo(x + 98, deckY - 12); ctx.moveTo(x + 98, deckY - 52); ctx.lineTo(x + 54, deckY - 12); ctx.stroke();
    // Nia big on a sewing platform reaching to the tear; Tomas hauling rope.
    ctx.fillStyle = '#6b4423'; ctx.fillRect(tx - 168, ty + 96, 120, 12);
    ctx.fillRect(tx - 156, ty + 108, 10, deckY - ty - 108); ctx.fillRect(tx - 72, ty + 108, 10, deckY - ty - 108);
    drawNia(ctx, tx - 118, ty - 34, 1.02);
    drawTomas(ctx, x + 148, deckY - 132, 0.92);
    ctx.restore();
    return { tearX: tx, tearY: ty, deckY: deckY };
  }

  function suitIcon(ctx, suit, cx, cy, r, color) {
    ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
    if (suit === 'canvas') {
      ctx.beginPath(); ctx.moveTo(cx - r * 0.6, cy + r); ctx.lineTo(cx - r * 0.6, cy - r);
      ctx.quadraticCurveTo(cx + r, cy, cx - r * 0.6, cy + r); ctx.closePath(); ctx.fill();
    } else if (suit === 'tar') {
      ctx.beginPath(); ctx.moveTo(cx, cy - r);
      ctx.quadraticCurveTo(cx + r, cy + r * 0.4, cx + r * 0.62, cy + r * 0.72);
      ctx.arc(cx, cy + r * 0.35, r * 0.66, 0.4, Math.PI - 0.4); ctx.closePath(); ctx.fill();
    } else if (suit === 'rope') {
      ctx.beginPath(); ctx.arc(cx - r * 0.38, cy, r * 0.55, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx + r * 0.38, cy, r * 0.55, 0, 7); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.72, 0, 7); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, r * 0.3, 0, 7); ctx.fill();
    }
    ctx.restore();
  }

  // A readable player card: value, suit icon, name, cost, rule, stitch, badge.
  function drawCard(ctx, card, x, y, w, h, selected, counter) {
    var suit = D.suitById(card.suit);
    ctx.save();
    ctx.fillStyle = 'rgba(38,50,56,0.3)'; rr(ctx, x + 5, y + 7, w, h, 14); ctx.fill();
    ctx.fillStyle = selected ? '#fff3cf' : PAPER; rr(ctx, x, y, w, h, 14); ctx.fill();
    ctx.strokeStyle = selected ? RED : INK; ctx.lineWidth = selected ? 5 : 3; ctx.stroke();
    ctx.fillStyle = suit.color; rr(ctx, x, y, w, 46, 14); ctx.fill(); ctx.fillRect(x, y + 32, w, 14);
    txt(ctx, String(card.value), x + 26, y + 24, 32, '#fff', 'center', 900);
    suitIcon(ctx, card.suit, x + w - 28, y + 23, 15, '#fff');
    txt(ctx, suit.name.toUpperCase(), x + w / 2 + 4, y + 24, 14, '#fff', 'center', 800);
    txt(ctx, card.short, x + w / 2, y + 68, 21, INK, 'center', 800);
    txt(ctx, card.weatherName, x + w / 2, y + 92, 14, '#5d6d7e', 'center', 700);
    txt(ctx, card.stitchName, x + w / 2, y + 108, 14, TEAL, 'center', 700);
    txt(ctx, card.rule, x + w / 2, y + 122, 14, ORANGE, 'center', 800);
    badge(ctx, 'THREAD ' + card.cost, x + 12, y + h - 38, suit.dark, '#fff', 13);
    if (counter) badge(ctx, 'COUNTER +4', x + w - 118, y - 14, RED, '#fff', 13);
    grain(ctx, x, y, w, h, 60, x + y);
    ctx.restore();
  }

  function drawGaleCard(ctx, gust, x, y, w, h) {
    ctx.save();
    ctx.fillStyle = 'rgba(38,50,56,0.3)'; rr(ctx, x + 4, y + 6, w, h, 12); ctx.fill();
    ctx.fillStyle = '#2e3448'; rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#454d6e'; rr(ctx, x, y, w, 40, 12); ctx.fill(); ctx.fillRect(x, y + 28, w, 12);
    txt(ctx, String(gust.tear), x + 24, y + 21, 27, '#ffd166', 'center', 900);
    txt(ctx, 'GALE', x + w - 34, y + 21, 14, '#cfd8ff', 'center', 800);
    // Name wraps over two lines at readable size.
    var words = gust.name.split(' '), line1 = words.slice(0, Math.ceil(words.length / 2)).join(' ');
    var line2 = words.slice(Math.ceil(words.length / 2)).join(' ');
    txt(ctx, line1, x + w / 2, y + 54, 16, '#fff', 'center', 800);
    if (line2) txt(ctx, line2, x + w / 2, y + 72, 16, '#fff', 'center', 800);
    txt(ctx, gust.temper + ' \u00b7 ' + gust.season, x + w - 10, y + h - 19, 12, '#aebadd', 'right', 700);
    badge(ctx, 'COST ' + gust.cost, x + 10, y + h - 32, '#c1272d', '#fff', 12);
    grain(ctx, x, y, w, h, 50, x * 3 + y);
    ctx.restore();
  }

  root.MS_ART = {
    INK: INK, CREAM: CREAM, PAPER: PAPER, RED: RED, TEAL: TEAL, ORANGE: ORANGE, GOLD: GOLD,
    rr: rr, panel: panel, txt: txt, grain: grain, badge: badge, dashedArrow: dashedArrow,
    drawHarbor: drawHarbor, drawBoat: drawBoat, drawNia: drawNia, drawTomas: drawTomas,
    suitIcon: suitIcon, drawCard: drawCard, drawGaleCard: drawGaleCard
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
