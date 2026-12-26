/* HN Transportes — interações do site. Sem dependências de build; o Google Maps só carrega depois do clique em «Carregar o mapa» (fachada, sem aviso de cookies). */
(function () {
  "use strict";
  var body = document.body;

  /* ---------- Ano no rodapé ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Menu mobile ---------- */
  var toggle = document.getElementById("navtoggle");
  var nav = document.getElementById("nav");
  function closeNav() {
    body.classList.remove("nav-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
    }
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      if (open) {
        var first = nav.querySelector("a, button");
        if (first) first.focus();
      }
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) closeNav();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && body.classList.contains("nav-open")) {
        closeNav();
        toggle.focus();
      }
    });
  }

  /* ---------- Header fixo com sombra ---------- */
  var header = document.querySelector(".header");
  var totop = document.getElementById("totop");
  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) {
      // Histerese: aumentar/encolher em limiares diferentes (>80 / <20) evita o
      // "tremor" no ponto de transição — encolher o header desloca o scroll e, com
      // um único limiar, o estado oscilava em loop.
      if (y > 80) header.classList.add("is-stuck");
      else if (y < 20) header.classList.remove("is-stuck");
    }
    if (totop) totop.classList.toggle("show", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (totop) {
    totop.addEventListener("click", function () {
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
  }

  /* ---------- Logótipo → topo da página ---------- */
  var brand = document.querySelector(".brand");
  if (brand && (brand.getAttribute("href") || "").charAt(0) === "#") {
    brand.addEventListener("click", function (e) {
      e.preventDefault();
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
      if (window.history && location.hash) history.replaceState(null, "", location.pathname + location.search);
    });
  }

  /* ---------- Animações de entrada ---------- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0, rootMargin: "0px 0px -12% 0px" });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Navegação ativa por secção ---------- */
  var navLinks = nav ? nav.querySelectorAll('a[href^="#"]') : [];
  var sections = [];
  navLinks.forEach(function (l) {
    var id = l.getAttribute("href").slice(1);
    var sec = id && document.getElementById(id);
    if (sec) sections.push({ link: l, sec: sec });
  });
  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove("is-active"); });
          var match = sections.filter(function (s) { return s.sec === en.target; })[0];
          if (match) match.link.classList.add("is-active");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sections.forEach(function (s) { spy.observe(s.sec); });
  }

  /* ---------- Lightbox da galeria ---------- */
  var gallery = document.getElementById("gallery");
  var lb = document.getElementById("lightbox");
  if (gallery && lb) {
    var lbImg = document.getElementById("lb-img");
    var btnClose = document.getElementById("lb-close");
    var btnPrev = document.getElementById("lb-prev");
    var btnNext = document.getElementById("lb-next");
    var triggers = Array.prototype.slice.call(gallery.querySelectorAll("button"));
    var items = triggers.map(function (b) {
      var img = b.querySelector("img");
      return { src: img.getAttribute("src"), alt: img.getAttribute("alt") };
    });
    var current = 0;
    var lastFocus = null;

    function show(i) {
      current = (i + items.length) % items.length;
      var it = items[current];
      lbImg.setAttribute("src", it.src);
      lbImg.setAttribute("alt", it.alt);
    }
    function open(i) {
      lastFocus = document.activeElement;
      show(i);
      lb.classList.add("is-open");
      body.style.overflow = "hidden";
      btnClose.focus();
    }
    function close() {
      lb.classList.remove("is-open");
      body.style.overflow = "";
      if (lastFocus) lastFocus.focus();
    }
    triggers.forEach(function (b, i) {
      b.addEventListener("click", function () { open(i); });
    });
    btnClose.addEventListener("click", close);
    btnPrev.addEventListener("click", function () { show(current - 1); });
    btnNext.addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) close(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "Tab") {
        // mantém o foco dentro do diálogo (3 controlos)
        var f = [btnClose, btnPrev, btnNext];
        var idx = f.indexOf(document.activeElement);
        e.preventDefault();
        var next = e.shiftKey ? (idx <= 0 ? f.length - 1 : idx - 1) : (idx === f.length - 1 ? 0 : idx + 1);
        f[next].focus();
      }
    });
  }

  /* ---------- Mapa da Google atrás de uma fachada (sem aviso de cookies) ----------
     Nada da Google carrega até ao clique em «Carregar o mapa». A escolha só é gravada
     nesse clique (hn-mapa-autorizado = "sim"), e «Deixar de carregar o mapa» apaga-a e
     tira o mapa na hora (RGPD, art. 7.º, n.º 3). A mesma regra da fachada da legal-comum. */
  var MK = "hn-mapa-autorizado";
  var mapBox = document.getElementById("map-embed");
  var mapPh = document.getElementById("map-placeholder");
  var mapOff = document.getElementById("map-retirar");
  var mapOn = document.getElementById("map-accept");
  function lerMapa() { try { return localStorage.getItem(MK); } catch (e) { return null; } }
  function gravarMapa() { try { localStorage.setItem(MK, "sim"); } catch (e) {} }
  function apagarMapa() { try { localStorage.removeItem(MK); } catch (e) {} }

  function loadMap() {
    if (!mapBox || mapBox.querySelector("iframe")) return;
    var url = mapBox.getAttribute("data-maps");
    if (!url) return;
    var ifr = document.createElement("iframe");
    ifr.src = url;
    ifr.title = "Mapa da localização da HN Transportes (Google Maps)";
    ifr.loading = "lazy";
    ifr.allowFullscreen = true;
    ifr.referrerPolicy = "no-referrer-when-downgrade";
    if (mapPh) mapPh.hidden = true;
    mapBox.insertBefore(ifr, mapOff || null);
    if (mapOff) mapOff.hidden = false;
  }
  function unloadMap() {
    var ifr = mapBox ? mapBox.querySelector("iframe") : null;
    if (ifr) ifr.remove();
    if (mapPh) mapPh.hidden = false;
    if (mapOff) mapOff.hidden = true;
  }

  if (lerMapa() === "sim") loadMap();
  if (mapOn) mapOn.addEventListener("click", function () { gravarMapa(); loadMap(); });
  if (mapOff) mapOff.addEventListener("click", function () { apagarMapa(); unloadMap(); if (mapOn) mapOn.focus(); });
})();

