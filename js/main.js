/* ===========================================================
   ParkTracker — Interactions & animations
   JS natif, sans dépendances
   =========================================================== */
(function () {
  "use strict";

  /* ---------- Téléchargement intelligent selon l'OS ---------- */
  var STORE_IOS =
    "https://apps.apple.com/fr/app/parktracker/id6783854201";
  var STORE_ANDROID =
    "https://play.google.com/store/apps/details?id=com.parktracker.app&hl=fr";

  function detectOS() {
    var ua = navigator.userAgent || navigator.vendor || "";
    if (/android/i.test(ua)) return "android";
    if (
      /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
    )
      return "ios";
    return "other";
  }

  var os = detectOS();
  if (os === "android" || os === "ios") {
    var storeUrl = os === "android" ? STORE_ANDROID : STORE_IOS;
    // Le bouton « Télécharger » de la nav pointe direct vers le bon store
    document.querySelectorAll(".nav-cta").forEach(function (a) {
      a.setAttribute("href", storeUrl);
    });
    // SUR TÉLÉPHONE, LES LIENS DES STORES S'OUVRENT DANS LE MÊME ONGLET.
    //   Avec target="_blank", Safari (et surtout les navigateurs intégrés à
    //   Instagram / TikTok, d'où vient une grande partie des visites) ouvrait
    //   un onglet vide ou bloquait l'ouverture : on n'arrivait jamais sur
    //   l'App Store. Dans le même onglet, le système passe directement la main
    //   à l'App Store / au Play Store.
    document
      .querySelectorAll('a[href*="apps.apple.com"], a[href*="play.google.com"], .nav-cta')
      .forEach(function (a) {
        a.removeAttribute("target");
      });
  }
  // Sur ordinateur : le bouton garde son comportement (défilement vers les badges).

  /* ---------- Parrainage : ?ref=CODE ---------- */
  (function () {
    var banner = document.getElementById("refBanner");
    if (!banner) return; // uniquement sur l'accueil

    var ref = new URLSearchParams(location.search).get("ref");
    var valid = ref && /^[0-9A-Fa-f]{6}$/.test(ref);
    if (!valid) return; // pas de code valide -> page normale, on ne montre rien

    var code = ref.toUpperCase();
    try {
      localStorage.setItem("pt_ref", code);
    } catch (e) {}

    document.getElementById("refCode").textContent = code;

    var APPLE = "https://apps.apple.com/app/id6783854201";
    var PLAY =
      "https://play.google.com/store/apps/details?id=com.parktracker.app&referrer=" +
      encodeURIComponent("ref=" + code);

    var uaRef = navigator.userAgent || "";
    var isIOS =
      /iPad|iPhone|iPod/.test(uaRef) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var isAndroid = /Android/.test(uaRef);

    var androidLink = banner.querySelector(".ref-store-android");
    if (androidLink) androidLink.setAttribute("href", PLAY);

    var install = document.getElementById("refInstall");
    if (isAndroid) install.setAttribute("href", PLAY);
    else if (isIOS) install.setAttribute("href", APPLE);
    else banner.classList.add("ref-desktop"); // ordinateur : 2 badges, pas de redirection

    banner.hidden = false; // on affiche le bloc (jamais de redirection automatique)

    // Bouton « Copier »
    var copyBtn = document.getElementById("refCopy");
    var COPIED = { fr: "Copié ✓", en: "Copied ✓", es: "Copiado ✓" };
    copyBtn.addEventListener("click", function () {
      var prev = copyBtn.textContent;
      function confirmCopied() {
        var lang = document.documentElement.lang || "fr";
        copyBtn.textContent = COPIED[lang] || COPIED.fr;
        copyBtn.classList.add("is-copied");
        window.setTimeout(function () {
          copyBtn.textContent = prev;
          copyBtn.classList.remove("is-copied");
        }, 2000);
      }
      function fallbackCopy() {
        var ta = document.createElement("textarea");
        ta.value = code;
        ta.setAttribute("readonly", "");
        ta.style.position = "absolute";
        ta.style.left = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch (e) {}
        document.body.removeChild(ta);
        confirmCopied();
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(code).then(confirmCopied, fallbackCopy);
      } else {
        fallbackCopy();
      }
    });
  })();

  /* ---------- Header qui se fond au scroll ---------- */
  var header = document.querySelector(".site-header");
  function onScrollHeader() {
    if (!header) return;
    if (window.scrollY > 24) header.classList.add("scrolled");
    else header.classList.remove("scrolled");
  }
  window.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- Menu mobile ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      toggle.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        toggle.classList.remove("open");
      });
    });
  }

  /* ---------- Apparitions au scroll (IntersectionObserver) ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add("in");
    });
  }

  /* ---------- Parallax léger sur le hero ---------- */
  var phone = document.querySelector("[data-parallax]");
  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (phone && !reduceMotion) {
    var ticking = false;
    // Parallax au scroll
    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(function () {
            var y = window.scrollY;
            if (y < 900) {
              phone.style.transform =
                "translateY(" + y * -0.06 + "px) rotateX(" +
                Math.min(y * 0.01, 6) + "deg)";
            }
            ticking = false;
          });
          ticking = true;
        }
      },
      { passive: true }
    );

    // Légère inclinaison au mouvement de souris (desktop)
    var hero = document.querySelector(".hero");
    if (hero && window.matchMedia("(pointer:fine)").matches) {
      hero.addEventListener("mousemove", function (e) {
        var r = hero.getBoundingClientRect();
        var cx = (e.clientX - r.left) / r.width - 0.5;
        var cy = (e.clientY - r.top) / r.height - 0.5;
        phone.style.transform =
          "rotateY(" + cx * 8 + "deg) rotateX(" + cy * -8 + "deg)";
      });
      hero.addEventListener("mouseleave", function () {
        phone.style.transform = "";
      });
    }
  }

  /* ---------- FAQ accordéon ---------- */
  var faqItems = document.querySelectorAll(".faq-item");
  faqItems.forEach(function (item) {
    var q = item.querySelector(".faq-q");
    var a = item.querySelector(".faq-a");
    if (!q || !a) return;
    q.addEventListener("click", function () {
      var isOpen = item.classList.contains("open");
      // Ferme les autres
      faqItems.forEach(function (other) {
        if (other !== item) {
          other.classList.remove("open");
          var oa = other.querySelector(".faq-a");
          if (oa) oa.style.maxHeight = null;
          var oq = other.querySelector(".faq-q");
          if (oq) oq.setAttribute("aria-expanded", "false");
        }
      });
      if (isOpen) {
        item.classList.remove("open");
        a.style.maxHeight = null;
        q.setAttribute("aria-expanded", "false");
      } else {
        item.classList.add("open");
        a.style.maxHeight = a.scrollHeight + "px";
        q.setAttribute("aria-expanded", "true");
      }
    });
  });

  /* ---------- Navigation par sections SANS # visible dans l'URL ---------- */
  function cleanUrl() {
    // Retire tout hash de la barre d'adresse, garde le chemin propre
    history.replaceState(null, "", location.pathname + location.search);
  }

  function scrollToId(id, smooth) {
    var el = document.getElementById(id);
    if (!el) return false;
    el.scrollIntoView({ behavior: smooth ? "smooth" : "auto" });
    return true;
  }

  // Au chargement : si on arrive avec un #ancre (ex. depuis une autre page),
  // on défile vers la section puis on nettoie l'URL.
  if (location.hash.length > 1) {
    var initialId = decodeURIComponent(location.hash.slice(1));
    window.requestAnimationFrame(function () {
      window.setTimeout(function () {
        if (scrollToId(initialId, false)) cleanUrl();
      }, 60);
    });
  }

  // Clic sur un lien d'ancre interne (href "#xxx" ou "/#xxx")
  document.querySelectorAll('a[href*="#"]').forEach(function (a) {
    var match = (a.getAttribute("href") || "").match(/^\/?#(.+)$/);
    if (!match) return;
    var id = match[1];
    a.addEventListener("click", function (e) {
      // Si la section est sur la page courante : défilement fluide + URL propre
      if (document.getElementById(id)) {
        e.preventDefault();
        scrollToId(id, true);
        cleanUrl();
        // Ferme le menu mobile si ouvert
        if (links && links.classList.contains("open")) {
          links.classList.remove("open");
          if (toggle) toggle.classList.remove("open");
        }
      }
      // Sinon (section sur l'accueil depuis une autre page) : navigation
      // normale vers "/#id", nettoyée au chargement par le bloc ci-dessus.
    });
  });

  /* ---------- Scroll-spy : surligne la section visible dans la nav ---------- */
  var spySections = document.querySelectorAll("main section[id]");
  var navAnchors = document.querySelectorAll(".nav-links a[href*='#']");
  if (
    "IntersectionObserver" in window &&
    spySections.length &&
    navAnchors.length
  ) {
    // Associe chaque id de section à son lien de nav (href du type "/#features")
    var linkById = {};
    navAnchors.forEach(function (a) {
      var hash = a.getAttribute("href").split("#")[1];
      if (hash) linkById[hash] = a;
    });

    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          var link = linkById[e.target.id];
          if (!link) return;
          if (e.isIntersecting) {
            navAnchors.forEach(function (a) {
              a.classList.remove("active");
            });
            link.classList.add("active");
          }
        });
      },
      { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
    );
    spySections.forEach(function (s) {
      if (linkById[s.id]) spy.observe(s);
    });
  }

  /* ---------- Année dynamique dans le footer ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
