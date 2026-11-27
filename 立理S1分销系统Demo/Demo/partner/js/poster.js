// ==================== 专属推广海报 Canvas 合成工具 ====================
(function (global) {
  function drawRoundedRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawQrTechBrackets(ctx, x, y, w, h, s) {
    var arm = 22 * s;
    var r = 10 * s;
    ctx.save();
    ctx.strokeStyle = '#6290D6';
    ctx.lineWidth = 2.4 * s;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // 左上角框
    ctx.beginPath();
    ctx.moveTo(x, y + arm);
    ctx.lineTo(x, y + r);
    ctx.arcTo(x, y, x + r, y, r);
    ctx.lineTo(x + arm, y);
    ctx.stroke();

    // 右上角框
    ctx.beginPath();
    ctx.moveTo(x + w - arm, y);
    ctx.lineTo(x + w - r, y);
    ctx.arcTo(x + w, y, x + w, y + r, r);
    ctx.lineTo(x + w, y + arm);
    ctx.stroke();

    // 左下角框
    ctx.beginPath();
    ctx.moveTo(x, y + h - arm);
    ctx.lineTo(x, y + h - r);
    ctx.arcTo(x, y + h, x + r, y + h, r);
    ctx.lineTo(x + arm, y + h);
    ctx.stroke();

    // 右下角框
    ctx.beginPath();
    ctx.moveTo(x + w - arm, y + h);
    ctx.lineTo(x + w - r, y + h);
    ctx.arcTo(x + w, y + h, x + w, y + h - r, r);
    ctx.lineTo(x + w, y + h - arm);
    ctx.stroke();

    // 四边科技感小斜线装饰
    ctx.lineWidth = 1.6 * s;
    ctx.strokeStyle = '#7AA2DE';
    var offsets = [-6 * s, 0, 6 * s];
    offsets.forEach(function (off) {
      ctx.beginPath();
      ctx.moveTo(x + arm + 6 * s + off, y + 2 * s);
      ctx.lineTo(x + arm + 9 * s + off, y - 3 * s);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + w - arm - 9 * s + off, y + 2 * s);
      ctx.lineTo(x + w - arm - 6 * s + off, y - 3 * s);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + arm + 6 * s + off, y + h + 3 * s);
      ctx.lineTo(x + arm + 9 * s + off, y + h - 2 * s);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + w - arm - 9 * s + off, y + h + 3 * s);
      ctx.lineTo(x + w - arm - 6 * s + off, y + h - 2 * s);
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawStaticQrMatrix(ctx, x, y, size) {
    var N = 25;
    var cell = size / N;
    var grid = [];
    for (var r = 0; r < N; r++) {
      grid[r] = [];
      for (var c = 0; c < N; c++) {
        grid[r][c] = -1;
      }
    }

    function setFinder(fr, fc) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var rr = fr + dr, cc = fc + dc;
          if (rr < 0 || rr >= N || cc < 0 || cc >= N) continue;
          if (dr === -1 || dr === 7 || dc === -1 || dc === 7) {
            grid[rr][cc] = 0;
          } else if (dr === 0 || dr === 6 || dc === 0 || dc === 6) {
            grid[rr][cc] = 1;
          } else if (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4) {
            grid[rr][cc] = 1;
          } else {
            grid[rr][cc] = 0;
          }
        }
      }
    }

    setFinder(0, 0);
    setFinder(0, N - 7);
    setFinder(N - 7, 0);

    for (var dr = -2; dr <= 2; dr++) {
      for (var dc = -2; dc <= 2; dc++) {
        var rr = 16 + dr, cc = 16 + dc;
        grid[rr][cc] = (Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0)) ? 1 : 0;
      }
    }

    for (var i = 8; i < N - 8; i++) {
      if (grid[6][i] === -1) grid[6][i] = (i % 2 === 0) ? 1 : 0;
      if (grid[i][6] === -1) grid[i][6] = (i % 2 === 0) ? 1 : 0;
    }

    var seed = 88662026;
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (grid[r][c] === -1) {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          grid[r][c] = ((seed >>> 16) & 1);
        }
      }
    }

    ctx.save();
    ctx.fillStyle = '#0F172A';
    for (var r = 0; r < N; r++) {
      for (var c = 0; c < N; c++) {
        if (grid[r][c] === 1) {
          ctx.fillRect(
            x + c * cell,
            y + r * cell,
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
    ctx.restore();
  }

  function renderPromoPoster(refCode, targetImgId) {
    var imgEl = document.getElementById(targetImgId || 'promo-poster-img');
    if (!imgEl) return;

    var code = String(refCode || '8266');
    var bg = new Image();
    bg.onload = function () {
      var S = 2; // 2x 高清合成 (1142 x 2048)
      var W = 571 * S;
      var H = 1024 * S;
      var canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      var ctx = canvas.getContext('2d');

      ctx.drawImage(bg, 0, 0, W, H);

      var bx = 66 * S, by = 762 * S, bw = 152 * S, bh = 152 * S;
      drawQrTechBrackets(ctx, bx, by, bw, bh, S);

      var qx = 74 * S, qy = 770 * S, qw = 136 * S, qh = 136 * S;
      ctx.save();
      ctx.shadowColor = 'rgba(15, 23, 42, 0.08)';
      ctx.shadowBlur = 10 * S;
      ctx.shadowOffsetY = 2 * S;
      drawRoundedRectPath(ctx, qx, qy, qw, qh, 10 * S);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();
      ctx.restore();

      var pad = 10 * S;
      drawStaticQrMatrix(ctx, qx + pad, qy + pad, qw - pad * 2);

      ctx.save();
      ctx.fillStyle = '#12337B';
      ctx.font = '800 ' + (34 * S) + 'px "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif';
      ctx.textBaseline = 'alphabetic';
      ctx.textAlign = 'left';
      ctx.fillText(code, 376 * S, 876 * S);
      ctx.restore();

      var dataUrl = canvas.toDataURL('image/png');
      global.__promoPosterDataUrl = dataUrl;
      global.__promoPosterRefCode = code;
      imgEl.src = dataUrl;
    };
    bg.src = 'assets/poster-bg.jpg?v=3';
  }

  global.renderPromoPoster = renderPromoPoster;
})(window);