/* ——— assinatura-r-digital 1.2.0: vem de ~/Websites/_ferramentas/assinatura-r-digital; atualiza-se com o instalar.mjs de lá ——— */
/* No iPhone, por trás da barra do Safari via-se a cor da página, e a faixa parecia cortada. O Safari pinta essa zona com a cor do que estiver fixo no
   fundo do ecrã: quando a faixa lá chega, aparece dentro dela uma tira de 8 px da mesma cor, por baixo das letras, que não se nota, e a faixa segue
   até ao fim. O fundo da página não se muda, porque o Safari usa-o também na faixa da hora. Num rodapé em cartão, com margem aos lados, não faz nada.
   Em todos os aparelhos, o <html> tem a classe assinatura-rd-vista enquanto a faixa está no ecrã: o que o site tiver preso ao fundo (WhatsApp, voltar ao
   topo) desvia-se dela com uma regra na folha dele. O ponto e vírgula do princípio separa-o do que o site tiver antes. */
;(function () {
  var faixa = document.querySelector('.assinatura-rd'), tira, espera = false;
  if (!faixa || !window.IntersectionObserver) return;
  new IntersectionObserver(function (es) { document.documentElement.classList.toggle('assinatura-rd-vista', es[es.length - 1].isIntersecting); }).observe(faixa);
  if (!window.CSS || !CSS.supports('-webkit-touch-callout', 'none')) return;
  // a cor da faixa tal como se vê: o véu dela por cima do que tiver atrás
  function cor() {
    var soma = [0, 0, 0], falta = 1, e, c, n, k, i;
    for (e = faixa; falta > .001; e = e && e.parentElement) {
      c = e ? getComputedStyle(e).backgroundColor : 'rgb(255, 255, 255)';
      n = (c.match(/[\d.]+(?:e-?\d+)?/g) || []).map(Number); k = /^rgb/.test(c) ? 1 : /^color\(srgb /.test(c) ? 255 : 0;
      if (!k || n.length < 3) return '';
      if (n.length < 4) n[3] = 1;
      for (i = 0; i < 3; i++) soma[i] += n[i] * k * n[3] * falta;
      falta *= 1 - n[3];
    }
    return 'rgb(' + soma.map(Math.round).join(', ') + ')';
  }
  // o que está fixo no ecrã e a esbater-se: a barrinha das propostas, o aviso dos cookies, o botão do WhatsApp
  function aSair() {
    return (document.getAnimations ? document.getAnimations() : []).filter(function (a) {
      return a.transitionProperty && a.playState === 'running' && a.effect && a.effect.target && getComputedStyle(a.effect.target).position === 'fixed';
    });
  }
  function entrar() {
    var saem = aSair();
    if (!saem.length) { espera = false; ver(true); return; }
    Promise.all(saem.map(function (a) { return a.finished.catch(function () {}); })).then(function () { requestAnimationFrame(entrar); });
  }
  function ver(agora) {
    // a faixa cobre a tira e fecha a página. Não se pergunta se ela chega ao fundo do ecrã: no regresso do ressalto ainda não chegou, e a cor piscava
    var f = faixa.getBoundingClientRect(), t = tira.getBoundingClientRect(),
      quer = f.top <= t.top + .5 && f.bottom + scrollY >= document.documentElement.scrollHeight - 1 && f.width >= t.width - 1;
    if (quer === (tira.style.visibility === 'visible')) return;
    // para entrar, espera dois desenhos do ecrã e que saia o que se está a esbater: com a sombra dele por cima, o Safari ficava na cor da página e não relia
    if (quer && agora !== true) { if (!espera) { espera = true; requestAnimationFrame(function () { requestAnimationFrame(entrar); }); } return; }
    if (quer) tira.style.backgroundColor = cor();
    tira.style.visibility = quer ? 'visible' : '';
  }
  tira = document.createElement('i'); tira.className = 'assinatura-rd__tira'; tira.setAttribute('aria-hidden', 'true'); faixa.appendChild(tira);
  new IntersectionObserver(ver, { threshold: [0, .2, .4, .6, .8, 1] }).observe(faixa);
  addEventListener('scroll', ver, { passive: true }); addEventListener('resize', ver);
})();
/* ——— fim da assinatura-r-digital ——— */
