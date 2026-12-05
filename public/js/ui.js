/**
 * DataPathology – UI Controller
 * BRCA + HRD tabs, analysis pipeline, report modal, slide list.
 */

const UI = (() => {
  'use strict';

  let currentSlideId = null;
  let currentResult  = null;

  const STEPS = [
    [7,  'Loading WSI pyramid layers…'],
    [16, 'Segmenting tissue from background…'],
    [32, 'Extracting 224×224 patches…'],
    [48, 'Running ResNet-50 feature extractor…'],
    [62, 'Aggregating patch embeddings (CLAM)…'],
    [74, 'Computing BRCA mutation likelihood…'],
    [84, 'Calculating LOH / TAI / LST scores…'],
    [93, 'Estimating HRD genomic instability…'],
    [100,'Analysis complete'],
  ];

  // ─── TABS ─────────────────────────────────────────────────────
  function switchTab(id) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById('tab-'+id)?.classList.add('active');
    document.querySelector(`[data-tab="${id}"]`)?.classList.add('active');
  }

  // ─── SLIDE LIST ───────────────────────────────────────────────
  async function refreshSlideList() {
    try {
      const { slides } = await API.getSlides();
      const list = document.getElementById('fileList');
      list.innerHTML = '';
      slides.forEach(s => {
        const el = document.createElement('div');
        el.className = 'file-item' + (s.id === currentSlideId ? ' active' : '');
        el.dataset.id = s.id;
        const ext = s.name.split('.').pop().toUpperCase().slice(0,4);
        const qualHtml = s.quality
          ? `<span class="file-quality-badge ${s.quality.quality === 'bonne' ? 'good' : 'bad'}" title="${s.quality.issues.join(', ') || 'Aucun problème détecté'}">${s.quality.quality === 'bonne' ? 'bonne' : 'mauvaise'}</span>`
          : '';
        el.innerHTML = `
          <div class="file-thumb">${ext}</div>
          <div class="file-info">
            <div class="file-name" title="${s.name}">${s.name}</div>
            <div class="file-meta">${s.size} · ${s.mag} · ${s.stain}${qualHtml}</div>
          </div>
          <div class="file-status ${s.analyzed ? 'done' : 'wait'}"></div>`;
        el.addEventListener('click', () => selectSlide(s.id));
        list.appendChild(el);
      });
    } catch(e) { console.error('Slide list error:', e); }
  }

  function selectSlide(id) {
    currentSlideId = id;
    currentResult  = null;
    resetResultPanel();
    document.querySelectorAll('.file-item').forEach(el => el.classList.toggle('active', el.dataset.id === id));

    API.getSlide(id).then(({ slide }) => {
      if (!slide) return;
      // Update slide info panel
      document.getElementById('slideInfoPanel').innerHTML = `
        <div style="display:grid;grid-template-columns:auto 1fr;gap:3px 10px;font-size:10px;">
          <span style="color:var(--text3)">Scanner</span><span>${slide.scanner}</span>
          <span style="color:var(--text3)">Stain</span><span>${slide.stain}</span>
          <span style="color:var(--text3)">Mag</span><span>${slide.mag}</span>
          <span style="color:var(--text3)">Mode</span><span>${slide.viewMode || 'demo'}</span>
          ${slide.backend ? `<span style="color:var(--text3)">Backend</span><span>${slide.backend}</span>` : ''}
          ${slide.openslide?.metadata?.dimensions ? `<span style="color:var(--text3)">Level 0</span><span>${slide.openslide.metadata.dimensions.width} × ${slide.openslide.metadata.dimensions.height}</span>` : ''}
          ${slide.openslide?.metadata?.levelCount ? `<span style="color:var(--text3)">Levels</span><span>${slide.openslide.metadata.levelCount}</span>` : ''}
          ${slide.cohort ? `<span style="color:var(--text3)">Cohort</span><span style="color:var(--accent);font-weight:500">${slide.cohort}</span>` : ''}
          ${slide.institution ? `<span style="color:var(--text3)">Site</span><span>${slide.institution}</span>` : ''}
        </div>`;

      // Load into viewer
      if (slide.viewMode === 'dzi' && slide.tileUrl) {
        Viewer.loadRealSlide(slide.tileUrl, 'dzi', slide);
      } else if (slide.viewMode === 'image' && slide.imageUrl) {
        Viewer.loadRealSlide(slide.imageUrl, 'image', slide);
      } else if (slide.viewMode === 'svs-demo') {
        Viewer.loadRealSlide(slide.imageUrl || '', 'svs-demo', slide);
      } else {
        Viewer.setSlide(slide.id, slide.seed);
      }

      if (slide.result) applyResult(slide.result, slide.seed);
    }).catch(console.error);
  }

  // ─── ANALYSIS ─────────────────────────────────────────────────
  async function runAnalysis() {
    if (!currentSlideId) { toast('Select a slide first', 'error'); return; }

    const overlay  = document.getElementById('aiOverlay');
    const fill     = document.getElementById('aiProgressFill');
    const statusEl = document.getElementById('aiStatus');
    overlay.classList.add('show');

    let stepIdx = 0;
    const timer = setInterval(() => {
      if (stepIdx < STEPS.length - 1) {
        fill.style.width = STEPS[stepIdx][0]+'%';
        statusEl.textContent = STEPS[stepIdx][1];
        stepIdx++;
      }
    }, 440);

    try {
      const resp = await API.analyzeSlide(currentSlideId);
      clearInterval(timer);
      fill.style.width = '100%';
      statusEl.textContent = 'Analysis complete ✓';
      await sleep(500);
      overlay.classList.remove('show');

      if (resp.success) {
        currentResult = resp.result;
        applyResult(resp.result, Viewer.getSeed());
        await refreshSlideList();
        toast('Analysis complete');
      } else {
        toast('Analysis failed: ' + resp.error, 'error');
      }
    } catch(err) {
      clearInterval(timer);
      overlay.classList.remove('show');
      toast('Server error: ' + err.message, 'error');
    }
  }

  function applyResult(result, seed) {
    currentResult = result;
    const isMut   = result.mutated;

    // ── BRCA tab ──
    const brcaEl = document.getElementById('brcaStatus');
    brcaEl.innerHTML = `
      <div class="status-dot ${isMut?'mutated':'wildtype'}"></div>
      <span class="status-text ${isMut?'mutated':'wildtype'}">${isMut?'BRCA Mutated':'BRCA Wild-type'}</span>`;

    const pct = (result.confidence*100).toFixed(1);
    document.getElementById('brcaConfFill').style.width = pct+'%';
    document.getElementById('brcaConfFill').style.background = isMut ? 'var(--red)' : 'var(--green)';
    document.getElementById('brcaConf').textContent = pct+'%';
    document.getElementById('m-patches').textContent = result.totalPatches;
    document.getElementById('m-pos').textContent     = result.posCount;
    document.getElementById('m-neg').textContent     = result.negCount;
    document.getElementById('m-auc').textContent     = result.auc;
    document.getElementById('m-density').textContent = result.tissueStats?.meanCellDensity;
    document.getElementById('m-nuclear').textContent = result.tissueStats?.meanNuclearArea;
    document.getElementById('m-mitosis').textContent = result.tissueStats?.meanMitosisIdx;
    document.getElementById('m-posrate').textContent = (result.posRate*100).toFixed(1)+'%';

    // BRCA tab dot
    document.getElementById('dot-brca').style.background = isMut ? 'var(--red)' : 'var(--green)';

    // ── HRD tab ──
    const hrd = result.hrd;
    if (hrd) {
      const hrdPos = hrd.positive;
      const hrdEl  = document.getElementById('hrdStatus');
      hrdEl.innerHTML = `
        <div class="status-dot ${hrdPos?'hrd-pos':'hrd-neg'}"></div>
        <span class="status-text ${hrdPos?'hrd-pos':'hrd-neg'}">${hrdPos?'HRD Positive':'HRD Negative'}</span>`;

      const hrdPct = Math.min(100, (hrd.score/100)*100);
      document.getElementById('hrdConfFill').style.width    = hrdPct+'%';
      document.getElementById('hrdConfFill').style.background = hrdPos ? 'var(--purple)' : 'var(--green)';
      document.getElementById('hrdScore').textContent = hrd.score+' / 100';

      const setHRD = (id, val, cardId, pos) => {
        document.getElementById(id).textContent = val ?? '—';
        const card = document.getElementById(cardId);
        card.classList.toggle('positive', !!pos);
        card.classList.toggle('negative', !pos);
      };
      setHRD('hrd-loh', hrd.loh, 'hrd-loh-card', hrd.loh >= 11);
      setHRD('hrd-tai', hrd.tai, 'hrd-tai-card', hrd.tai >= 15);
      setHRD('hrd-lst', hrd.lst, 'hrd-lst-card', hrd.lst >= 15);

      document.getElementById('hrd-gi-score').textContent = hrd.giScore ?? '—';
      document.getElementById('hrd-tmb').textContent      = hrd.tmb    ?? '—';
      document.getElementById('hrd-cna').textContent      = hrd.cna    ?? '—';
      document.getElementById('hrd-sig3').textContent     = hrd.sig3   ?? '—';
      document.getElementById('hrdInterpretation').textContent = hrd.interpretation || '—';

      document.getElementById('dot-hrd').style.background = hrdPos ? 'var(--purple)' : 'var(--green)';
    }

    // ── Viewer ──
    Viewer.setPatches(result.patches);
    if (result.topPatches?.length) Viewer.renderPatchThumbs(result.topPatches, seed);
  }

  function resetResultPanel() {
    // BRCA
    document.getElementById('brcaStatus').innerHTML = `<div class="status-dot pending"></div><span class="status-text pending">Pending</span>`;
    document.getElementById('brcaConfFill').style.width = '0%';
    document.getElementById('brcaConf').textContent = '—';
    ['m-patches','m-pos','m-neg','m-auc','m-density','m-nuclear','m-mitosis','m-posrate'].forEach(id => document.getElementById(id).textContent = '—');
    // HRD
    document.getElementById('hrdStatus').innerHTML = `<div class="status-dot pending"></div><span class="status-text pending">Pending</span>`;
    document.getElementById('hrdConfFill').style.width = '0%';
    document.getElementById('hrdScore').textContent = '—';
    ['hrd-loh','hrd-tai','hrd-lst','hrd-gi-score','hrd-tmb','hrd-cna','hrd-sig3'].forEach(id => document.getElementById(id).textContent = '—');
    document.getElementById('hrdInterpretation').textContent = 'Run analysis to view HRD interpretation.';
    // Patches
    document.getElementById('patchesGrid').innerHTML = '<div class="empty-hint" style="grid-column:1/-1">Run analysis to view patches</div>';
    // Dots
    document.getElementById('dot-brca').style.background = 'var(--text3)';
    document.getElementById('dot-hrd').style.background  = 'var(--text3)';
    // Viewer
    Viewer.clearAnnotations();
    Viewer.updateAnnoList();
  }

  // ─── REPORT MODAL ─────────────────────────────────────────────
  function openReport() {
    const modal = document.getElementById('reportModal');
    const body  = document.getElementById('reportBody');
    if (!currentResult) {
      body.innerHTML = '<div class="empty-hint" style="padding:32px;text-align:center">Run analysis first to generate a report.</div>';
    } else {
      renderReportBody(body, currentResult);
    }
    modal.classList.add('open');
  }

  function renderReportBody(body, r) {
    const isMut = r.mutated;
    const hrd   = r.hrd;
    const hrdPos = hrd?.positive;
    const date  = new Date(r.analyzedAt || Date.now()).toLocaleString();

    body.innerHTML = `
      <div class="report-section">
        <h3>Slide Information</h3>
        <div class="report-field"><span class="key">Slide</span><span class="val">${r.slideName||'—'}</span></div>
        <div class="report-field"><span class="key">Analysis Date</span><span class="val">${date}</span></div>
        <div class="report-field"><span class="key">Analysis Time</span><span class="val">${r.analysisTime}s</span></div>
        <div class="report-field"><span class="key">Model</span><span class="val">${r.model?.name} ${r.model?.version}</span></div>
      </div>

      <div class="report-verdict">
        <div class="verdict-label">BRCA MUTATION STATUS</div>
        <div class="verdict-main" style="color:${isMut?'var(--red)':'var(--green)'}">${isMut?'BRCA1/2 MUTATED':'BRCA WILD-TYPE'}</div>
        <div class="verdict-sub">Confidence: ${(r.confidence*100).toFixed(1)}%  ·  AUC: ${r.auc}</div>
      </div>

      <div class="report-section">
        <h3>BRCA Metrics</h3>
        <div class="report-field"><span class="key">Total Patches</span><span class="val">${r.totalPatches}</span></div>
        <div class="report-field"><span class="key">BRCA+ Patches</span><span class="val" style="color:var(--red)">${r.posCount}</span></div>
        <div class="report-field"><span class="key">BRCA− Patches</span><span class="val" style="color:var(--green)">${r.negCount}</span></div>
        <div class="report-field"><span class="key">Positivity Rate</span><span class="val">${(r.posRate*100).toFixed(1)}%</span></div>
        <div class="report-field"><span class="key">Mean Cell Density</span><span class="val">${r.tissueStats?.meanCellDensity}</span></div>
        <div class="report-field"><span class="key">Mean Nuclear Area</span><span class="val">${r.tissueStats?.meanNuclearArea} µm²</span></div>
        <div class="report-field"><span class="key">Mitosis Index</span><span class="val">${r.tissueStats?.meanMitosisIdx}</span></div>
      </div>

      ${hrd ? `
      <div class="report-verdict" style="border-color:${hrdPos?'var(--purple)':'var(--green)'}20">
        <div class="verdict-label">HRD STATUS</div>
        <div class="verdict-main" style="color:${hrdPos?'var(--purple)':'var(--green)'}">${hrdPos?'HRD POSITIVE':'HRD NEGATIVE'}</div>
        <div class="verdict-sub">Score: ${hrd.score}/100  ·  LOH: ${hrd.loh}  ·  TAI: ${hrd.tai}  ·  LST: ${hrd.lst}</div>
      </div>
      <div class="report-section">
        <h3>HRD Metrics</h3>
        <div class="report-field"><span class="key">HRD Total Score</span><span class="val" style="color:${hrdPos?'var(--purple)':'var(--green)'}">${hrd.score}</span></div>
        <div class="report-field"><span class="key">LOH</span><span class="val">${hrd.loh}</span></div>
        <div class="report-field"><span class="key">TAI</span><span class="val">${hrd.tai}</span></div>
        <div class="report-field"><span class="key">LST</span><span class="val">${hrd.lst}</span></div>
        <div class="report-field"><span class="key">TMB</span><span class="val">${hrd.tmb} mut/Mb</span></div>
        <div class="report-field"><span class="key">CNA Events</span><span class="val">${hrd.cna}</span></div>
        <div class="report-field"><span class="key">COSMIC Sig. 3</span><span class="val">${hrd.sig3}%</span></div>
        <div class="report-field"><span class="key">Interpretation</span><span class="val" style="max-width:55%;text-align:right;font-size:11px;">${hrd.interpretation}</span></div>
      </div>` : ''}

      <div class="report-section">
        <h3>Annotations (${Viewer.getAnnotations().length})</h3>
        ${!Viewer.getAnnotations().length
          ? '<div class="empty-hint">No annotations.</div>'
          : Viewer.getAnnotations().map((a,i)=>`<div class="report-field"><span class="key">#${i+1} ${a.class} (${a.type})</span><span class="val" style="font-size:11px;">${fmtAnno(a)}</span></div>`).join('')}
      </div>

      <div class="report-section">
        <h3>Model</h3>
        <div class="report-field"><span class="key">Architecture</span><span class="val">${r.model?.architecture}</span></div>
        <div class="report-field"><span class="key">Patch Size</span><span class="val">${r.model?.patchSize}</span></div>
        <div class="report-field"><span class="key">Training Set</span><span class="val">${r.model?.trainingSet}</span></div>
        <div class="report-field"><span class="key">Validation AUC</span><span class="val">${r.model?.validationAUC}</span></div>
      </div>

      <div class="report-section">
        <h3>Disclaimer</h3>
        <p style="font-size:11px;color:var(--text2);line-height:1.7;">For research use only. Not intended for clinical decision-making without review by a certified pathologist.</p>
      </div>`;
  }

  function closeReport() { document.getElementById('reportModal').classList.remove('open'); }

  async function downloadPDF() {
    if (!currentSlideId || !currentResult) { toast('Run analysis first', 'error'); return; }
    const btn = document.getElementById('downloadPdfBtn');
    btn.disabled = true; btn.textContent = 'Generating…';
    toast('Generating PDF…');
    try {
      const resp = await API.generateReport(currentSlideId, Viewer.getAnnotations());
      if (resp.success) {
        const a = document.createElement('a'); a.href = resp.reportUrl; a.target = '_blank'; a.click();
        toast('PDF downloaded ✓');
      } else toast('PDF error: '+resp.error, 'error');
    } catch(err) { toast('PDF failed: '+err.message, 'error'); }
    btn.disabled = false;
    btn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7,10 12,15 17,10"/><line x1="12" y1="15" x2="12" y2="3"/></svg> Download PDF Report`;
  }

  // ─── TOAST ────────────────────────────────────────────────────
  function toast(msg, type) {
    const el = document.getElementById('toast');
    el.textContent = msg;
    el.style.borderColor  = type==='error' ? 'rgba(220,38,38,0.25)' : 'var(--border2)';
    el.style.color        = type==='error' ? 'var(--red)'           : 'var(--text2)';
    el.classList.add('show');
    setTimeout(()=>el.classList.remove('show'), 2800);
  }

  function fmtAnno(a) {
    if (a.type==='rect')    return `x:${Math.round(a.x)} y:${Math.round(a.y)} ${Math.round(a.w)}×${Math.round(a.h)}`;
    if (a.type==='ellipse') return `cx:${Math.round(a.cx)} cy:${Math.round(a.cy)}`;
    if (a.type==='poly')    return `${(a.points||[]).length} points`;
    return '—';
  }

  const sleep = ms => new Promise(r=>setTimeout(r,ms));

  return { refreshSlideList, selectSlide, runAnalysis, applyResult, switchTab, openReport, closeReport, downloadPDF, toast };
})();
