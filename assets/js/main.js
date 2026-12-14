/* ГраННит — интерактив без зависимостей */
(function () {
  "use strict";

  var doc = document;
  var body = doc.body;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* Текущий год в подвале */
  var year = doc.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* Шапка: фон после прокрутки */
  var header = doc.querySelector(".site-header");
  var onScroll = function () {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Мобильное меню */
  var toggle = doc.getElementById("navToggle");
  var nav = doc.getElementById("nav");

  function setNav(open) {
    body.classList.toggle("nav-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    }
    if (open) body.style.overflow = "hidden";
    else body.style.overflow = "";
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      setNav(!body.classList.contains("nav-open"));
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setNav(false);
    });

    doc.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && body.classList.contains("nav-open")) {
        setNav(false);
        toggle.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1020 && body.classList.contains("nav-open")) setNav(false);
    });
  }

  /* Появление блоков при прокрутке */
  var revealItems = Array.prototype.slice.call(doc.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("in"); });
  }

  /* Пословное появление заголовков */
  if (!reduceMotion) {
    var splitWords = function (root) {
      var index = 0;

      function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (child) {
          if (child.nodeType === 3) {
            var parts = child.nodeValue.split(/(\s+)/);
            var frag = doc.createDocumentFragment();

            parts.forEach(function (part) {
              if (!part) return;
              if (/^\s+$/.test(part)) {
                frag.appendChild(doc.createTextNode(part));
                return;
              }
              var word = doc.createElement("span");
              word.className = "word";
              word.style.setProperty("--i", String(index++));
              var inner = doc.createElement("span");
              inner.className = "word-inner";
              inner.textContent = part;
              word.appendChild(inner);
              frag.appendChild(word);
            });

            node.replaceChild(frag, child);
          } else if (child.nodeType === 1 && child.tagName !== "BR") {
            walk(child);
          }
        });
      }

      walk(root);
      root.classList.add("kinetic");
    };

    var kineticItems = Array.prototype.slice.call(
      doc.querySelectorAll(".hero h1, .section-head h2, .project-copy h2")
    );

    kineticItems.forEach(splitWords);

    if (kineticItems.length) {
      if ("IntersectionObserver" in window) {
        var kineticObserver = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add("words-in");
              kineticObserver.unobserve(entry.target);
            }
          });
        }, { rootMargin: "0px 0px -6% 0px", threshold: 0.12 });

        kineticItems.forEach(function (item) { kineticObserver.observe(item); });
      } else {
        kineticItems.forEach(function (item) { item.classList.add("words-in"); });
      }
    }
  }

  /* Счётчики в цифрах сообщества */
  var counters = Array.prototype.slice.call(doc.querySelectorAll(".hero-stats strong"));

  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    counters.forEach(function (counter) {
      counter.setAttribute("data-count", counter.textContent.trim());
      counter.textContent = "0";
    });

    var countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        countObserver.unobserve(el);

        var target = parseInt(el.getAttribute("data-count") || el.textContent, 10);
        if (isNaN(target)) return;

        var start = null;
        var duration = 1100;

        var tick = function (now) {
          if (start === null) start = now;
          var progress = Math.min((now - start) / duration, 1);
          var eased = 1 - Math.pow(1 - progress, 3);
          el.textContent = String(Math.round(target * eased));
          if (progress < 1) window.requestAnimationFrame(tick);
        };

        window.requestAnimationFrame(tick);
      });
    }, { threshold: 0.5 });

    counters.forEach(function (counter) { countObserver.observe(counter); });
  }

  /* Магнитные кнопки */
  if (!reduceMotion && finePointer) {
    Array.prototype.slice.call(doc.querySelectorAll(".btn")).forEach(function (btn) {
      var raf = null;
      var tx = 0;
      var ty = 0;

      var apply = function () {
        raf = null;
        btn.style.transform =
          "translate3d(" + tx.toFixed(1) + "px," + ty.toFixed(1) + "px,0)";
      };

      btn.addEventListener("mousemove", function (event) {
        var rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        tx = ((event.clientX - rect.left) / rect.width - 0.5) * 12;
        ty = ((event.clientY - rect.top) / rect.height - 0.5) * 8;
        if (!raf) raf = window.requestAnimationFrame(apply);
      }, { passive: true });

      btn.addEventListener("mouseleave", function () {
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = null;
        }
        btn.style.transform = "";
      });
    });
  }

  /* Занавес между страницами */
  var veil = doc.querySelector(".page-veil");

  if (veil && !reduceMotion) {
    var leaving = false;

    doc.addEventListener("click", function (event) {
      if (leaving || event.defaultPrevented) return;
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

      var link = event.target.closest ? event.target.closest("a") : null;
      if (!link) return;
      if (link.target && link.target !== "_self") return;
      if (link.hasAttribute("download")) return;

      var href = link.getAttribute("href");
      if (!href || href.charAt(0) === "#") return;

      var url;
      try {
        url = new URL(link.href, window.location.href);
      } catch (err) {
        return;
      }

      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname && url.search === window.location.search) return;

      event.preventDefault();
      leaving = true;
      veil.classList.add("is-leaving");

      window.setTimeout(function () {
        window.location.href = url.href;
      }, 500);
    });

    window.addEventListener("pageshow", function (event) {
      if (!event.persisted) return;
      leaving = false;
      veil.classList.remove("is-leaving");
    });
  }

  /* Лайтбокс галереи */
  var shots = Array.prototype.slice.call(doc.querySelectorAll("[data-lightbox]"));
  var lightbox = doc.getElementById("lightbox");
  var lbImage = doc.getElementById("lbImage");
  var lbCaption = doc.getElementById("lbCaption");
  var lbClose = doc.getElementById("lbClose");
  var lbPrev = doc.getElementById("lbPrev");
  var lbNext = doc.getElementById("lbNext");
  var current = 0;
  var lastFocused = null;

  function showSlide(index) {
    if (!shots.length) return;
    current = (index + shots.length) % shots.length;
    var shot = shots[current];
    var img = shot.querySelector("img");
    if (!img || !lbImage) return;
    lbImage.src = img.currentSrc || img.src;
    lbImage.alt = img.alt || "";
    if (lbCaption) lbCaption.textContent = shot.getAttribute("data-caption") || "";
  }

  function openLightbox(index) {
    if (!lightbox) return;
    lastFocused = doc.activeElement;
    showSlide(index);
    lightbox.hidden = false;
    body.style.overflow = "hidden";
    if (lbClose) lbClose.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    body.style.overflow = "";
    if (lbImage) lbImage.removeAttribute("src");
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
  }

  shots.forEach(function (shot, index) {
    shot.addEventListener("click", function () { openLightbox(index); });
  });

  if (lightbox) {
    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    if (lbPrev) lbPrev.addEventListener("click", function () { showSlide(current - 1); });
    if (lbNext) lbNext.addEventListener("click", function () { showSlide(current + 1); });

    lightbox.addEventListener("click", function (event) {
      if (event.target === lightbox) closeLightbox();
    });

    doc.addEventListener("keydown", function (event) {
      if (lightbox.hidden) return;
      if (event.key === "Escape") { event.preventDefault(); closeLightbox(); }
      if (event.key === "ArrowLeft") { event.preventDefault(); showSlide(current - 1); }
      if (event.key === "ArrowRight") { event.preventDefault(); showSlide(current + 1); }
    });
  }

  /* ---------- 3D: наклон карточек и параллакс героя ---------- */

  if (!reduceMotion && finePointer && window.innerWidth >= 900) {
    var tiltCards = Array.prototype.slice.call(
      doc.querySelectorAll(".direction, .person, .shot, .join-card, .side-card")
    );

    tiltCards.forEach(function (card) {
      card.classList.add("tilt-card");

      var raf = null;
      var pointer = null;

      function renderTilt() {
        raf = null;
        if (!pointer) return;
        var rect = card.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        var px = (pointer.clientX - rect.left) / rect.width;
        var py = (pointer.clientY - rect.top) / rect.height;
        var rx = ((0.5 - py) * 9).toFixed(2);
        var ry = ((px - 0.5) * 11).toFixed(2);
        card.style.transform =
          "perspective(900px) rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
      }

      card.addEventListener("mousemove", function (event) {
        pointer = event;
        if (!raf) raf = window.requestAnimationFrame(renderTilt);
      }, { passive: true });

      card.addEventListener("mouseleave", function () {
        pointer = null;
        if (raf) {
          window.cancelAnimationFrame(raf);
          raf = null;
        }
        card.style.transform = "";
      });
    });

    var hero = doc.querySelector(".hero");
    if (hero) {
      var heroRaf = null;
      var mx = 0;
      var my = 0;
      var orbitCard = doc.querySelector(".orbit-card");

      function renderParallax() {
        heroRaf = null;
        hero.style.setProperty("--mx", mx.toFixed(3));
        hero.style.setProperty("--my", my.toFixed(3));
        if (!orbitCard) return;
        orbitCard.style.transform =
          "perspective(1200px) rotateX(" + (my * -3).toFixed(2) +
          "deg) rotateY(" + (mx * 4).toFixed(2) + "deg)";
      }

      hero.addEventListener("mousemove", function (event) {
        var rect = hero.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        mx = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        my = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
        if (orbitCard) orbitCard.style.transition = "none";
        if (!heroRaf) heroRaf = window.requestAnimationFrame(renderParallax);
      }, { passive: true });

      hero.addEventListener("mouseleave", function () {
        mx = 0;
        my = 0;
        if (orbitCard) orbitCard.style.transition = "";
        if (!heroRaf) heroRaf = window.requestAnimationFrame(renderParallax);
      });
    }
  }
})();
