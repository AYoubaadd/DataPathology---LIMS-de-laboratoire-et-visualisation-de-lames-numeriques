/**
 * DataPathology – App Bootstrap
 */

(async function init() {
  'use strict';

  Viewer.init();
  const params = new URLSearchParams(window.location.search);
  const requestedSlideId = params.get('slideId') || 'demo-brca1';

  // Server ping
  const badge = document.getElementById('serverStatus');
  try {
    const r = await fetch('/api/slides');
    if (r.ok) { badge.textContent='● AI Ready'; badge.className='badge live'; }
    else throw new Error();
  } catch {
    badge.textContent='● Offline'; badge.className='badge error';
  }

  await UI.refreshSlideList();

  try {
    const { slides } = await API.getSlides();
    const slideIds = Array.isArray(slides) ? slides.map(slide => slide.id) : [];
    const initialSlideId =
      slideIds.includes(requestedSlideId)
        ? requestedSlideId
        : (slideIds.includes('demo-brca1') ? 'demo-brca1' : slideIds[0]);

    if (initialSlideId) UI.selectSlide(initialSlideId);
  } catch {
    UI.selectSlide('demo-brca1');
  }

  // Drag & drop
  const zone = document.getElementById('uploadZone');
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('drag'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('drag'));
  zone.addEventListener('drop', e => {
    e.preventDefault(); zone.classList.remove('drag');
    const file = e.dataTransfer.files[0];
    if (file) {
      const dt = new DataTransfer(); dt.items.add(file);
      const inp = document.getElementById('fileInput'); inp.files = dt.files;
      API.uploadFile(inp);
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.target.tagName === 'INPUT') return;
    const map = { v:'pan', V:'pan', r:'rect', R:'rect', e:'circle', E:'circle', p:'poly', P:'poly' };
    if (map[e.key]) { Viewer.setTool(map[e.key]); return; }
    if (e.key==='=' || e.key==='+') Viewer.zoom(1);
    if (e.key==='-' || e.key==='_') Viewer.zoom(-1);
    if (e.key==='0') Viewer.zoomFit();
    if (e.key==='Delete'||e.key==='Backspace') Viewer.clearAnnotations();
    if (e.key==='Escape') UI.closeReport();
    // Tab shortcuts
    if (e.key==='1') UI.switchTab('brca');
    if (e.key==='2') UI.switchTab('hrd');
    if (e.key==='3') UI.switchTab('patches');
    if (e.key==='4') UI.switchTab('annotations');
  });

  console.log('%cDataPathology v2.4.1', 'color:#2563eb;font-size:14px;font-weight:bold;');
  console.log('%c Keys: V=pan R=rect E=ellipse P=poly 0=fit ±=zoom Del=clear | 1=BRCA 2=HRD 3=Patches 4=Anno', 'color:#4a5568');
})();
