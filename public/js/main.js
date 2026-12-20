// GoodGame — interacciones del sitio (sin dependencias)
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  /* ---------- Menú móvil ---------- */
  const menu = $('[data-menu]');
  const overlay = $('[data-menu-overlay]');
  const burger = $('[data-menu-toggle]');
  const setMenu = (open) => {
    if (!menu) return;
    menu.classList.toggle('is-open', open);
    overlay?.classList.toggle('is-open', open);
    burger?.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    document.body.classList.toggle('menu-abierto', open);
  };
  burger?.addEventListener('click', () => setMenu(!menu.classList.contains('is-open')));
  overlay?.addEventListener('click', () => setMenu(false));

  /* ---------- Desplegables ---------- */
  const cerrarDropdowns = (except) => {
    $$('[data-dropdown]').forEach((d) => {
      if (d === except) return;
      $('[data-dropdown-menu]', d)?.classList.remove('is-open');
      $('[data-dropdown-toggle]', d)?.setAttribute('aria-expanded', 'false');
    });
  };
  $$('[data-dropdown]').forEach((d) => {
    const btn = $('[data-dropdown-toggle]', d);
    const dd = $('[data-dropdown-menu]', d);
    btn?.addEventListener('click', (e) => {
      e.stopPropagation();
      const open = !dd.classList.contains('is-open');
      cerrarDropdowns(d);
      dd.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', String(open));
    });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-dropdown]')) cerrarDropdowns(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { cerrarDropdowns(); setMenu(false); cerrarLightbox?.(); }
  });

  /* ---------- Avisos ---------- */
  const flash = $('[data-flash]');
  if (flash) {
    const quitar = () => { flash.classList.add('is-leaving'); setTimeout(() => flash.remove(), 260); };
    $('[data-cerrar-flash]', flash)?.addEventListener('click', quitar);
    setTimeout(quitar, 5000);
  }

  /* ---------- Anuncio inferior (se puede cerrar por esta sesión) ---------- */
  const adInf = $('[data-ad-inferior]');
  if (adInf && sessionStorage.getItem('adInferiorCerrado') !== '1') {
    setTimeout(() => { adInf.hidden = false; document.body.classList.add('con-ad-inferior'); }, 1500);
    $('[data-cerrar-ad]', adInf)?.addEventListener('click', () => {
      adInf.hidden = true;
      document.body.classList.remove('con-ad-inferior');
      sessionStorage.setItem('adInferiorCerrado', '1');
    });
  }

  /* ---------- Carrusel del inicio ---------- */
  const hero = $('[data-carousel]');
  if (hero) {
    const slides = $$('[data-slide]', hero);
    const thumbs = $$('[data-goto]', hero);
    const MS = 6000;
    hero.style.setProperty('--hero-ms', MS + 'ms');
    let actual = 0;
    let timer;
    const ir = (i) => {
      actual = (i + slides.length) % slides.length;
      slides.forEach((s, k) => { s.classList.toggle('is-active', k === actual); s.setAttribute('aria-hidden', String(k !== actual)); });
      thumbs.forEach((t, k) => {
        t.classList.remove('is-active');
        if (k === actual) { void t.offsetWidth; t.classList.add('is-active'); }
      });
      reiniciar();
    };
    const reiniciar = () => {
      clearTimeout(timer);
      if (slides.length > 1 && !hero.classList.contains('is-paused')) timer = setTimeout(() => ir(actual + 1), MS);
    };
    thumbs.forEach((t) => t.addEventListener('click', () => ir(Number(t.dataset.goto))));
    $('[data-prev]', hero)?.addEventListener('click', () => ir(actual - 1));
    $('[data-next]', hero)?.addEventListener('click', () => ir(actual + 1));
    hero.addEventListener('mouseenter', () => { hero.classList.add('is-paused'); clearTimeout(timer); });
    hero.addEventListener('mouseleave', () => { hero.classList.remove('is-paused'); ir(actual); });
    // Deslizar con el dedo
    let x0 = null;
    hero.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) ir(actual + (dx < 0 ? 1 : -1));
      x0 = null;
    });
    reiniciar();
  }

  /* ---------- Galería + visor ---------- */
  const gallery = $('[data-gallery]');
  const lightbox = $('[data-lightbox]');
  let cerrarLightbox;
  if (gallery) {
    const main = $('[data-gallery-main]', gallery);
    const thumbs = $$('[data-gallery-thumb]', gallery);
    const fuentes = thumbs.length ? thumbs.map((t) => t.dataset.galleryThumb) : [main.src];
    let idx = 0;
    const mostrar = (i) => {
      idx = (i + fuentes.length) % fuentes.length;
      main.src = fuentes[idx];
      thumbs.forEach((t, k) => t.classList.toggle('is-active', k === idx));
      if (lightbox && !lightbox.hidden) $('[data-lightbox-img]', lightbox).src = fuentes[idx];
    };
    thumbs.forEach((t, k) => t.addEventListener('click', () => mostrar(k)));

    if (lightbox) {
      const img = $('[data-lightbox-img]', lightbox);
      cerrarLightbox = () => { lightbox.hidden = true; document.body.style.overflow = ''; };
      $('[data-gallery-open]', gallery).addEventListener('click', () => {
        img.src = fuentes[idx];
        lightbox.hidden = false;
        document.body.style.overflow = 'hidden';
      });
      $('[data-lightbox-close]', lightbox).addEventListener('click', cerrarLightbox);
      $('[data-lightbox-prev]', lightbox).addEventListener('click', () => mostrar(idx - 1));
      $('[data-lightbox-next]', lightbox).addEventListener('click', () => mostrar(idx + 1));
      lightbox.addEventListener('click', (e) => { if (e.target === lightbox) cerrarLightbox(); });
      document.addEventListener('keydown', (e) => {
        if (lightbox.hidden) return;
        if (e.key === 'ArrowLeft') mostrar(idx - 1);
        if (e.key === 'ArrowRight') mostrar(idx + 1);
      });
    }
  }

  /* ---------- Contraseñas: mostrar / medidor ---------- */
  $$('[data-toggle-pass]').forEach((b) => b.addEventListener('click', () => {
    const input = b.parentElement.querySelector('input');
    const ver = input.type === 'password';
    input.type = ver ? 'text' : 'password';
    b.innerHTML = `<i class="fa-regular fa-eye${ver ? '-slash' : ''}"></i>`;
    b.setAttribute('aria-label', ver ? 'Ocultar contraseña' : 'Mostrar contraseña');
  }));
  $$('[data-pass-meter]').forEach((input) => {
    const barra = input.closest('.field')?.querySelector('[data-meter] span');
    if (!barra) return;
    input.addEventListener('input', () => {
      const v = input.value;
      let p = 0;
      if (v.length >= 8) p++;
      if (/[A-Za-z]/.test(v) && /\d/.test(v)) p++;
      if (/[A-Z]/.test(v) && /[a-z]/.test(v)) p++;
      if (/[^A-Za-z0-9]/.test(v) || v.length >= 12) p++;
      const colores = ['#ef4444', '#f59e0b', '#eab308', '#22c55e', '#22c55e'];
      barra.style.width = v ? `${Math.max(1, p) * 25}%` : '0';
      barra.style.background = colores[p];
    });
  });

  /* ---------- Confirmar acciones ---------- */
  $$('form[data-confirm]').forEach((f) => f.addEventListener('submit', (e) => {
    if (!confirm(f.dataset.confirm)) e.preventDefault();
  }));

  /* ---------- Formulario de juego (admin) ---------- */
  const links = $('[data-links]');
  const tpl = $('[data-link-template]');
  if (links && tpl) {
    $('[data-link-add]').addEventListener('click', () => {
      links.appendChild(tpl.content.cloneNode(true));
      links.lastElementChild.querySelector('input').focus();
    });
    links.addEventListener('click', (e) => {
      const b = e.target.closest('[data-link-remove]');
      if (!b) return;
      const fila = b.closest('[data-link-row]');
      if (links.children.length > 1) fila.remove();
      else fila.querySelectorAll('input').forEach((i) => { i.value = ''; });
    });
  }
  $$('[data-preview-input]').forEach((input) => input.addEventListener('change', () => {
    const file = input.files[0];
    const box = input.closest('.upload');
    const img = $('[data-preview]', box);
    if (!file) return;
    img.src = URL.createObjectURL(file);
    img.hidden = false;
    $('.upload__hint', box).hidden = true;
  }));
})();

