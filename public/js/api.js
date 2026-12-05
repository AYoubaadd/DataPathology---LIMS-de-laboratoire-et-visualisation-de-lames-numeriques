/**
 * DataPathology API Client
 */

const API = (() => {
  'use strict';

  async function getSlides()  { return (await fetch('/api/slides')).json(); }
  async function getSlide(id) { return (await fetch(`/api/slide/${id}`)).json(); }

  async function uploadFile(inputEl) {
    const file = inputEl.files[0]; if (!file) return;
    const prog  = document.getElementById('uploadProgress');
    const fill  = document.getElementById('uploadFill');
    const label = document.getElementById('uploadLabel');
    prog.style.display = 'block';
    label.textContent  = `Uploading ${file.name}...`;

    const fd = new FormData();
    fd.append('slide', file);

    try {
      const result = await new Promise((res, rej) => {
        const xhr = new XMLHttpRequest();
        xhr.open('POST', '/api/upload');
        xhr.upload.addEventListener('progress', e => {
          if (e.lengthComputable) {
            const pct = Math.round(e.loaded / e.total * 100);
            fill.style.width = pct + '%';
            label.textContent = `Uploading - ${pct}%`;
          }
        });
        xhr.addEventListener('load', () => {
          try { res(JSON.parse(xhr.responseText)); } catch (e) { rej(new Error('Invalid response')); }
        });
        xhr.addEventListener('error', () => rej(new Error('Upload failed')));
        xhr.send(fd);
      });

      fill.style.width = '100%';
      label.textContent = 'Upload complete';
      setTimeout(() => { prog.style.display = 'none'; fill.style.width = '0%'; }, 2200);

      if (result.success) {
        await UI.refreshSlideList();
        UI.selectSlide(result.slide.id);

        const q = result.quality;
        if (q) {
          const qIcon = q.quality === 'bonne' ? 'OK' : 'X';
          const qLabel = q.quality === 'bonne' ? 'Bonne qualite' : 'Mauvaise qualite';
          UI.toast(`${file.name} - ${qIcon} ${qLabel}${q.issues.length ? ' : ' + q.issues.join(', ') : ''}`);
        } else if (result.viewMode === 'dzi') {
          UI.toast('Real DZI viewer loaded - full pyramid zoom active');
        } else if (result.viewMode === 'image') {
          UI.toast(`Image loaded in viewer - ${file.name}`);
        } else {
          UI.toast(result.message || `${file.name} registered - showing metadata-driven demo`);
        }

        if (result.message) console.info(result.message);
      } else {
        UI.toast('Upload error: ' + result.error, 'error');
      }
    } catch (err) {
      label.textContent = 'Upload failed';
      UI.toast('Upload failed: ' + err.message, 'error');
    }

    inputEl.value = '';
  }

  async function analyzeSlide(id)  { return (await fetch(`/api/analyze/${id}`, { method:'POST' })).json(); }

  async function generateReport(id, annotations) {
    return (await fetch(`/api/report/${id}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ annotations }),
    })).json();
  }

  async function deleteSlide(id) { return (await fetch(`/api/slide/${id}`, { method:'DELETE' })).json(); }

  return { getSlides, getSlide, uploadFile, analyzeSlide, generateReport, deleteSlide };
})();
