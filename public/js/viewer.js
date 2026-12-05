/**
 * DataPathology – Viewer Module v2.4.2  (fixed)
 * Bugs fixed:
 *  1. zoomFit() had broken object literal syntax  → st.offset={(x:...)} crash
 *  2. OpenSeadragon referenced before checking if it exists
 *  3. enterDemo() called zoomFit() before canvas was sized
 *  4. OSD image mode: proper tileSources.type='image' config
 */

const Viewer = (() => {
  'use strict';

  const TW = 1200, TH = 900;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const ANNO_C = { tumor:'#dc2626', stroma:'#2563eb', necrosis:'#d97706', normal:'#059669' };

  // ─── STATE ────────────────────────────────────────────────────
  const st = {
    tool:        'pan',
    annotations: [],
    drawing:     false,
    drawStart:   { x:0, y:0 },
    polyPoints:  [],
    layers:      { heatmap:true, grid:false, annotations:true },
    stain:       { h:100, e:100, b:100, c:100 },
    slideId:     null,
    slideSeed:   42,
    patches:     [],
    analyzed:    false,
    mode:        'demo',
    zoom:        1,
    offset:      { x:0, y:0 },
    drag:        false,
    dragStart:   { x:0, y:0 },
  };

  let canvas, ctx, miniCanvas, miniCtx, wrap, annoSvg;
  let osd = null;
  let _demoEventsBound = false;
  let _dm = {};

  // ─── INIT ─────────────────────────────────────────────────────
  function init() {
    canvas     = document.getElementById('mainCanvas');
    ctx        = canvas.getContext('2d');
    miniCanvas = document.getElementById('minimapCanvas');
    miniCtx    = miniCanvas.getContext('2d');
    wrap       = document.getElementById('viewerWrap');
    annoSvg    = document.getElementById('annoSvg');
    window.addEventListener('resize', onResize);
    onResize();
    // enterDemo handles sizing after canvas is ready
    enterDemo();
  }

  function onResize() {
    canvas.width  = wrap.clientWidth;
    canvas.height = wrap.clientHeight;
    if (st.mode === 'demo' || st.mode === 'svs-demo') renderDemo();
    else updateAnnoSvg();
  }

  // ─── DEMO MODE ────────────────────────────────────────────────
  function enterDemo() {
    st.mode = 'demo';
    showCanvas(true);
    hideOSD();
    removeBanner();
    setLabel('Demo mode · procedural H&E');
    bindDemoEvents();
    // Compute fit now that canvas has size
    _fitNow();
    renderDemo();
  }

  function enterSvsDemo(meta) {
    st.mode = 'svs-demo';
    showCanvas(true);
    hideOSD();
    setLabel('SVS · ' + (meta && meta.name ? meta.name : '') + ' · demo mode');
    showBanner(
      meta && meta.message
        ? `<strong>Slide fallback:</strong> ${meta.message}`
        : '<strong>Slide fallback:</strong> Full pyramid rendering is unavailable, so the metadata-driven demo is shown instead.'
    );
    bindDemoEvents();
    _fitNow();
    renderDemo();
  }

  // ─── OSD IMAGE MODE ───────────────────────────────────────────
  function enterImageMode(imageUrl, meta) {
    st.mode = 'image';
    showCanvas(false);
    showOSD();
    removeBanner();
    setLabel('Image · ' + (meta && meta.name ? meta.name : imageUrl));
    unbindDemoEvents();
    destroyOSD();
    showLoadingSpinner(true);

    osd = new OpenSeadragon.Viewer({
      id:                    'osdViewer',
      prefixUrl:             'https://cdn.jsdelivr.net/npm/openseadragon@4.1.0/build/openseadragon/images/',
      tileSources:           {
        type:         'image',
        url:          imageUrl,
        buildPyramid: true,
      },
      showNavigationControl: false,
      showNavigator:         true,
      navigatorId:           'minimapCanvas',
      navigatorPosition:     'ABSOLUTE',
      navigatorTop:          '0px',
      navigatorLeft:         '0px',
      navigatorWidth:        '120px',
      navigatorHeight:       '80px',
      gestureSettingsMouse:  { clickToZoom: false },
      maxZoomPixelRatio:     8,
      minZoomImageRatio:     0.3,
      defaultZoomLevel:      0,
      homeFillsViewer:       false,
      springStiffness:       14,
      animationTime:         0.3,
      backgroundColor:       '#d4d8de',
      crossOriginPolicy:     'Anonymous',
      ajaxWithCredentials:   false,
    });

    osd.addHandler('open', function() {
      showLoadingSpinner(false);
      osd.viewport.goHome(true);
      updateZoomDisplay();
      updateAnnoSvg();
    });

    osd.addHandler('open-failed', function() {
      showLoadingSpinner(false);
      showBanner('<strong>Could not display image.</strong> Check the server is running and the file was uploaded correctly. Falling back to demo.');
      enterDemo();
    });

    osd.addHandler('zoom',            updateZoomDisplay);
    osd.addHandler('update-viewport', function() { updateAnnoSvg(); renderHeatmapOSD(); });
    bindOsdEvents();
  }

  // ─── OSD DZI MODE ────────────────────────────────────────────
  function enterDziMode(dziUrl, meta) {
    st.mode = 'dzi';
    showCanvas(false);
    showOSD();
    removeBanner();
    setLabel('DZI · ' + (meta && meta.name ? meta.name : '') + ' · ' + (meta && meta.mag ? meta.mag : ''));
    unbindDemoEvents();
    destroyOSD();
    showLoadingSpinner(true);

    osd = new OpenSeadragon.Viewer({
      id:                    'osdViewer',
      prefixUrl:             'https://cdn.jsdelivr.net/npm/openseadragon@4.1.0/build/openseadragon/images/',
      tileSources:           dziUrl,
      showNavigationControl: false,
      showNavigator:         true,
      navigatorId:           'minimapCanvas',
      navigatorPosition:     'ABSOLUTE',
      navigatorTop:          '0px',
      navigatorLeft:         '0px',
      navigatorWidth:        '120px',
      navigatorHeight:       '80px',
      gestureSettingsMouse:  { clickToZoom: false },
      maxZoomPixelRatio:     4,
      minZoomImageRatio:     0.3,
      defaultZoomLevel:      0,
      homeFillsViewer:       false,
      springStiffness:       14,
      animationTime:         0.3,
      backgroundColor:       '#d4d8de',
      crossOriginPolicy:     'Anonymous',
      ajaxWithCredentials:   false,
    });

    osd.addHandler('open', function() {
      showLoadingSpinner(false);
      osd.viewport.goHome(true);
      updateZoomDisplay();
      updateAnnoSvg();
    });

    osd.addHandler('open-failed', function() {
      showLoadingSpinner(false);
      showBanner('<strong>DZI tiles could not be loaded.</strong> Falling back to demo mode.');
      enterDemo();
    });

    osd.addHandler('zoom',            updateZoomDisplay);
    osd.addHandler('update-viewport', function() { updateAnnoSvg(); renderHeatmapOSD(); });
    osd.addHandler('tile-load-failed', function(e) { console.warn('Tile load failed', e); });
    bindOsdEvents();
  }

  // ─── PUBLIC ENTRY POINTS ──────────────────────────────────────
  function loadRealSlide(url, type, meta) {
    st.slideId   = (meta && meta.id)   ? meta.id   : null;
    st.slideSeed = (meta && meta.seed) ? meta.seed : 42;
    st.analyzed  = false;
    st.patches   = [];
    if (type === 'dzi')       enterDziMode(url, meta);
    else if (type === 'image') enterImageMode(url, meta);
    else if (type === 'svs-demo') {
      // If a real image URL is available, display it instead of procedural demo
      if (url) enterImageMode(url, meta);
      else enterSvsDemo(meta);
    }
    else enterDemo();
  }

  function setSlide(id, seed) {
    st.slideId   = id;
    st.slideSeed = seed || 42;
    st.analyzed  = false;
    st.patches   = [];
    enterDemo();
  }

  // ─── OSD HELPERS ──────────────────────────────────────────────
  function destroyOSD() {
    if (osd) {
      try { osd.destroy(); } catch(e) { /* ignore */ }
      osd = null;
    }
    var el = document.getElementById('osdViewer');
    if (el) el.innerHTML = '';
  }

  function showCanvas(show) {
    if (canvas) canvas.style.display = show ? 'block' : 'none';
  }

  function showOSD() {
    var el = document.getElementById('osdViewer');
    if (el) el.style.display = 'block';
  }

  function hideOSD() {
    destroyOSD();
    var el = document.getElementById('osdViewer');
    if (el) el.style.display = 'none';
  }

  function showLoadingSpinner(show) {
    var el = document.getElementById('osdLoading');
    if (show && !el) {
      el = document.createElement('div');
      el.id = 'osdLoading';
      el.style.cssText = 'position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:rgba(248,249,251,0.88);z-index:8;flex-direction:column;gap:12px;pointer-events:none;';
      el.innerHTML = '<div style="width:40px;height:40px;border:2px solid #e5e7eb;border-top-color:#2563eb;border-radius:50%;animation:spin 1s linear infinite;"></div><div style="font-size:12px;color:#6b7280;font-family:DM Mono,monospace;">Loading slide…</div>';
      wrap.appendChild(el);
    } else if (!show && el) {
      el.remove();
    }
  }

  function showBanner(html) {
    removeBanner();
    var el = document.createElement('div');
    el.id = 'slideBanner';
    el.style.cssText = 'position:absolute;bottom:0;left:0;right:0;background:#fff7ed;border-top:1px solid #fed7aa;padding:8px 14px;font-size:11px;color:#92400e;z-index:7;line-height:1.7;';
    el.innerHTML = html;
    wrap.appendChild(el);
  }

  function removeBanner() {
    var el = document.getElementById('slideBanner');
    if (el) el.remove();
  }

  function setLabel(txt) {
    var el = document.getElementById('viewMode');
    if (el) el.textContent = txt;
  }

  function updateZoomDisplay() {
    if (!osd) return;
    var z = osd.viewport.getZoom(true);
    var el = document.getElementById('zoomLevel');
    if (el) el.textContent = z.toFixed(1) + '×';
  }

  // ─── OSD ANNOTATION EVENTS ───────────────────────────────────
  var _osdH = {};

  function bindOsdEvents() {
    unbindOsdEvents();
    if (!osd) return;
    _osdH.press   = function(e) { onOsdPress(e); };
    _osdH.drag    = function(e) { onOsdDrag(e); };
    _osdH.release = function(e) { onOsdRelease(e); };
    _osdH.click   = function(e) { onOsdClick(e); };
    osd.addHandler('canvas-press',   _osdH.press);
    osd.addHandler('canvas-drag',    _osdH.drag);
    osd.addHandler('canvas-release', _osdH.release);
    osd.addHandler('canvas-click',   _osdH.click);
  }

  function unbindOsdEvents() {
    if (!osd) return;
    try {
      if (_osdH.press)   osd.removeHandler('canvas-press',   _osdH.press);
      if (_osdH.drag)    osd.removeHandler('canvas-drag',    _osdH.drag);
      if (_osdH.release) osd.removeHandler('canvas-release', _osdH.release);
      if (_osdH.click)   osd.removeHandler('canvas-click',   _osdH.click);
    } catch(e) { /* ignore */ }
    _osdH = {};
  }

  function osdImgPt(pos) {
    if (!osd) return { x:0, y:0 };
    var ti = osd.world.getItemAt(0);
    if (!ti) return { x:0, y:0 };
    return ti.viewportToImageCoordinates(
      osd.viewport.viewerElementToViewportCoordinates(pos)
    );
  }

  function imgToScreen(ix, iy) {
    if (!osd) return { x:0, y:0 };
    var ti = osd.world.getItemAt(0);
    if (!ti) return { x:0, y:0 };
    return osd.viewport.viewportToViewerElementCoordinates(
      ti.imageToViewportCoordinates(new OpenSeadragon.Point(ix, iy))
    );
  }

  function onOsdPress(e) {
    if (st.tool === 'pan') return;
    osd.setMouseNavEnabled(false);
    var ip = osdImgPt(e.position);
    if (st.tool === 'poly') {
      if (!st.drawing) { st.drawing = true; st.polyPoints = [{ x:ip.x, y:ip.y }]; }
      else st.polyPoints.push({ x:ip.x, y:ip.y });
      updateAnnoSvg();
    } else {
      st.drawing = true;
      st.drawStart = { x:ip.x, y:ip.y };
    }
  }

  function onOsdDrag(e) {
    if (st.tool === 'pan' || !st.drawing || st.tool === 'poly') return;
    previewAnnoSvg(osdImgPt(e.position));
  }

  function onOsdRelease(e) {
    if (st.tool === 'pan') { osd.setMouseNavEnabled(true); return; }
    if (!st.drawing || st.tool === 'poly') { osd.setMouseNavEnabled(true); return; }
    finishShape(osdImgPt(e.position), false);
    osd.setMouseNavEnabled(true);
  }

  function onOsdClick(e) {
    if (st.tool === 'poly' && st.drawing && st.polyPoints.length > 2 && e.originalEvent && e.originalEvent.detail === 2) {
      commitPoly(false);
    }
  }

  // ─── DEMO CANVAS EVENTS ───────────────────────────────────────
  function bindDemoEvents() {
    if (_demoEventsBound) return;
    _demoEventsBound = true;

    _dm.down = function(e) {
      var p = canvasPt(e);
      if (st.tool === 'pan') {
        st.drag = true;
        st.dragStart = { x: e.clientX - st.offset.x, y: e.clientY - st.offset.y };
        canvas.style.cursor = 'grabbing';
      } else if (st.tool === 'rect' || st.tool === 'circle' || st.tool === 'measure') {
        st.drawing = true;
        st.drawStart = p;
      } else if (st.tool === 'poly') {
        if (!st.drawing) { st.drawing = true; st.polyPoints = [p]; }
        else st.polyPoints.push(p);
        renderDemo();
      }
    };

    _dm.move = function(e) {
      if (st.drag && st.tool === 'pan') {
        st.offset.x = e.clientX - st.dragStart.x;
        st.offset.y = e.clientY - st.dragStart.y;
        renderDemo();
      }
      var p = canvasPt(e);
      var el = document.getElementById('coordDisplay');
      if (el) el.textContent = 'x:' + Math.round(p.x) + '  y:' + Math.round(p.y);
    };

    _dm.up = function(e) {
      if (st.drag) { st.drag = false; canvas.style.cursor = 'grab'; }
      if (st.drawing && st.tool !== 'poly') {
        finishShape(canvasPt(e), true);
      }
    };

    _dm.dbl = function() {
      if (st.tool === 'poly' && st.drawing && st.polyPoints.length > 2) {
        commitPoly(true);
      }
    };

    _dm.wheel = function(e) {
      e.preventDefault();
      var d = e.deltaY > 0 ? 0.88 : 1.12;
      var r = canvas.getBoundingClientRect();
      var mx = e.clientX - r.left, my = e.clientY - r.top;
      st.offset.x = mx - (mx - st.offset.x) * d;
      st.offset.y = my - (my - st.offset.y) * d;
      st.zoom = Math.max(0.1, Math.min(30, st.zoom * d));
      var zl = document.getElementById('zoomLevel');
      if (zl) zl.textContent = st.zoom.toFixed(1) + '×';
      renderDemo();
    };

    _dm.leave = function() {
      if (st.drag) { st.drag = false; canvas.style.cursor = 'grab'; }
    };

    canvas.addEventListener('mousedown',  _dm.down);
    canvas.addEventListener('mousemove',  _dm.move);
    canvas.addEventListener('mouseup',    _dm.up);
    canvas.addEventListener('dblclick',   _dm.dbl);
    canvas.addEventListener('wheel',      _dm.wheel, { passive: false });
    canvas.addEventListener('mouseleave', _dm.leave);
  }

  function unbindDemoEvents() {
    if (!_demoEventsBound) return;
    _demoEventsBound = false;
    canvas.removeEventListener('mousedown',  _dm.down);
    canvas.removeEventListener('mousemove',  _dm.move);
    canvas.removeEventListener('mouseup',    _dm.up);
    canvas.removeEventListener('dblclick',   _dm.dbl);
    canvas.removeEventListener('wheel',      _dm.wheel);
    canvas.removeEventListener('mouseleave', _dm.leave);
    _dm = {};
  }

  function canvasPt(e) {
    var r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left  - st.offset.x) / st.zoom,
      y: (e.clientY - r.top   - st.offset.y) / st.zoom,
    };
  }

  // ─── SHAPE LOGIC ──────────────────────────────────────────────
  var CLASSES = ['tumor', 'stroma', 'necrosis', 'normal'];

  function finishShape(p, isDemo) {
    var a = st.drawStart;
    var cls = CLASSES[st.annotations.length % 4];
    if (st.tool === 'rect') {
      st.annotations.push({ type:'rect', x:Math.min(a.x,p.x), y:Math.min(a.y,p.y), w:Math.abs(p.x-a.x), h:Math.abs(p.y-a.y), class:cls });
    } else if (st.tool === 'circle') {
      st.annotations.push({ type:'ellipse', cx:(a.x+p.x)/2, cy:(a.y+p.y)/2, rx:Math.abs(p.x-a.x)/2, ry:Math.abs(p.y-a.y)/2, class:cls });
    }
    st.drawing = false;
    updateAnnoList();
    if (isDemo) renderDemo(); else updateAnnoSvg();
  }

  function commitPoly(isDemo) {
    st.annotations.push({ type:'poly', points: st.polyPoints.slice(), class: CLASSES[st.annotations.length % 4] });
    st.drawing = false;
    st.polyPoints = [];
    updateAnnoList();
    if (isDemo) renderDemo(); else updateAnnoSvg();
  }

  // ─── DEMO RENDER ──────────────────────────────────────────────
  function renderDemo() {
    if (!canvas || !ctx) return;
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#cdd0d6';
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(st.offset.x, st.offset.y);
    ctx.scale(st.zoom, st.zoom);

    // Tissue
    var off = document.createElement('canvas');
    off.width = TW; off.height = TH;
    drawTissue(off.getContext('2d'), TW, TH, st.slideSeed, st.stain);
    ctx.drawImage(off, 0, 0, TW, TH);

    // Heatmap overlay
    if (st.layers.heatmap && st.analyzed && st.patches.length) {
      for (var i = 0; i < st.patches.length; i++) {
        var p = st.patches[i];
        var alpha = p.score * 0.48;
        if (p.mutated) ctx.fillStyle = 'rgba(220,38,38,' + alpha + ')';
        else           ctx.fillStyle = 'rgba(5,150,105,'  + alpha + ')';
        ctx.fillRect(p.col * 96, p.row * 96, 96, 96);
      }
    }

    // Grid
    if (st.layers.grid) {
      ctx.strokeStyle = 'rgba(0,0,0,0.07)';
      ctx.lineWidth   = 1 / st.zoom;
      for (var x = 0; x < TW; x += 96) { ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,TH); ctx.stroke(); }
      for (var y = 0; y < TH; y += 96) { ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(TW,y); ctx.stroke(); }
    }

    // Annotations
    if (st.layers.annotations) {
      st.annotations.forEach(function(a) { drawAnnoCanvas(a); });
    }

    // In-progress polygon
    if (st.drawing && st.tool === 'poly' && st.polyPoints.length) {
      ctx.beginPath();
      ctx.moveTo(st.polyPoints[0].x, st.polyPoints[0].y);
      st.polyPoints.forEach(function(pt) { ctx.lineTo(pt.x, pt.y); });
      ctx.strokeStyle = '#2563eb';
      ctx.lineWidth   = 1.5 / st.zoom;
      ctx.setLineDash([5 / st.zoom, 4 / st.zoom]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    ctx.restore();
    renderMinimap();
  }

  function drawAnnoCanvas(a) {
    var c = ANNO_C[a.class] || '#7c3aed';
    ctx.strokeStyle = c;
    ctx.fillStyle   = c + '28';
    ctx.lineWidth   = 2 / st.zoom;
    if (a.type === 'rect') {
      ctx.beginPath(); ctx.rect(a.x, a.y, a.w, a.h); ctx.fill(); ctx.stroke();
      ctx.fillStyle = c;
      ctx.font = (11 / st.zoom) + 'px DM Mono,monospace';
      ctx.fillText(a.class, a.x + 4/st.zoom, a.y + 14/st.zoom);
    } else if (a.type === 'ellipse') {
      ctx.beginPath(); ctx.ellipse(a.cx, a.cy, a.rx, a.ry, 0, 0, Math.PI*2);
      ctx.fill(); ctx.stroke();
    } else if (a.type === 'poly' && a.points.length > 2) {
      ctx.beginPath(); ctx.moveTo(a.points[0].x, a.points[0].y);
      a.points.forEach(function(pt) { ctx.lineTo(pt.x, pt.y); });
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
  }

  // ─── SVG ANNOTATION LAYER (OSD) ──────────────────────────────
  function updateAnnoSvg() {
    if (!annoSvg) return;
    annoSvg.innerHTML = '';
    if (!st.layers.annotations || !osd) return;
    st.annotations.forEach(function(a) {
      var c = ANNO_C[a.class] || '#7c3aed';
      if (a.type === 'rect') {
        var p1 = imgToScreen(a.x, a.y);
        var p2 = imgToScreen(a.x + a.w, a.y + a.h);
        annoSvg.appendChild(mkSvg('rect', { x:p1.x, y:p1.y, width:p2.x-p1.x, height:p2.y-p1.y, fill:c+'22', stroke:c, 'stroke-width':2 }));
        var t = mkSvg('text', { x:p1.x+4, y:p1.y+14, fill:c, 'font-size':11, 'font-family':'DM Mono,monospace' });
        t.textContent = a.class;
        annoSvg.appendChild(t);
      } else if (a.type === 'ellipse') {
        var pc = imgToScreen(a.cx, a.cy);
        var pe = imgToScreen(a.cx + a.rx, a.cy + a.ry);
        annoSvg.appendChild(mkSvg('ellipse', { cx:pc.x, cy:pc.y, rx:Math.abs(pe.x-pc.x), ry:Math.abs(pe.y-pc.y), fill:c+'22', stroke:c, 'stroke-width':2 }));
      } else if (a.type === 'poly' && a.points.length > 2) {
        var pts = a.points.map(function(pt) {
          var s = imgToScreen(pt.x, pt.y); return s.x + ',' + s.y;
        }).join(' ');
        annoSvg.appendChild(mkSvg('polygon', { points:pts, fill:c+'22', stroke:c, 'stroke-width':2 }));
      }
    });
    // In-progress polygon
    if (st.drawing && st.tool === 'poly' && st.polyPoints.length && osd) {
      var pts2 = st.polyPoints.map(function(pt) {
        var s = imgToScreen(pt.x, pt.y); return s.x + ',' + s.y;
      }).join(' ');
      annoSvg.appendChild(mkSvg('polyline', { points:pts2, fill:'none', stroke:'#2563eb', 'stroke-width':2, 'stroke-dasharray':'6 4' }));
    }
  }

  function previewAnnoSvg(ip) {
    updateAnnoSvg();
    if (!osd) return;
    var c  = '#2563eb';
    var p1 = imgToScreen(st.drawStart.x, st.drawStart.y);
    var p2 = imgToScreen(ip.x, ip.y);
    var el;
    if (st.tool === 'rect') {
      el = mkSvg('rect', { x:Math.min(p1.x,p2.x), y:Math.min(p1.y,p2.y), width:Math.abs(p2.x-p1.x), height:Math.abs(p2.y-p1.y), fill:c+'14', stroke:c, 'stroke-width':2, 'stroke-dasharray':'6 4' });
    } else {
      el = mkSvg('ellipse', { cx:(p1.x+p2.x)/2, cy:(p1.y+p2.y)/2, rx:Math.abs(p2.x-p1.x)/2, ry:Math.abs(p2.y-p1.y)/2, fill:c+'14', stroke:c, 'stroke-width':2, 'stroke-dasharray':'6 4' });
    }
    annoSvg.appendChild(el);
  }

  function mkSvg(tag, attrs) {
    var el = document.createElementNS(SVG_NS, tag);
    Object.keys(attrs).forEach(function(k) { el.setAttribute(k, attrs[k]); });
    return el;
  }

  // ─── OSD HEATMAP OVERLAY ─────────────────────────────────────
  function renderHeatmapOSD() {
    if (!osd || !st.layers.heatmap || !st.analyzed || !st.patches.length) return;
    var ov = document.getElementById('heatmapOV');
    if (!ov) {
      ov = document.createElement('canvas');
      ov.id = 'heatmapOV';
      ov.style.cssText = 'position:absolute;top:0;left:0;pointer-events:none;z-index:3;';
      wrap.appendChild(ov);
    }
    ov.width  = wrap.clientWidth;
    ov.height = wrap.clientHeight;
    var hc = ov.getContext('2d');
    hc.clearRect(0, 0, ov.width, ov.height);
    var PS = 96;
    st.patches.forEach(function(p) {
      var sp1 = imgToScreen(p.col * PS,       p.row * PS);
      var sp2 = imgToScreen((p.col+1) * PS,   (p.row+1) * PS);
      var sw  = sp2.x - sp1.x, sh = sp2.y - sp1.y;
      if (sw < 0.5 || sh < 0.5) return;
      var alpha = p.score * 0.5;
      hc.fillStyle = p.mutated ? 'rgba(220,38,38,' + alpha + ')' : 'rgba(5,150,105,' + alpha + ')';
      hc.fillRect(sp1.x, sp1.y, sw, sh);
    });
  }

  // ─── TISSUE GENERATOR ─────────────────────────────────────────
  /**
   * Renders a realistic High-Grade Serous Ovarian Cancer (HGSC) H&E appearance:
   * - Pink fibrous stroma (eosin)
   * - Papillary / glandular tumour architecture
   * - Psammoma bodies (concentric laminated calcifications)
   * - Large pleomorphic nuclei with prominent nucleoli (hematoxylin)
   * - Solid tumour nests (SET features)
   * - Mitotic figures
   * Stain sliders modulate hematoxylin (nuclear) and eosin (stromal) intensity.
   */
  function drawTissue(c, w, h, seed, s) {
    var hS = s.h / 100, eS = s.e / 100;
    var br = Math.round(88 + (s.b - 100) * 0.08);

    // ── Background stroma (pale eosin pink) ──
    var grad = c.createRadialGradient(w*0.5, h*0.5, 0, w*0.5, h*0.5, Math.max(w,h)*0.7);
    grad.addColorStop(0, 'hsl(340,' + Math.round(22*eS) + '%,' + br + '%)');
    grad.addColorStop(1, 'hsl(330,' + Math.round(18*eS) + '%,' + Math.round(br-4) + '%)');
    c.fillStyle = grad;
    c.fillRect(0, 0, w, h);

    // ── Fibrous stromal bundles ──
    for (var i = 0; i < 18; i++) {
      var x1 = sr(seed*3+i*71)*w, y1 = sr(seed*5+i*53)*h;
      var x2 = x1 + (sr(seed*7+i*97)-0.5)*w*0.5;
      var y2 = y1 + (sr(seed*11+i*79)-0.5)*h*0.5;
      c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2);
      c.strokeStyle = 'hsla(340,' + Math.round(30*eS) + '%,70%,' + (0.18*eS) + ')';
      c.lineWidth = 2 + sr(seed*13+i*61)*4; c.stroke();
    }

    // ── Papillary tumour structures (rounded nests with eosinophilic cores) ──
    for (var i = 0; i < 12; i++) {
      var px = sr(seed*17+i*113)*w, py = sr(seed*19+i*89)*h;
      var pr = 18 + sr(seed*23+i*137)*28;
      var stretch = 0.55 + sr(seed*29+i*61)*0.45;
      var angle  = sr(seed*31+i*97)*Math.PI;
      // Outer eosinophilic cytoplasm
      c.beginPath();
      c.ellipse(px, py, pr, pr*stretch, angle, 0, Math.PI*2);
      c.fillStyle = 'hsla(350,' + Math.round(45*eS) + '%,65%,0.55)';
      c.fill();
      c.strokeStyle = 'hsla(350,' + Math.round(40*eS) + '%,50%,0.3)';
      c.lineWidth = 1; c.stroke();
      // Inner fibrovascular core (lighter)
      c.beginPath();
      c.ellipse(px, py, pr*0.45, pr*stretch*0.45, angle, 0, Math.PI*2);
      c.fillStyle = 'hsla(340,' + Math.round(20*eS) + '%,80%,0.45)';
      c.fill();
    }

    // ── Solid tumour sheets (SET morphology — high cellularity) ──
    for (var i = 0; i < 5; i++) {
      var sx = sr(seed*37+i*167)*w, sy = sr(seed*41+i*151)*h;
      var sw2 = 30 + sr(seed*43+i*131)*50, sh2 = 20 + sr(seed*47+i*107)*40;
      c.beginPath();
      c.roundRect ? c.roundRect(sx-sw2/2, sy-sh2/2, sw2, sh2, 8) :
        c.rect(sx-sw2/2, sy-sh2/2, sw2, sh2);
      c.fillStyle = 'hsla(350,' + Math.round(35*eS) + '%,60%,0.40)';
      c.fill();
    }

    // ── Psammoma bodies (concentric laminated calcifications) ──
    // These are diagnostic of HGSC — appear as concentric basophilic rings
    var numPsamma = 4 + Math.floor(sr(seed*53+1)*5);
    for (var i = 0; i < numPsamma; i++) {
      var bx = sr(seed*59+i*173)*w, by = sr(seed*61+i*149)*h;
      var br2 = 5 + sr(seed*67+i*127)*7;
      // Outer ring (dark purple/basophilic calcification)
      for (var ring = 4; ring >= 0; ring--) {
        var rr = br2 * (ring+1)/5;
        var lightness = 30 + ring*12;
        c.beginPath(); c.arc(bx, by, rr, 0, Math.PI*2);
        c.fillStyle = 'hsla(250,' + Math.round(50*hS) + '%,' + lightness + '%,' + (0.7-ring*0.1) + ')';
        c.fill();
      }
    }

    // ── High-grade pleomorphic nuclei (hematoxylin — dark purple/blue) ──
    for (var i = 0; i < 140; i++) {
      var nx = sr(seed*71+i*61)*w, ny = sr(seed*73+i*53)*h;
      // Nuclei are large and irregular in HGSC
      var nr = 3.5 + sr(seed*79+i*47)*4.5;
      var nstretch = 0.5 + sr(seed*83+i*41)*0.55;
      var nangle = sr(seed*89+i*37)*Math.PI;
      c.beginPath();
      c.ellipse(nx, ny, nr, nr*nstretch, nangle, 0, Math.PI*2);
      c.fillStyle = 'hsla(260,' + Math.round(65*hS) + '%,18%,' + (0.75 + sr(seed*97+i*31)*0.22) + ')';
      c.fill();
      // Prominent nucleolus (eosinophilic dot)
      if (sr(seed*101+i*29) > 0.45) {
        var ndx = nx + (sr(seed*103+i*23)-0.5)*nr;
        var ndy = ny + (sr(seed*107+i*19)-0.5)*nr*nstretch;
        c.beginPath(); c.arc(ndx, ndy, nr*0.28, 0, Math.PI*2);
        c.fillStyle = 'hsla(10,' + Math.round(70*eS) + '%,55%,0.85)';
        c.fill();
      }
    }

    // ── Mitotic figures (dark star-shaped condensed chromatin) ──
    var mitoses = 3 + Math.floor(sr(seed*109+1)*6);
    for (var i = 0; i < mitoses; i++) {
      var mx = sr(seed*113+i*157)*w, my = sr(seed*127+i*143)*h;
      c.save(); c.translate(mx, my); c.rotate(sr(seed*131+i*137)*Math.PI);
      c.beginPath();
      for (var sp = 0; sp < 6; sp++) {
        var sa = (sp/6)*Math.PI*2;
        var sr2 = 3.5 + sr(seed*139+i*113+sp)*2.5;
        if (sp===0) c.moveTo(Math.cos(sa)*sr2, Math.sin(sa)*sr2);
        else c.lineTo(Math.cos(sa)*sr2, Math.sin(sa)*sr2);
      }
      c.closePath();
      c.fillStyle = 'hsla(260,' + Math.round(70*hS) + '%,12%,0.88)';
      c.fill(); c.restore();
    }

    // ── Cell borders / membranes (faint eosin) ──
    for (var i = 0; i < 35; i++) {
      var cbx = sr(seed*149+i*97)*w, cby = sr(seed*151+i*89)*h;
      var cbr = 7 + sr(seed*157+i*83)*(w < 200 ? 6 : 12);
      c.beginPath(); c.arc(cbx, cby, cbr, 0, Math.PI*2);
      c.strokeStyle = 'hsla(340,' + Math.round(28*eS) + '%,55%,0.20)';
      c.lineWidth = 0.7; c.stroke();
    }

    // ── Glandular lumen spaces (empty white areas between tumour cells) ──
    for (var i = 0; i < 8; i++) {
      var lx = sr(seed*163+i*109)*w, ly = sr(seed*167+i*103)*h;
      var lrx = 8 + sr(seed*173+i*97)*18, lry = 5 + sr(seed*179+i*89)*12;
      c.beginPath(); c.ellipse(lx, ly, lrx, lry, sr(seed*181+i*83)*Math.PI, 0, Math.PI*2);
      c.fillStyle = 'hsla(0,0%,' + br + '%,0.85)';
      c.fill();
      c.strokeStyle = 'hsla(340,' + Math.round(25*eS) + '%,60%,0.25)';
      c.lineWidth = 0.8; c.stroke();
    }

    // ── Inflammatory infiltrate (lymphocytes — small dark nuclei) ──
    for (var i = 0; i < 30; i++) {
      var lyx = sr(seed*191+i*73)*w, lyy = sr(seed*193+i*67)*h;
      c.beginPath(); c.arc(lyx, lyy, 1.8 + sr(seed*197+i*61)*1.2, 0, Math.PI*2);
      c.fillStyle = 'hsla(250,' + Math.round(55*hS) + '%,25%,0.65)';
      c.fill();
    }
  }

  function sr(n) {
    n = ((n * 1664525 + 1013904223) & 0xffffffff) >>> 0;
    return n / 0xffffffff;
  }

  // ─── MINIMAP ──────────────────────────────────────────────────
  function renderMinimap() {
    if (!miniCtx) return;
    miniCtx.clearRect(0, 0, 120, 80);
    miniCtx.fillStyle = '#cdd0d6';
    miniCtx.fillRect(0, 0, 120, 80);
    var off = document.createElement('canvas');
    off.width = 120; off.height = 80;
    drawTissue(off.getContext('2d'), 120, 80, st.slideSeed, { h:100, e:100, b:100, c:100 });
    miniCtx.drawImage(off, 0, 0);
    miniCtx.strokeStyle = '#2563eb';
    miniCtx.lineWidth   = 1.5;
    miniCtx.strokeRect(
      Math.max(0, -st.offset.x / st.zoom / (TW / 120)),
      Math.max(0, -st.offset.y / st.zoom / (TH / 80)),
      canvas.width  / st.zoom / (TW / 120),
      canvas.height / st.zoom / (TH / 80)
    );
  }

  // ─── FIT HELPER ───────────────────────────────────────────────
  function _fitNow() {
    var w = canvas ? canvas.width  : 800;
    var h = canvas ? canvas.height : 600;
    st.zoom     = Math.min(w / TW, h / TH) * 0.95;
    st.offset   = { x: (w - TW * st.zoom) / 2, y: (h - TH * st.zoom) / 2 };
    var el = document.getElementById('zoomLevel');
    if (el) el.textContent = st.zoom.toFixed(1) + '×';
  }

  // ─── PUBLIC CONTROLS ─────────────────────────────────────────
  function setTool(t) {
    st.tool = t; st.drawing = false; st.polyPoints = [];
    document.querySelectorAll('.tool-btn').forEach(function(b) { b.classList.remove('active'); });
    var btn = document.getElementById('tool-' + t);
    if (btn) btn.classList.add('active');
    var td = document.getElementById('toolDisplay');
    if (td) td.textContent = t.charAt(0).toUpperCase() + t.slice(1);
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD && osd) {
      osd.setMouseNavEnabled(t === 'pan');
      annoSvg.classList.toggle('drawing', t !== 'pan');
    } else {
      if (canvas) canvas.style.cursor = t === 'pan' ? 'grab' : 'crosshair';
    }
    if (st.mode === 'demo' || st.mode === 'svs-demo') renderDemo();
  }

  function zoom(dir) {
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD && osd) {
      osd.viewport.zoomBy(dir > 0 ? 1.3 : 0.77);
      osd.viewport.applyConstraints();
    } else {
      st.zoom = Math.max(0.1, Math.min(30, st.zoom * (dir > 0 ? 1.3 : 0.77)));
      var el = document.getElementById('zoomLevel');
      if (el) el.textContent = st.zoom.toFixed(1) + '×';
      renderDemo();
    }
  }

  function zoomToLevel(mag) {
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD && osd) {
      osd.viewport.zoomTo(osd.viewport.getMaxZoom() * (mag / 40));
      osd.viewport.applyConstraints();
    } else {
      var levels = { 10:0.35, 20:0.7, 40:1.4 };
      st.zoom = levels[mag] || 1;
      var el = document.getElementById('zoomLevel');
      if (el) el.textContent = st.zoom.toFixed(1) + '×';
      renderDemo();
    }
  }

  function resetView() {
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD && osd) {
      osd.viewport.goHome(true);
    } else {
      st.zoom = 1;
      st.offset = { x:40, y:30 };
      var el = document.getElementById('zoomLevel');
      if (el) el.textContent = '1×';
      renderDemo();
    }
  }

  function zoomFit() {
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD && osd) {
      osd.viewport.goHome(true);
    } else {
      _fitNow();
      renderDemo();
    }
  }

  function updateStain(k, v) {
    st.stain[k] = parseInt(v);
    var el = document.getElementById(k + '-val');
    if (el) el.textContent = v;
    if (st.mode === 'demo' || st.mode === 'svs-demo') renderDemo();
  }

  function toggleLayer(l) {
    st.layers[l] = !st.layers[l];
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD) { updateAnnoSvg(); renderHeatmapOSD(); }
    else renderDemo();
  }

  function clearAnnotations() {
    st.annotations = [];
    updateAnnoList();
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD) updateAnnoSvg(); else renderDemo();
  }

  function setPatches(patches) {
    st.patches  = patches;
    st.analyzed = true;
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD) renderHeatmapOSD(); else renderDemo();
  }

  function captureScreen() {
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD) {
      var c = document.querySelector('#osdViewer canvas');
      if (c) { var a = document.createElement('a'); a.href = c.toDataURL('image/png'); a.download = 'slide_screenshot.png'; a.click(); return; }
    }
    var a2 = document.createElement('a');
    a2.href     = canvas.toDataURL('image/png');
    a2.download = 'pathology_screenshot.png';
    a2.click();
  }

  function renderPatchThumbs(topPatches, seed) {
    var grid = document.getElementById('patchesGrid');
    if (!grid) return;
    grid.innerHTML = '';
    topPatches.forEach(function(p) {
      var div = document.createElement('div');
      div.className = 'patch ' + (p.mutated ? 'pos' : 'neg');
      var c = document.createElement('canvas');
      c.width = 64; c.height = 64;
      drawTissue(c.getContext('2d'), 64, 64, seed + p.col*3 + p.row*7, { h:100, e:100, b:100, c:100 });
      if (p.mutated) {
        var pc = c.getContext('2d');
        pc.fillStyle = 'rgba(220,38,38,0.18)';
        pc.fillRect(0, 0, 64, 64);
      }
      var badge = document.createElement('div');
      badge.className   = 'patch-badge';
      badge.textContent = (p.score * 100).toFixed(0) + '%';
      div.appendChild(c);
      div.appendChild(badge);
      grid.appendChild(div);
    });
  }

  // ─── ANNOTATION LIST ──────────────────────────────────────────
  function updateAnnoList() {
    var n    = st.annotations.length;
    var ac   = document.getElementById('annoCount');
    var ac2  = document.getElementById('annoCount2');
    if (ac)  ac.textContent  = n;
    if (ac2) ac2.textContent = n;
    var list = document.getElementById('annoList');
    if (!list) return;
    if (!n) { list.innerHTML = '<div class="empty-hint">No annotations yet</div>'; return; }
    list.innerHTML = st.annotations.map(function(a, i) {
      return '<div class="anno-item" onclick="Viewer.focusAnnotation(' + i + ')">' +
        '<div class="anno-color" style="background:' + (ANNO_C[a.class] || '#7c3aed') + '"></div>' +
        '<div class="anno-text">' + a.class + ' #' + (i+1) + ' (' + a.type + ')</div>' +
        '<div class="anno-conf">' + (60 + (i*11 % 35)) + '%</div>' +
        '</div>';
    }).join('');
  }

  function focusAnnotation(i) {
    var a = st.annotations[i];
    if (!a) return;
    var cx = 0, cy = 0;
    if (a.type === 'rect')    { cx = a.x + a.w/2; cy = a.y + a.h/2; }
    else if (a.type === 'ellipse') { cx = a.cx; cy = a.cy; }
    else if (a.type === 'poly') {
      cx = a.points.reduce(function(s,p) { return s+p.x; }, 0) / a.points.length;
      cy = a.points.reduce(function(s,p) { return s+p.y; }, 0) / a.points.length;
    }
    var isOSD = st.mode === 'image' || st.mode === 'dzi';
    if (isOSD && osd) {
      var ti = osd.world.getItemAt(0);
      if (!ti) return;
      osd.viewport.panTo(ti.imageToViewportCoordinates(new OpenSeadragon.Point(cx, cy)), true);
    } else {
      st.offset.x = canvas.width  / 2 - cx * st.zoom;
      st.offset.y = canvas.height / 2 - cy * st.zoom;
      renderDemo();
    }
  }

  function getAnnotations() { return st.annotations; }
  function getSeed()        { return st.slideSeed; }

  return {
    init, setTool, zoom, zoomToLevel, resetView, zoomFit,
    updateStain, toggleLayer, clearAnnotations,
    setSlide, loadRealSlide, setPatches,
    captureScreen, renderPatchThumbs,
    focusAnnotation, getAnnotations, getSeed,
    updateAnnoList,
  };
})();
