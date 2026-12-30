// Liens Google Play : colle l'adresse de chaque appli entre les guillemets dès qu'elle est publiée.
// Exemple : lunilo: "https://play.google.com/store/apps/details?id=xxx",
// Les boutons « Google Play » apparaissent alors automatiquement sur le site.
window.PLAY_LINKS = {
  "deuxsecondes-parent": "https://play.google.com/store/apps/details?id=com.deuxsecondes.parent",
  "deuxsecondes-enfant": "https://play.google.com/store/apps/details?id=com.deuxsecondes.child",
  "lunilo": "https://play.google.com/store/apps/details?id=com.rafteldeveloppement.lunilo",
  "doucereprise": "https://play.google.com/store/apps/details?id=com.rafteldeveloppement.doucereprise"
};
// Suivi des sources : ajoute un paramètre « referrer » aux liens Google Play,
// pour voir dans la Play Console d'où viennent les installations
// (Google Ads, Facebook, site…). La source est mémorisée pour la visite.
function raftelPlaySource() {
  var src = "site", medium = "web";
  try {
    var p = new URLSearchParams(location.search);
    if (p.get("gclid") || p.get("gbraid") || p.get("wbraid")) { src = "google_ads"; medium = "cpc"; }
    else if (p.get("utm_source")) { src = p.get("utm_source"); medium = p.get("utm_medium") || "referral"; }
    else if (document.referrer) {
      var h = new URL(document.referrer).hostname;
      if (h.indexOf("rafteldeveloppement.fr") === -1) {
        if (/facebook|fb\.|messenger/.test(h)) src = "facebook";
        else if (/instagram/.test(h)) src = "instagram";
        else if (/tiktok/.test(h)) src = "tiktok";
        else if (/google\./.test(h)) { src = "google"; medium = "organic"; }
        else src = h;
        medium = medium === "organic" ? medium : "referral";
      }
    }
    var saved = sessionStorage.getItem("raftel_src");
    if (src === "site" && saved) { var s = JSON.parse(saved); src = s[0]; medium = s[1]; }
    else if (src !== "site") sessionStorage.setItem("raftel_src", JSON.stringify([src, medium]));
  } catch (e) {}
  return { src: src, medium: medium };
}
function raftelTagPlayLink(url) {
  if (!url || url.indexOf("play.google.com/store/apps/details") === -1 || url.indexOf("referrer=") !== -1) return url;
  var s = raftelPlaySource();
  var page = (location.pathname.replace(/^\/|\.html$/g, "") || "accueil");
  var ref = "utm_source=" + s.src + "&utm_medium=" + s.medium + "&utm_campaign=site_" + page;
  return url + "&referrer=" + encodeURIComponent(ref);
}
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll('a[href*="play.google.com/store/apps/details"]').forEach(function (a) {
    a.href = raftelTagPlayLink(a.getAttribute("href"));
  });
  Object.keys(window.PLAY_LINKS).forEach(function (k) {
    var url = window.PLAY_LINKS[k];
    if (!url) return;
    document.querySelectorAll('[data-play="' + k + '"]').forEach(function (a) { a.href = raftelTagPlayLink(url); a.hidden = false; });
    var app = k.split("-")[0];
    document.querySelectorAll('[data-soon="' + app + '"]').forEach(function (e) { e.textContent = "Disponible sur Google Play"; });
  });
});

// ---------------------------------------------------------------------------
// Suivi des conversions Google Ads (« Clic vers Google Play »).
// La balise Google n'est chargée qu'après l'accord du visiteur (bandeau cookies,
// conforme aux recommandations de la CNIL : refuser est aussi simple qu'accepter,
// choix conservé 6 mois). Sans accord, aucun appel à Google n'est fait.
// ---------------------------------------------------------------------------
var RAFTEL_ADS_ID = "AW-18598929403";
var RAFTEL_ADS_CONVERSION = "AW-18598929403/vVcmCNjvhdIdEPvH1KRF";
var RAFTEL_CONSENT_DAYS = 182;
// Mettre true quand une campagne Google Ads est active : le bandeau cookies revient alors.
// À false, aucun bandeau et aucun appel à Google.
var RAFTEL_ADS_ACTIVE = false;

function raftelConsent() {
  try {
    var v = JSON.parse(localStorage.getItem("raftel_consent") || "null");
    if (v && Date.now() - v.t < RAFTEL_CONSENT_DAYS * 864e5) return v.ok;
  } catch (e) {}
  return null;
}

function raftelLoadAds() {
  if (!RAFTEL_ADS_ACTIVE || window.__raftelAds) return;
  window.__raftelAds = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag("js", new Date());
  window.gtag("config", RAFTEL_ADS_ID);
  var s = document.createElement("script");
  s.async = true;
  s.src = "https://www.googletagmanager.com/gtag/js?id=" + RAFTEL_ADS_ID;
  document.head.appendChild(s);
}

