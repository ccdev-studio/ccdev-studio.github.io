/* CCDEV Studio Open-Source OWASP _headers & CSP Policy Generator — 0 External Requests */
(function () {
  "use strict";
  function fallbackCopy(str) {
    var ta = document.createElement("textarea");
    ta.value = str;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    var ok = false;
    try {
      ta.focus();
      ta.select();
      ta.setSelectionRange(0, str.length);
      ok = Boolean(document.execCommand("copy"));
    } catch (e) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function buildPolicy() {
    var hostType = (document.getElementById("c-host") || {}).value || "cloudflare";
    var embedMode = (document.getElementById("c-embed") || {}).value || "none";
    var analytics = (document.getElementById("c-analytics") || {}).value || "none";
    var scriptSrc = analytics === "cf_rum" ? "'self' https://static.cloudflareinsights.com" : "'self'";
    var connectSrc = analytics === "cf_rum" ? "'self' https://cloudflareinsights.com" : "'self'";
    var baseCsp = "default-src 'self'; script-src " + scriptSrc + "; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src " + connectSrc + "; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";
    var embedCsp = baseCsp.replace("frame-ancestors 'none'", "frame-ancestors *");

    var out = "";
    if (hostType === "vercel") {
      var rules = [
        {
          source: "/(.*)",
          headers: [
            { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
            { key: "X-Content-Type-Options", value: "nosniff" },
            { key: "X-Frame-Options", value: "DENY" },
            { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
            { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
            { key: "Content-Security-Policy", value: baseCsp }
          ]
        }
      ];
      if (embedMode === "embed_route") {
        rules.push({
          source: "/embed/(.*)",
          headers: [
            { key: "Content-Security-Policy", value: embedCsp },
            { key: "Cross-Origin-Resource-Policy", value: "cross-origin" }
          ]
        });
      }
      out = JSON.stringify({ headers: rules }, null, 2);
      document.getElementById("c-fname").textContent = "vercel.json";
    } else {
      var lines = [
        "/*",
        "  Strict-Transport-Security: max-age=31536000; includeSubDomains",
        "  X-Content-Type-Options: nosniff",
        "  X-Frame-Options: DENY",
        "  Referrer-Policy: strict-origin-when-cross-origin",
        "  Cross-Origin-Opener-Policy: same-origin-allow-popups",
        "  Cross-Origin-Resource-Policy: same-origin",
        "  Permissions-Policy: camera=(), microphone=(), geolocation=()",
        "  Content-Security-Policy: " + baseCsp
      ];
      if (embedMode === "embed_route") {
        lines.push(
          "",
          "/embed",
          "  ! X-Frame-Options",
          "  ! Content-Security-Policy",
          "  ! Cross-Origin-Resource-Policy",
          "  Cross-Origin-Resource-Policy: cross-origin",
          "  Content-Security-Policy: " + embedCsp,
          "",
          "/embed/*",
          "  ! X-Frame-Options",
          "  ! Content-Security-Policy",
          "  ! Cross-Origin-Resource-Policy",
          "  Cross-Origin-Resource-Policy: cross-origin",
          "  Content-Security-Policy: " + embedCsp
        );
      }
      out = lines.join("\n");
      document.getElementById("c-fname").textContent = hostType === "netlify" ? "_headers (Netlify)" : "dist/_headers (Cloudflare Pages)";
    }
    document.getElementById("c-out").textContent = out;
    document.getElementById("c-mode").textContent = embedMode === "embed_route" ? "Root DENY + /embed/* *" : "Strict DENY";
    document.getElementById("c-script").textContent = analytics === "cf_rum" ? "strict + CF RUM" : "script-src 'self'";
  }

  ["c-host", "c-embed", "c-analytics"].forEach(function (id) {
    var n = document.getElementById(id);
    if (n) n.addEventListener("change", buildPolicy);
  });
  var copyBtn = document.getElementById("c-copy");
  if (copyBtn) {
    copyBtn.addEventListener("click", function () {
      var txt = (document.getElementById("c-out") || {}).textContent || "";
      function mark(ok) {
        copyBtn.textContent = ok ? "Copied ✓" : "Press Ctrl+C";
        setTimeout(function () { copyBtn.textContent = "Copy Security Headers"; }, 1800);
      }
      if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
        navigator.clipboard.writeText(txt).then(function () {
          mark(true);
        }).catch(function () {
          mark(fallbackCopy(txt));
        });
      } else {
        mark(fallbackCopy(txt));
      }
    });
  }
  buildPolicy();
})();
