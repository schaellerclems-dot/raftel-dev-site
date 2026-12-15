// Liens Google Play : colle l'adresse de chaque appli entre les guillemets dès qu'elle est publiée.
// Exemple : lunilo: "https://play.google.com/store/apps/details?id=xxx",
// Les boutons « Google Play » apparaissent alors automatiquement sur le site.
window.PLAY_LINKS = {
  "deuxsecondes-parent": "https://play.google.com/store/apps/details?id=com.deuxsecondes.parent",
  "deuxsecondes-enfant": "https://play.google.com/store/apps/details?id=com.deuxsecondes.child",
  "lunilo": "https://play.google.com/store/apps/details?id=com.rafteldeveloppement.lunilo"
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