function raftelHideBanner() {
  var b = document.getElementById("raftel-cookies");
  if (b) b.remove();
}

function raftelSetConsent(ok) {
  try { localStorage.setItem("raftel_consent", JSON.stringify({ ok: ok, t: Date.now() })); } catch (e) {}
  raftelHideBanner();
  if (ok) raftelLoadAds();
}

function raftelShowBanner() {
  if (document.getElementById("raftel-cookies")) return;
  var b = document.createElement("div");
  b.id = "raftel-cookies";
  b.setAttribute("role", "dialog");
  b.setAttribute("aria-label", "Cookies");
  b.style.cssText = "position:fixed;left:12px;right:12px;bottom:12px;z-index:9999;max-width:560px;margin:0 auto;" +
    "background:#141A4D;color:#fff;border-radius:14px;padding:16px 18px;box-shadow:0 8px 30px rgba(0,0,0,.35);" +
    "font:14px/1.45 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif";
  b.innerHTML =
    '<p style="margin:0 0 12px">Nous aimerions utiliser un cookie Google Ads, uniquement pour savoir si nos publicités ' +
    'amènent des parents vers nos applis. Rien d\'autre. ' +
    '<a href="confidentialite.html#cookies" style="color:#9fd8ff">En savoir plus</a></p>' +
    '<div style="display:flex;gap:10px;justify-content:flex-end">' +
    '<button type="button" data-c="0" style="flex:1;max-width:160px;padding:9px 12px;border-radius:9px;border:1px solid #fff;background:transparent;color:#fff;font:inherit;font-weight:600;cursor:pointer">Refuser</button>' +
    '<button type="button" data-c="1" style="flex:1;max-width:160px;padding:9px 12px;border-radius:9px;border:1px solid #fff;background:#fff;color:#141A4D;font:inherit;font-weight:600;cursor:pointer">Accepter</button>' +
    '</div>';
  b.addEventListener("click", function (e) {
    var c = e.target.getAttribute && e.target.getAttribute("data-c");
    if (c !== null && c !== undefined) raftelSetConsent(c === "1");
  });
  document.body.appendChild(b);
}

// Pour un lien « Gérer mes cookies » : <a href="#" onclick="raftelCookieChoice();return false">
function raftelCookieChoice() {
  try { localStorage.removeItem("raftel_consent"); } catch (e) {}
  if (!RAFTEL_ADS_ACTIVE) {
    var l = document.querySelector('a[onclick*="raftelCookieChoice"]');
    if (l) l.textContent = "votre choix est effacé, aucun cookie publicitaire n'est utilisé en ce moment";
    return;
  }
  raftelShowBanner();
}

document.addEventListener("DOMContentLoaded", function () {
  var c = raftelConsent();
  if (c === true) raftelLoadAds();
  else if (c === null && RAFTEL_ADS_ACTIVE) raftelShowBanner();
});

// Un clic sur un bouton Google Play = une conversion (si le visiteur a accepté).
document.addEventListener("click", function (e) {
  var a = e.target.closest && e.target.closest('a[href*="play.google.com/store/apps/details"]');
  if (a && window.__raftelAds && window.gtag) {
    window.gtag("event", "conversion", { send_to: RAFTEL_ADS_CONVERSION, transport_type: "beacon" });
  }
}, true);

// ---------------------------------------------------------------------------
// Message adapté à l'appareil : les applis n'existent que sur Android.
// iPhone/iPad : on le dit et on propose d'envoyer le lien. Ordinateur : QR code.
// Android : bouton d'installation collé en bas une fois le bouton principal dépassé.
// ---------------------------------------------------------------------------
function raftelOS() {
  var u = navigator.userAgent;
  if (/Android|CrOS/i.test(u)) return "android";
  if (/iPhone|iPad|iPod/i.test(u) || (/Macintosh/i.test(u) && navigator.maxTouchPoints > 1)) return "ios";
  return "desktop";
}
document.addEventListener("DOMContentLoaded", function () {
  var os = raftelOS();
  document.querySelectorAll("[data-os]").forEach(function (e) { e.hidden = e.getAttribute("data-os") !== os; });
  document.querySelectorAll("[data-share]").forEach(function (a) {
    var url = a.getAttribute("data-share"), title = a.getAttribute("data-share-title");
    a.href = "mailto:?subject=" + encodeURIComponent(title) + "&body=" + encodeURIComponent(url);
    a.addEventListener("click", function (e) {
      if (!navigator.share) return;
      e.preventDefault();
      navigator.share({ title: title, url: url }).catch(function () {});
    });
  });
  var bar = document.querySelector("[data-sticky]"), cta = document.querySelector("[data-cta]");
  if (os === "android" && bar && cta && "IntersectionObserver" in window) {
    new IntersectionObserver(function (en) {
      var r = en[en.length - 1];
      bar.hidden = r.isIntersecting || r.boundingClientRect.top > 0;
    }).observe(cta);
  }
});