/* ---------- Juegos online: filtro y reproductor ---------- */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  const player = $('[data-player]');
  if (!player) return;
  const frame = $('[data-player-frame]', player);
  const cover = $('[data-player-cover]', player);
  const start = $('[data-player-start]', player);
  const reload = $('[data-player-reload]', player);
  const full = $('[data-player-fullscreen]', player);
  let iframe = null;

  // El juego se carga recién cuando el visitante toca "Jugar" (la página abre más rápido)
  const cargar = () => {
    if (iframe) return;
    const src = start.dataset.src;
    if (!/^https:\/\/html5\.gamemonetize\.(co|com)\//.test(src)) return;
    iframe = document.createElement('iframe');
    iframe.src = src;
    iframe.title = document.title;
    iframe.allow = 'autoplay; fullscreen; gamepad; clipboard-write';
    iframe.allowFullscreen = true;
    // GameMonetize reconoce las partidas por el dominio que las abre: siempre se envía el origen del sitio
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.setAttribute('scrolling', 'no');
    frame.appendChild(iframe);
    cover.remove();
    reload.disabled = false;
    iframe.focus({ preventScroll: true });
  };
  start.addEventListener('click', cargar);
  reload.addEventListener('click', () => { if (iframe) iframe.src = iframe.src; });
  full.addEventListener('click', () => {
    cargar();
    if (document.fullscreenElement) return document.exitFullscreen();
    (player.requestFullscreen || player.webkitRequestFullscreen)?.call(player);
  });
  document.addEventListener('fullscreenchange', () => {
    full.innerHTML = document.fullscreenElement
      ? '<i class="fa-solid fa-compress"></i> <span>Salir</span>'
      : '<i class="fa-solid fa-expand"></i> <span>Pantalla completa</span>';
  });
})();

