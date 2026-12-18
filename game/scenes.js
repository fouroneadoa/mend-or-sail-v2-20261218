// Mend or Sail scenes: title, table, boss, win and loss. Screenshot scenes
// (?shot=cover|title|boss|win) render real engine states for the dossier.
(function (root) {
  'use strict';
  var E = root.MS_ENGINE, R = root.MS_RENDER, I = root.MS_INPUT;
  var canvas = document.getElementById('game');
  var ctx = canvas.getContext('2d');
  var params = new URLSearchParams(window.location.search);
  var shot = params.get('shot');
  var seed = Number(params.get('seed') || 18);

  var game = {
    state: null,
    start: function () {
      game.state = E.newVoyage(seed + Math.floor(Math.random() * 1000));
      game.redraw();
    },
    choose: function (action) {
      game.state.action = action;
      E.applyChoice(game.state, action);
      I.soundFor(game.state.screen === 'win' ? 'win' : game.state.screen === 'loss' ? 'loss' : action);
      game.redraw();
    },
    redraw: function () { drawScene(game.state); }
  };

  function drawScene(s) {
    if (shot === 'cover') R.renderCoverTable(ctx, E.sceneState('cover'));
    else if (shot === 'title') R.renderTitleScope(ctx, E.sceneState('title'));
    else if (shot === 'boss') R.renderBossTable(ctx, E.sceneState('boss'));
    else if (shot === 'win') R.renderWinLedger(ctx, E.sceneState('win'));
    else if (s.screen === 'title') R.renderTitleScope(ctx, s);
    else if (s.screen === 'win') R.renderWinLedger(ctx, s);
    else if (s.screen === 'loss') R.renderLossScreen(ctx, s);
    else if (s.harbor >= 18) {
      R.renderTable(ctx, s, {
        storm: true, headlineColor: root.MS_ART.RED,
        headline: 'MOTHER GALE \u00b7 TEAR ' + s.tears.main + ' + 4 \u00b7 PATCH OR RIP AT 20'
      });
    } else {
      var card = s.hand[s.selected] || s.hand[0];
      var p = E.previewChoices(s, card, s.intent.seam);
      R.renderTable(ctx, s, {
        headline: 'PATCH ' + p.patch.power + ' - TEAR ' + p.tear + ' = ' +
          (p.patch.spare >= 0 ? '+' : '') + p.patch.spare + ' SPARE \u00b7 OR SAIL ON',
        arrow: '+' + p.patch.power + ' COVERS ' + p.tear
      });
    }
  }

  if (shot) {
    game.state = E.sceneState(shot === 'cover' ? 'cover' : shot);
  } else {
    game.state = E.sceneState('title');
  }
  I.attachInput(canvas, game);
  drawScene(game.state);
  root.MS_GAME = game;
})(typeof globalThis !== 'undefined' ? globalThis : this);
