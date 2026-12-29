/* CCDEV Studio Open-Source B2B Video Specs Engine — Zero Dependencies */
(function () {
  "use strict";
  const P = {"saas_hero_16x9": {"label": "SaaS Homepage Hero Loop (16:9)", "width": 1920, "height": 1080, "fps": 30, "default_sec": 12, "target_mb": 10.0, "audio_kbps": 128, "safe_note": "Keep primary CTA/headline inside center 80%; always export +faststart with JPEG poster < 90 KB.", "crf": 22}, "linkedin_square_1x1": {"label": "LinkedIn Sponsored Square (1:1)", "width": 1080, "height": 1080, "fps": 30, "default_sec": 35, "target_mb": 18.0, "audio_kbps": 128, "safe_note": "Reserve bottom 18% free of captions/KPIs so mobile LinkedIn overlays never crop copy.", "crf": 21}, "vertical_feed_9x16": {"label": "Mobile Vertical Feed (9:16)", "width": 1080, "height": 1920, "fps": 30, "default_sec": 30, "target_mb": 20.0, "audio_kbps": 128, "safe_note": "Top 12% & bottom 20% hold platform UI; lock headlines at >= 34px inside middle safe zone.", "crf": 21}, "product_hunt_16x9": {"label": "Product Hunt Gallery (16:9)", "width": 1920, "height": 1080, "fps": 30, "default_sec": 60, "target_mb": 32.0, "audio_kbps": 160, "safe_note": "Hook on the concrete problem screen at 0.0s; show product payoff before 20s.", "crf": 20}};
  const clamp = (raw, lo, hi, fb) => {
    const s = String(raw ?? "").trim();
    if (!s) return fb;
    const v = Number(s);
    return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : fb;
  };
  function syncPreset() {
    const k = document.getElementById("s-preset").value;
    const p = P[k] || P.saas_hero_16x9;
    document.getElementById("s-dur").value = String(p.default_sec);
    document.getElementById("s-mb").value = String(p.target_mb);
    document.getElementById("s-audio").value = String(p.audio_kbps);
    render(false);
  }
  function render(syncDom) {
    const k = document.getElementById("s-preset").value;
    const p = P[k] || P.saas_hero_16x9;
    const durEl = document.getElementById("s-dur");
    const mbEl = document.getElementById("s-mb");
    const akEl = document.getElementById("s-audio");
    const dur = clamp(durEl.value, 0.5, 3600, p.default_sec);
    const mb = clamp(mbEl.value, 0.1, 500, p.target_mb);
    const ak = Math.round(clamp(akEl.value, 0, 512, p.audio_kbps));
    if (syncDom) {
      durEl.value = String(dur);
      mbEl.value = String(mb);
      akEl.value = String(ak);
    }
    const totalKbps = (mb * 8192) / dur;
    const vkb = Math.max(250, Math.min(100000, Math.round(totalKbps - ak)));
    const maxK = Math.round(vkb * 1.25);
    const bufK = Math.round(vkb * 2);
    const minPossibleMb = ((250 + ak) * dur) / 8192;
    const warn = minPossibleMb > mb + 1e-9
      ? ` — Warning: target ${mb} MB is below floor bitrate (~${minPossibleMb.toFixed(2)} MB min at 250k video + ${ak}k audio).`
      : "";
    document.getElementById("o-vkb").textContent = vkb.toLocaleString("en-US") + " kbps";
    document.getElementById("o-max").textContent = maxK.toLocaleString("en-US") + " / " + bufK.toLocaleString("en-US") + "k";
    document.getElementById("o-dim").textContent = p.width + "×" + p.height;
    document.getElementById("o-note").textContent = "Safe zone: " + p.safe_note + warn;
    const audioPart = ak > 0 ? `-c:a aac -b:a ${ak}k` : "-an";
    document.getElementById("o-cmd").textContent =
      `ffmpeg -i master.mov -vf scale=${p.width}:${p.height} -r ${p.fps} -c:v libx264 -b:v ${vkb}k -maxrate ${maxK}k -bufsize ${bufK}k -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart ${audioPart} ${k}.mp4`;
  }
  function fallbackCopy(txt) {
    try {
      const ta = document.createElement("textarea");
      ta.value = txt;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-9999px";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const ok = Boolean(document.execCommand && document.execCommand("copy"));
      document.body.removeChild(ta);
      return ok;
    } catch (_e) {
      return false;
    }
  }
  function flashCopy(btn, label) {
    btn.textContent = label;
    window.setTimeout(() => { btn.textContent = "Copy FFmpeg Command"; }, 1600);
  }
  document.getElementById("s-preset").addEventListener("change", syncPreset);
  ["s-dur", "s-mb", "s-audio"].forEach((id) => {
    const node = document.getElementById(id);
    node.addEventListener("input", () => render(false));
    node.addEventListener("change", () => render(true));
    node.addEventListener("blur", () => render(true));
  });
  document.getElementById("btn-copy").addEventListener("click", (e) => {
    const btn = e.currentTarget;
    const txt = document.getElementById("o-cmd").textContent || "";
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(txt).then(
        () => flashCopy(btn, "Copied ✓"),
        () => flashCopy(btn, fallbackCopy(txt) ? "Copied ✓" : "Copy blocked")
      );
      return;
    }
    flashCopy(btn, fallbackCopy(txt) ? "Copied ✓" : "Copy blocked");
  });
  syncPreset();
})();
