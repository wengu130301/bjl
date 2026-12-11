/* ============================================================
   别蕉绿鸭工作室 BJL Studio — 交互脚本
   磁贴倾斜 / 3D 翻转 / 滚动进场 / 视差 / 磁性吸附 / 画布扭转
   ============================================================ */
(function () {
  'use strict';

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var coarse = window.matchMedia('(hover: none)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------------- 工具 ---------------- */
  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  /* ============================================================
     1. 开场加载
     ============================================================ */
  var loader = $('#loader');
  var bar = $('#loaderBar');
  var countEl = $('#loaderCount');
  var startTime = Date.now();
  var progress = 0;
  var loaderDone = false;

  document.body.classList.add('is-loading');

  function paintLoader() {
    if (bar) bar.style.width = progress + '%';
    if (countEl) countEl.textContent = String(Math.floor(progress)).padStart(2, '0');
  }

  function stepLoader() {
    if (loaderDone) return;
    progress = Math.min(100, progress + (progress < 70 ? 6.5 : 3.2) + Math.random() * 2);
    paintLoader();
    if (progress < 100) {
      setTimeout(stepLoader, 46 + Math.random() * 40);
    } else {
      finishLoader();
    }
  }

  function finishLoader() {
    loaderDone = true;
    paintLoader();
    var wait = Math.max(0, 1250 - (Date.now() - startTime));
    setTimeout(function () {
      if (loader) loader.classList.add('done');
      document.body.classList.remove('is-loading');
      setTimeout(function () {
        if (loader) loader.classList.add('hidden');
        initReveal();
        startHeroIntro();
      }, 620);
    }, wait);
  }

  if (reduce) { progress = 100; finishLoader(); }
  else { paintLoader(); setTimeout(stepLoader, 120); }

  /* ============================================================
     2. 文字拆分 + 滚动进场
     ============================================================ */
  var splitIndex = 0;

  function splitNode(node, counter) {
    var frag = document.createDocumentFragment();
    var nodes = Array.prototype.slice.call(node.childNodes);
    nodes.forEach(function (child) {
      if (child.nodeType === 3) {
        var text = child.nodeValue;
        for (var i = 0; i < text.length; i++) {
          var ch = text[i];
          if (ch === ' ') {
            var sp = document.createElement('span');
            sp.className = 'sp';
            frag.appendChild(sp);
            continue;
          }
          var span = document.createElement('span');
          span.className = 'ch';
          span.style.setProperty('--i', counter.n++);
          span.textContent = ch;
          frag.appendChild(span);
        }
      } else if (child.nodeType === 1) {
        if (child.tagName === 'BR') { frag.appendChild(child.cloneNode()); return; }
        // 渐变文字块整体处理，避免渐变被字符切断
        if (child.classList && child.classList.contains('grad')) {
          var wrap = document.createElement('span');
          wrap.className = 'ch grad-block';
          wrap.style.setProperty('--i', counter.n++);
          wrap.innerHTML = child.innerHTML;
          frag.appendChild(wrap);
        } else {
          var clone = child.cloneNode(false);
          clone.appendChild(splitNode(child, counter));
          frag.appendChild(clone);
        }
      }
    });
    return frag;
  }

  function prepareSplit() {
    if (reduce) return;
    $$('[data-split]').forEach(function (el) {
      var counter = { n: 0 };
      var frag = splitNode(el, counter);
      el.innerHTML = '';
      el.appendChild(frag);
    });
  }
  prepareSplit();

  var revealObserver = null;

  function initReveal() {
    var items = $$('[data-reveal]');
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            revealObserver.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
    }
    items.forEach(function (el, i) {
      if (el.classList.contains('in')) return;
      if (!el.style.getPropertyValue('--d')) {
        var sib = Array.prototype.indexOf.call(el.parentNode.children, el);
        el.style.setProperty('--d', Math.min(sib, 6) * 55 + 'ms');
      }
      revealObserver.observe(el);
    });
  }

  function startHeroIntro() {
    // 首屏元素立即（带交错）入场
    $$('.hero [data-reveal]').forEach(function (el, i) {
      el.style.setProperty('--d', 90 + i * 110 + 'ms');
      requestAnimationFrame(function () { el.classList.add('in'); });
    });
  }

  /* ============================================================
     3. 滚动进度 / 导航状态 / 视差
     ============================================================ */
  var nav = $('#nav');
  var scrollBar = $('#scrollBar');
  var navLinks = $$('.nav-links a');
  var sections = $$('main section[id]');
  var parallaxEls = $$('[data-parallax]');
  var ticking = false;

  function onScrollFrame() {
    var y = window.scrollY || window.pageYOffset;
    var vh = window.innerHeight;
    var docH = document.documentElement.scrollHeight - vh;

    if (nav) nav.classList.toggle('scrolled', y > 24);
    if (scrollBar) scrollBar.style.width = (docH > 0 ? (y / docH) * 100 : 0) + '%';

    if (!reduce) {
      parallaxEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var f = parseFloat(el.getAttribute('data-parallax')) || 0;
        var offset = (r.top + r.height / 2 - vh / 2) * f;
        el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
      });
    }

    // 当前区块高亮
    var current = sections[0] ? sections[0].id : null;
    sections.forEach(function (s) {
      var r = s.getBoundingClientRect();
      if (r.top <= vh * 0.42 && r.bottom > vh * 0.42) current = s.id;
    });
    navLinks.forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#' + current);
    });

    ticking = false;
  }

  function requestScroll() {
    if (!ticking) { ticking = true; requestAnimationFrame(onScrollFrame); }
  }
  window.addEventListener('scroll', requestScroll, { passive: true });
  window.addEventListener('resize', requestScroll);
  requestScroll();

  /* ============================================================
     4. 鼠标光斑 / 光标 / 磁性吸附
     ============================================================ */
  var glow = $('#cursorGlow');
  var dot = $('#cursorDot');
  var mx = window.innerWidth / 2, my = window.innerHeight / 2;
  var gx = mx, gy = my, dx = mx, dy = my;
  var pointerActive = false;

  if (!coarse && !reduce) {
    document.body.classList.add('cursor-on');
    window.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      pointerActive = true;
    }, { passive: true });

    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('a,button,.tile,.work,.flip,.contact-row');
      if (dot) dot.classList.toggle('grow', !!t);
    });

    (function loopCursor() {
      gx = lerp(gx, mx, 0.085);
      gy = lerp(gy, my, 0.085);
      dx = lerp(dx, mx, 0.32);
      dy = lerp(dy, my, 0.32);
      if (glow) glow.style.transform = 'translate3d(' + gx.toFixed(1) + 'px,' + gy.toFixed(1) + 'px,0)';
      if (dot) dot.style.transform = 'translate3d(' + dx.toFixed(1) + 'px,' + dy.toFixed(1) + 'px,0)';
      requestAnimationFrame(loopCursor);
    })();
  } else {
    if (glow) glow.style.display = 'none';
    if (dot) dot.style.display = 'none';
  }

  // 磁性吸附
  if (!coarse && !reduce) {
    $$('[data-magnetic]').forEach(function (el) {
      var strength = el.classList.contains('btn') ? 0.28 : 0.2;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var ox = (e.clientX - r.left - r.width / 2) * strength;
        var oy = (e.clientY - r.top - r.height / 2) * strength;
        el.style.transform = 'translate3d(' + ox.toFixed(2) + 'px,' + oy.toFixed(2) + 'px,0)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = 'translate3d(0,0,0)';
      });
    });
  }

  /* ============================================================
     5. 磁贴 3D 倾斜
     ============================================================ */
  if (!coarse && !reduce) {
    $$('[data-tilt]').forEach(function (el) {
      var isStage = el.id === 'stageLogo';
      var maxDeg = isStage ? 11 : 6;
      var lift = isStage ? 0 : -6;

      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        var ry = (px - 0.5) * maxDeg * 2;
        var rx = (0.5 - py) * maxDeg * 2;
        el.classList.add('is-tilting');
        if (!isStage) {
          el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
          el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        }
        el.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) +
          'deg) translateY(' + lift + 'px)';
      });

      el.addEventListener('mouseleave', function () {
        el.classList.remove('is-tilting');
        el.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) translateY(0px)';
      });
    });
  }

  /* ============================================================
     6. 翻转卡片：触屏点击翻转
     ============================================================ */
  $$('.flip').forEach(function (card) {
    function toggle(e) {
      if (!coarse) return; // 桌面用悬停
      if (e) e.preventDefault();
      var on = card.classList.toggle('is-flipped');
      card.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') toggle(e);
    });
  });

  /* ============================================================
     7. 作品画布：程序化海报 + 扭转变形
     ============================================================ */
  function mulberry(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var PALETTE = ['#c6ff4d', '#5ceba0', '#ffd84d', '#eaffb0'];

  function drawArt(ctx, w, h, seed, kind) {
    var rnd = mulberry(seed);
    var p1 = PALETTE[Math.floor(rnd() * PALETTE.length)];
    var p2 = PALETTE[Math.floor(rnd() * PALETTE.length)];
    if (p1 === p2) p2 = PALETTE[(PALETTE.indexOf(p1) + 1) % PALETTE.length];

    // 背景
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0a1a12');
    bg.addColorStop(0.55, '#0b2118');
    bg.addColorStop(1, '#061009');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    if (kind === 'poster') {
      var cx = w * (0.28 + rnd() * 0.35), cy = h * (0.28 + rnd() * 0.3), rad = Math.min(w, h) * (0.42 + rnd() * 0.2);
      var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
      g.addColorStop(0, hexA(p1, 0.95));
      g.addColorStop(0.45, hexA(p2, 0.35));
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();

      // 斜向条纹
      ctx.strokeStyle = hexA('#ffffff', 0.05);
      ctx.lineWidth = 1;
      for (var i = -h; i < w; i += 16) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i + h, h); ctx.stroke();
      }
      // 同心圆
      ctx.strokeStyle = hexA(p1, 0.5);
      ctx.lineWidth = 1.2;
      for (var k = 1; k <= 4; k++) {
        ctx.beginPath();
        ctx.arc(cx, cy, rad * (0.28 * k), 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    if (kind === 'orb') {
      var ox = w * 0.52, oy = h * 0.46, R = Math.min(w, h) * 0.3;
      var g2 = ctx.createRadialGradient(ox - R * 0.3, oy - R * 0.4, R * 0.1, ox, oy, R);
      g2.addColorStop(0, hexA(p1, 1));
      g2.addColorStop(0.55, hexA(p2, 0.75));
      g2.addColorStop(1, 'rgba(0,0,0,0.05)');
      ctx.fillStyle = g2;
      ctx.beginPath(); ctx.arc(ox, oy, R, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = hexA(p1, 0.55);
      ctx.lineWidth = 1.2;
      for (var e = 0; e < 4; e++) {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.rotate((e * Math.PI) / 4 + 0.3);
        ctx.beginPath();
        ctx.ellipse(0, 0, R * (1.35 + e * 0.16), R * 0.28, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      var halo = ctx.createRadialGradient(ox, oy, R, ox, oy, R * 2.1);
      halo.addColorStop(0, hexA(p2, 0.22));
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath(); ctx.arc(ox, oy, R * 2.1, 0, Math.PI * 2); ctx.fill();
    }

    if (kind === 'type') {
      ctx.fillStyle = hexA(p1, 0.16);
      ctx.font = '700 ' + Math.round(h * 0.34) + 'px "PingFang SC","Hiragino Sans GB",sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      for (var r = 0; r < 5; r++) {
        var yy = h * (0.16 + r * 0.19);
        ctx.save();
        ctx.translate(-w * 0.05 + (r % 2 ? 12 : 0), yy);
        ctx.rotate(r % 2 ? 0.006 : -0.006);
        ctx.fillText('别再蕉绿 DON’T PANIC', 0, 0);
        ctx.restore();
      }
      var g3 = ctx.createRadialGradient(w * 0.7, h * 0.4, 0, w * 0.7, h * 0.4, Math.min(w, h) * 0.55);
      g3.addColorStop(0, hexA(p2, 0.75));
      g3.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g3;
      ctx.fillRect(0, 0, w, h);
    }

    if (kind === 'wave') {
      for (var s = 0; s < 5; s++) {
        ctx.beginPath();
        var amp = h * (0.05 + s * 0.022);
        var yBase = h * (0.32 + s * 0.11);
        for (var x = 0; x <= w; x += 6) {
          var y = yBase + Math.sin(x / (w * 0.13) + s * 0.9) * amp + Math.sin(x / (w * 0.05)) * amp * 0.3;
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = hexA(s % 2 ? p2 : p1, 0.55 - s * 0.06);
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
      var g4 = ctx.createRadialGradient(w * 0.2, h * 0.85, 0, w * 0.2, h * 0.85, w * 0.7);
      g4.addColorStop(0, hexA(p1, 0.3));
      g4.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g4;
      ctx.fillRect(0, 0, w, h);
    }

    if (kind === 'grid') {
      var step = Math.max(18, Math.round(w / 26));
      for (var gx2 = step; gx2 < w; gx2 += step) {
        for (var gy2 = step; gy2 < h; gy2 += step) {
          var d = Math.sin(gx2 * 0.02) + Math.cos(gy2 * 0.025);
          var rr = 1 + Math.max(0, d) * 1.6;
          var t = clamp((gx2 / w + gy2 / h) / 2, 0, 1);
          ctx.fillStyle = hexA(t > 0.5 ? p2 : p1, 0.35);
          ctx.beginPath(); ctx.arc(gx2, gy2 + d * 4, rr, 0, Math.PI * 2); ctx.fill();
        }
      }
      var g5 = ctx.createLinearGradient(0, 0, w, h);
      g5.addColorStop(0, hexA(p1, 0.12));
      g5.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g5;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();

    // 标签
    ctx.save();
    ctx.globalAlpha = 0.42;
    ctx.fillStyle = '#eaffe0';
    ctx.font = '500 10px "SF Mono",ui-monospace,Menlo,monospace';
    ctx.textAlign = 'left'; ctx.textBaseline = 'top';
    ctx.fillText('BJL STUDIO — SELECTED WORK', 20, 18);
    ctx.textAlign = 'right';
    ctx.fillText('2026', w - 20, 18);
    ctx.restore();

    // 暗角
    var vig = ctx.createRadialGradient(w / 2, h * 0.42, Math.min(w, h) * 0.2, w / 2, h * 0.5, Math.max(w, h) * 0.78);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(2,7,4,0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  function hexA(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  function WarpArt(el) {
    this.el = el;
    this.canvas = el.querySelector('canvas');
    this.ctx = this.canvas.getContext('2d');
    this.seed = parseInt(el.getAttribute('data-seed'), 10) || 7;
    this.kind = el.getAttribute('data-art') || 'poster';
    this.amp = 0;
    this.target = 0;
    this.t = 0;
    this.raf = null;
    this.hover = false;
    this.build();
  }

  WarpArt.prototype.build = function () {
    var rect = this.el.getBoundingClientRect();
    var w = Math.max(Math.round(rect.width), 260);
    var h = Math.max(Math.round(rect.height), 200);
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = w; this.h = h; this.dpr = dpr;

    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);

    var off = document.createElement('canvas');
    off.width = this.canvas.width;
    off.height = this.canvas.height;
    var octx = off.getContext('2d');
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawArt(octx, w, h, this.seed, this.kind);
    this.off = off;

    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    this.drawStatic();
  };

  WarpArt.prototype.drawStatic = function () {
    var ctx = this.ctx;
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    ctx.drawImage(this.off, 0, 0);
    ctx.restore();
  };

  WarpArt.prototype.drawWarp = function () {
    var ctx = this.ctx, w = this.w, h = this.h, dpr = this.dpr;
    var slices = 32;
    var sw = w / slices;
    var t = this.t;
    var amp = this.amp;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < slices; i++) {
      var p = i / slices;
      var curve = Math.sin(p * Math.PI);            // 两端固定、中间扭动
      var dy = Math.sin(p * Math.PI * 2.4 + t * 2.2) * 22 * amp * curve;
      var squash = 1 - 0.16 * amp * curve * Math.cos(p * Math.PI * 1.8 + t * 1.6);
      var sh = h * squash;
      var sy = (h - sh) / 2 + dy;
      ctx.drawImage(this.off,
        i * sw * dpr, 0, (sw + 1) * dpr, h * dpr,
        i * sw, sy, sw + 1.2, sh);
    }
  };

  WarpArt.prototype.loop = function () {
    var self = this;
    this.raf = requestAnimationFrame(function () { self.loop(); });
    this.t += 0.016;
    this.amp = lerp(this.amp, this.target, 0.09);
    if (this.amp < 0.004 && this.target === 0) {
      this.amp = 0;
      cancelAnimationFrame(this.raf);
      this.raf = null;
      this.drawStatic();
      return;
    }
    this.drawWarp();
  };

  WarpArt.prototype.start = function () {
    if (reduce) return;
    if (this.raf) return;
    this.loop();
  };

  WarpArt.prototype.enter = function () {
    this.hover = true;
    this.target = 1;
    this.start();
  };

  WarpArt.prototype.leave = function () {
    this.hover = false;
    this.target = 0;
    if (!this.raf) this.start();
  };

  var arts = $$('.work').map(function (el) {
    var a = new WarpArt(el);
    el.addEventListener('mouseenter', function () { a.enter(); });
    el.addEventListener('mouseleave', function () { a.leave(); });
    el.addEventListener('touchstart', function () {
      if (!a.hover) {
        a.enter();
        setTimeout(function () { a.leave(); }, 900);
      }
    }, { passive: true });
    return a;
  });

  // 首次进入视口时给一次扭转"招呼"（移动端 / 无悬停设备）
  if (!reduce && coarse) {
    var greet = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var idx = arts.findIndex(function (a) { return a.el === e.target; });
        var a = arts[idx];
        if (!a) return;
        setTimeout(function () { a.target = 1; a.start(); setTimeout(function () { a.target = 0; }, 700); }, idx * 90);
        greet.unobserve(e.target);
      });
    }, { threshold: 0.45 });
    arts.forEach(function (a) { greet.observe(a.el); });
  }

  // 尺寸变化重建
  var rzT;
  window.addEventListener('resize', function () {
    clearTimeout(rzT);
    rzT = setTimeout(function () {
      arts.forEach(function (a) { a.amp = 0; a.target = 0; a.build(); });
    }, 260);
  });

  /* ============================================================
     8. 复制 / 表单 / 导航菜单
     ============================================================ */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var text = btn.getAttribute('data-copy');
      function ok() { toast('已复制：' + text); }
      function fail() { toast('复制失败，请手动选择：' + text); }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(ok).catch(fallback);
      } else { fallback(); }
      function fallback() {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); ok(); } catch (err) { fail(); }
        document.body.removeChild(ta);
      }
    });
  });

  var form = $('#contactForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#fname'), mail = $('#fmail'), type = $('#ftype'), msg = $('#fmsg');
      var valid = true;
      [name, mail].forEach(function (f) {
        var isMail = f === mail;
        var v = f.value.trim();
        var bad = !v || (isMail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v));
        f.classList.toggle('err', bad);
        if (bad) valid = false;
      });
      if (!valid) { toast('请先补上称呼和正确的邮箱'); return; }

      var summary = '【合作咨询】' + (type ? type.value : '') + '\n' +
        '称呼：' + name.value.trim() + '\n' +
        '邮箱：' + mail.value.trim() + '\n' +
        '类型：' + (type ? type.value : '') + '\n\n' +
        (msg && msg.value.trim() ? msg.value.trim() : '（具体内容可以稍后补充）');
      function done() { toast('需求摘要已生成并复制，发到对接渠道即可'); }
      function fail() { toast('摘要已生成，请手动选择复制：' + summary); }
      function copyFallback() {
        var ta = document.createElement('textarea');
        ta.value = summary;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); done(); } catch (err) { fail(); }
        document.body.removeChild(ta);
      }
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(summary).then(done).catch(copyFallback);
      } else { copyFallback(); }
    });

    $$('#contactForm input, #contactForm textarea').forEach(function (f) {
      f.addEventListener('input', function () { f.classList.remove('err'); });
    });
  }

  var navToggle = $('#navToggle');
  var linksBox = $('#navLinks');
  if (navToggle && linksBox) {
    navToggle.addEventListener('click', function () {
      var open = linksBox.classList.toggle('open');
      navToggle.classList.toggle('open', open);
      navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    $$('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () {
        linksBox.classList.remove('open');
        navToggle.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ============================================================
     9. 锚点平滑滚动（兼容 scroll-snap）
     ============================================================ */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ============================================================
     12. 游戏板块：故障脉冲
     ============================================================ */
  var coverEl = $('.game-cover');
  if (coverEl && !reduce) {
    var glitchOff = null;
    setInterval(function () {
      coverEl.classList.add('is-glitching');
      clearTimeout(glitchOff);
      glitchOff = setTimeout(function () {
        coverEl.classList.remove('is-glitching');
      }, 240 + Math.random() * 220);
    }, 5200);
  }

  var dlBtn = $('.btn-download');
  if (dlBtn) {
    dlBtn.addEventListener('click', function () {
      if (location.protocol === 'file:') {
        toast('开始下载《异畜场·壹》安装包，本地打开时按文件名 yichuchang-1.apk 保存');
      } else {
        toast('开始下载《异畜场·壹》安装包 · 异畜场·壹_v1.4.apk');
      }
    });
  }

})();