/* ---------- Anuncios de Adsterra ---------- */
// Se pega el código tal como lo da Adsterra (atOptions + script) dentro de cada espacio.
// Como atOptions es una variable global, los banners se cargan de a uno: el siguiente
// recién arranca cuando terminó de cargar el anterior. Cada espacio se carga cuando está
// por aparecer en pantalla, con el tamaño más grande que entra.
(() => {
  const banners = [...document.querySelectorAll('[data-adsterra]')];
  const nativo = document.querySelector('[data-adsterra-nativo]');
  if (!banners.length && !nativo) return;
  const clave = /^[a-f0-9]{32}$/;
  const fuente = /^https:\/\/[a-z0-9.-]+\/\d+\/[a-f0-9]{32}$/;

  const cola = [];
  let ocupado = false;
  const siguiente = () => {
    if (ocupado || !cola.length) return;
    ocupado = true;
    const { el, opcion, src } = cola.shift();
    window.atOptions = { key: opcion.key, format: 'iframe', height: opcion.h, width: opcion.w, params: {} };
    const s = document.createElement('script');
    s.setAttribute('data-cfasync', 'false');
    s.src = src;
    let listo = false;
    const fin = () => { if (listo) return; listo = true; ocupado = false; siguiente(); };
    s.onload = fin;
    s.onerror = fin;
    setTimeout(fin, 6000); // si el script tarda demasiado, no frena a los demás
    el.style.minHeight = opcion.h + 'px';
    el.appendChild(s);
  };

  const cargarBanner = (el) => {
    const ancho = el.clientWidth;
    if (!ancho) return; // espacio oculto (por ejemplo, laterales en pantallas chicas)
    const opcion = el.dataset.adsterra.split(',').map((o) => {
      const [medida, key] = o.split(':');
      const [w, h] = medida.split('x').map(Number);
      return { w, h, key };
    }).find((o) => o.w <= ancho && clave.test(o.key));
    if (!opcion) return;
    const src = el.dataset.src.replace('{key}', opcion.key);
    if (!fuente.test(src)) return;
    cola.push({ el, opcion, src });
    siguiente();
  };

  const cargarNativo = (el) => {
    const key = el.dataset.adsterraNativo;
    if (!clave.test(key) || !fuente.test(el.dataset.src)) return;
    const s = document.createElement('script');
    s.async = true;
    s.setAttribute('data-cfasync', 'false');
    s.src = el.dataset.src;
    const box = document.createElement('div');
    box.id = 'container-' + key;
    el.append(s, box);
  };

  const cargar = (el) => (el === nativo ? cargarNativo(el) : cargarBanner(el));
  const todos = nativo ? [...banners, nativo] : banners;
  if (!('IntersectionObserver' in window)) return todos.forEach(cargar);
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      cargar(e.target);
    });
  }, { rootMargin: '300px 0px' });
  todos.forEach((el) => io.observe(el));
})();
