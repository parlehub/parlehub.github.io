/*
 * Analytics consent. Google Analytics is not loaded, and sets no cookies, until
 * the visitor accepts. Include this on every page in place of the gtag snippet:
 *   <script src="/assets/consent.js" defer></script>
 * Any element with [data-cookie-settings] reopens the banner.
 */
(function () {
  var GA_ID = "G-K1NCXZH6M5";
  var KEY = "parle-analytics-consent";
  var MAX_AGE = 365 * 24 * 60 * 60 * 1000; // ask again after a year
  var loaded = false;
  var banner = null;

  function read() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY));
      if (saved && Date.now() - saved.at < MAX_AGE) return saved.choice;
    } catch (e) {}
    return null;
  }

  function write(choice) {
    try {
      localStorage.setItem(KEY, JSON.stringify({ choice: choice, at: Date.now() }));
    } catch (e) {}
  }

  function loadAnalytics() {
    window["ga-disable-" + GA_ID] = false;
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", GA_ID);
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
    document.head.appendChild(s);
  }

  function removeAnalytics() {
    window["ga-disable-" + GA_ID] = true;
    var parts = location.hostname.split(".");
    var domains = ["", location.hostname];
    if (parts.length > 1) domains.push("." + parts.slice(-2).join("."));
    document.cookie.split(";").forEach(function (pair) {
      var name = pair.split("=")[0].trim();
      if (name !== "_ga" && name.indexOf("_ga_") !== 0) return;
      domains.forEach(function (d) {
        document.cookie =
          name + "=; Max-Age=0; path=/" + (d ? "; domain=" + d : "");
      });
    });
  }

  function hide() {
    if (banner) banner.remove();
    banner = null;
  }

  function choose(choice) {
    write(choice);
    if (choice === "granted") loadAnalytics();
    else removeAnalytics();
    hide();
  }

  function show() {
    if (banner) return;
    banner = document.createElement("section");
    banner.className = "consent-banner";
    banner.setAttribute("aria-label", "Cookie choices");
    banner.innerHTML =
      "<p>We\u2019d like to use Google Analytics cookies to see how this site is used. " +
      "They are set only if you accept. " +
      '<a href="/privacy/#info-we-collect">Privacy Policy</a></p>' +
      '<div class="consent-actions">' +
      '<button type="button" data-choice="denied">Decline</button>' +
      '<button type="button" data-choice="granted">Accept</button>' +
      "</div>";
    banner.addEventListener("click", function (e) {
      var choice = e.target.getAttribute("data-choice");
      if (choice) choose(choice);
    });
    document.body.appendChild(banner);
  }

  document.addEventListener("click", function (e) {
    if (e.target.closest && e.target.closest("[data-cookie-settings]")) show();
  });

  var choice = read();
  if (choice === "granted") {
    loadAnalytics();
  } else {
    removeAnalytics(); // also clears cookies set before consent was asked for
    // A browser sending Global Privacy Control has already answered.
    if (!choice && !navigator.globalPrivacyControl) show();
  }
})();
