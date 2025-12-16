document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('weldCanvas');
  const ctx = canvas.getContext('2d');
  const W = canvas.width; const H = canvas.height;

  // seam generator: different weld types produce different center paths
  let seam = [];
  const margin = 60;
  function generateSeam(type) {
    seam = [];
    for (let x = margin; x <= W - margin; x += 4) {
      const t = (x - margin) / (W - margin * 2);
      let y = H / 2;
      if (type === 'butt') {
        y += Math.sin(t * Math.PI * 2) * 8;
      } else if (type === 'fillet') {
        y += Math.sin(t * Math.PI * 4) * 6 + Math.cos(t * Math.PI * 2) * 4;
      } else if (type === 'lap') {
        y += (Math.sin(t * Math.PI * 6) * 6) + (Math.sin(t * Math.PI * 2) * 12);
      } else if (type === 'stitch') {
        y += (Math.sin(t * Math.PI * 2) * 4) + (Math.random()-0.5) * 4;
      }
      seam.push({x, y});
    }
  }
  generateSeam('butt');

  let mouse = {x: W/2, y: H/2, down: false};
  let weldingTrail = [];
  let progress = 0; // 0..maxProgress (higher resolution)
  const maxProgress = 1000; // increased scale
  let defects = 0; // accumulated defect score
  let finished = false;

  // mode params
  const modeSelect = document.getElementById('modeSelect');
  const modeLabel = document.getElementById('modeLabel');
  const modeHint = document.getElementById('modeHint');
  const weldTypeSelect = document.getElementById('weldType');
  const typeHint = document.getElementById('typeHint');
  let params = {tolerance:14, goodStep:4.5, badStep:0.7};

  function setMode(mode) {
    if (mode === 'speed') {
      params = {tolerance:16, goodStep:9.0, badStep:1.5};
      modeLabel.textContent = 'Скорость';
      modeHint.textContent = 'Быстрое наплавление, но качество страдает.';
    } else if (mode === 'precision') {
      params = {tolerance:10, goodStep:2.8, badStep:0.4};
      modeLabel.textContent = 'Точность';
      modeHint.textContent = 'Медленнее, но высокое качество при точной работе.';
    } else {
      params = {tolerance:14, goodStep:4.5, badStep:0.7};
      modeLabel.textContent = 'Стандарт';
      modeHint.textContent = 'Стандарт: баланс скорости и качества.';
    }
  }
  modeSelect.addEventListener('change', () => setMode(modeSelect.value));
  setMode(modeSelect ? modeSelect.value : 'standard');
  // weld type handler
  weldTypeSelect.addEventListener('change', () => {
    const t = weldTypeSelect.value;
    // change seam and difficulty (tolerance modifier)
    generateSeam(t);
    if (t === 'butt') { params.tolerance = 14; typeHint.textContent = 'Прямой — обычный шов.'; }
    else if (t === 'fillet') { params.tolerance = 12; typeHint.textContent = 'Угловой — чуть сложнее.'; }
    else if (t === 'lap') { params.tolerance = 10; typeHint.textContent = 'Нахлесточный — более волнистый.'; }
    else if (t === 'stitch') { params.tolerance = 9; typeHint.textContent = 'Точечный — требовательный к точности.'; }
    reset();
  });

  const progressEl = document.getElementById('progress');
  const qualityEl = document.getElementById('quality');
  const restartBtn = document.getElementById('restartBtn');

  function reset() {
    weldingTrail = [];
    progress = 0;
    defects = 0;
    finished = false;
    progressEl.textContent = '0%';
    qualityEl.textContent = '—';
  }

  function distanceToSeam(px, py) {
    let best = Infinity;
    for (let i = 0; i < seam.length; i++) {
      const p = seam[i];
      const dx = px - p.x; const dy = py - p.y;
      const d = Math.hypot(dx, dy);
      if (d < best) best = d;
    }
    return best;
  }

  function update() {
    if (mouse.down && !finished) {
      const d = distanceToSeam(mouse.x, mouse.y);
      const tolerance = params.tolerance;
      // progress increments scaled for higher-resolution maxProgress
      if (d <= tolerance) {
        progress = Math.min(maxProgress, progress + params.goodStep);
        weldingTrail.push({x: mouse.x, y: mouse.y, good: true});
      } else {
        progress = Math.min(maxProgress, progress + params.badStep);
        // defects accumulate proportional to how far off the seam
        defects += Math.max(0, (d - tolerance) * 0.02);
        weldingTrail.push({x: mouse.x, y: mouse.y, good: false});
      }
      if (progress >= maxProgress) {
        progress = maxProgress; finished = true;
        // quality: higher defects reduce quality, clamp 0..maxProgress
        const qualityRaw = Math.max(0, maxProgress - Math.round(defects * 10));
        const qualityPercent = Math.round((qualityRaw / maxProgress) * 100);
        qualityEl.textContent = qualityPercent + '%';
        document.getElementById('qualityBarFill').style.width = qualityPercent + '%';
      }
      const progressPercent = Math.round((progress / maxProgress) * 100);
      progressEl.textContent = progressPercent + '%';
      document.getElementById('progressBarFill').style.width = progressPercent + '%';
    }
  }

  function draw() {
    ctx.clearRect(0,0,W,H);

    // draw seam
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#ddd';
    ctx.beginPath();
    for (let i = 0; i < seam.length; i++) {
      const p = seam[i];
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // draw ideal center (thin)
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#bbb';
    ctx.beginPath();
    for (let i = 0; i < seam.length; i++) {
      const p = seam[i];
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // draw welding trail
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    for (let i = 1; i < weldingTrail.length; i++) {
      const a = weldingTrail[i-1];
      const b = weldingTrail[i];
      ctx.beginPath();
      ctx.strokeStyle = b.good ? '#ffb347' : 'rgba(200,80,80,0.9)';
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    // draw seam centerline with thinner stroke and marker frequency depending on type
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    for (let i = 0; i < seam.length; i++) {
      const p = seam[i];
      if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
    }
    ctx.stroke();

    // cursor
    ctx.beginPath();
    ctx.fillStyle = mouse.down ? '#ff6' : '#fff';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.arc(mouse.x, mouse.y, 8, 0, Math.PI*2);
    ctx.fill(); ctx.stroke();
  }

  function loop() {
    update();
    draw();
    requestAnimationFrame(loop);
  }

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouse.x = e.clientX - rect.left;
    mouse.y = e.clientY - rect.top;
  });
  canvas.addEventListener('mousedown', () => { mouse.down = true; });
  window.addEventListener('mouseup', () => { mouse.down = false; });

  restartBtn.addEventListener('click', () => { reset(); });

  reset();
  loop();
});
