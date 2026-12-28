/* ============================================================
   GCOERC's MachineLens - AI Agent floating button
   ------------------------------------------------------------
   Shows a spinning MachineLens logo in the bottom-right corner.
   Clicking it opens the MachineLens AI Agent page.

   THIS FILE IS IDENTICAL ON EVERY WEBSITE. Do not edit it per machine.
   Per-site settings (machine id, agent address) live in agent-config.js.
   ============================================================ */
(function () {
    "use strict";
    if (window.__mlAgentFab) return;           // never add it twice
    window.__mlAgentFab = true;

    var cfg = window.MACHINELENS_AGENT || {};

    /* ---- message bubble timing (milliseconds) - change these if you like ---- */
    var FIRST_SHOW_DELAY = 1500;    // first time the bubble appears after the page loads
    var SHOW_FOR        = 7000;     // how long the bubble stays visible
    var REPEAT_EVERY    = 16000;    // then it appears again after this much time
    var script = document.currentScript;

    /* ---------- where is the agent? ---------- */
    function agentBase() {
        /* The assistant is part of the same application (same origin). */
        return (cfg.url || "/assistant/").replace(/\/?$/, "/");
    }

    function agentLink() {
        var q = [];
        if (cfg.machine) q.push("machine=" + encodeURIComponent(cfg.machine));
        q.push("back=" + encodeURIComponent(location.href));
        return agentBase() + "?" + q.join("&");
    }

    /* ---------- logo (taken from this site's own images folder) ---------- */
    var logo = cfg.logo || "";
    if (!logo && script && script.src) {
        logo = script.src.replace(/\/js\/agent-fab\.js.*$/, "/images/machinelens-favicon.png");
    }

    /* ---------- styles ---------- */
    var css = [
        "#ml-agent-fab{position:fixed;right:22px;bottom:22px;z-index:2147483000;width:62px;height:62px;",
        "display:block;border-radius:50%;text-decoration:none;-webkit-tap-highlight-color:transparent;",
        "margin-bottom:env(safe-area-inset-bottom,0px);margin-right:env(safe-area-inset-right,0px);",
        "transition:transform .2s ease}",
        "#ml-agent-fab:hover{transform:scale(1.05)}",
        "#ml-agent-fab:focus-visible{outline:2px solid #b8461a;outline-offset:4px}",
        "#ml-agent-fab .mlf-ring{display:none}",
        "#ml-agent-fab .mlf-disc{position:absolute;inset:0;border-radius:50%;background:#fbfaf6;border:1.5px solid #1c2530;",
        "box-shadow:4px 4px 0 #ebe6db;display:grid;place-items:center;overflow:hidden}",
        "#ml-agent-fab .mlf-logo{width:74%;height:74%;object-fit:contain}",
        "#ml-agent-fab .mlf-pulse{display:none}",
        "#ml-agent-fab .mlf-dot{position:absolute;right:1px;top:1px;width:13px;height:13px;border-radius:50%;",
        "background:#2e7d4f;border:2px solid #fbfaf6;z-index:2}",
        "#ml-agent-fab.offline .mlf-dot{background:#9aa3ad}",
        "#ml-agent-fab .mlf-tip{position:absolute;right:76px;top:50%;transform:translateY(-50%) translateX(8px);",
        "width:max-content;max-width:250px;background:#fbfaf6;color:#1c2530;border:1px solid #1c2530;border-left:3px solid #b8461a;",
        "padding:10px 14px;border-radius:3px;font:600 13.5px/1.3 'IBM Plex Sans','Segoe UI',Arial,sans-serif;",
        "box-shadow:4px 4px 0 #ebe6db;opacity:0;pointer-events:none;transition:opacity .25s,transform .25s}",
        "#ml-agent-fab:hover .mlf-tip,#ml-agent-fab.show-tip .mlf-tip{opacity:1;transform:translateY(-50%) translateX(0)}",
        "#ml-agent-fab .mlf-tip small{display:block;margin-top:3px;font-weight:400;font-size:12px;color:#4a5663}",
        "#ml-agent-fab .mlf-badge{position:absolute;left:-4px;bottom:-4px;z-index:2;padding:2px 7px;border-radius:2px;",
        "background:#b8461a;color:#fff;font:600 10.5px/1.3 'IBM Plex Mono',Consolas,monospace;letter-spacing:.8px;border:2px solid #f4f1ea}",
        "@media (max-width:600px){#ml-agent-fab{width:54px;height:54px;right:14px;bottom:14px}",
        "#ml-agent-fab .mlf-tip{right:0;top:auto;bottom:66px;transform:translateY(8px);max-width:210px;font-size:13px}",
        "#ml-agent-fab:hover .mlf-tip,#ml-agent-fab.show-tip .mlf-tip{transform:translateY(0)}}"
    ].join("");

    var helpText = cfg.machine
        ? "Ask me any doubt about this machine!"
        : "Ask me any doubt about the workshop machines!";

    function build() {
        var style = document.createElement("style");
        style.id = "ml-agent-fab-style";
        style.textContent = css;
        document.head.appendChild(style);

        var a = document.createElement("a");
        a.id = "ml-agent-fab";
        a.href = agentLink();
        a.setAttribute("aria-label", "Open MachineLens AI Agent");
        a.title = "MachineLens AI Agent";
        a.innerHTML =
            '<span class="mlf-pulse"></span>' +
            '<span class="mlf-ring"></span>' +
            '<span class="mlf-disc"><img class="mlf-logo" alt="" src="' + logo + '"></span>' +
            '<span class="mlf-dot"></span>' +
            '<span class="mlf-badge">AI</span>' +
            '<span class="mlf-tip">MachineLens AI assistant<small>' + helpText + '</small></span>';
        document.body.appendChild(a);

        /* keep the link correct if the page address changes (e.g. #hash) */
        a.addEventListener("click", function () { a.href = agentLink(); });

        /* the bubble pops up by itself, so students notice this is an AI agent */
        function showBubble() {
            a.classList.add("show-tip");
            setTimeout(function () { a.classList.remove("show-tip"); }, SHOW_FOR);
        }
        setTimeout(function () {
            showBubble();
            setInterval(showBubble, REPEAT_EVERY);
        }, FIRST_SHOW_DELAY);

        /* grey dot when the agent server is not running */
        function ping() {
            var ctrl = window.AbortController ? new AbortController() : null;
            var t = setTimeout(function () { if (ctrl) ctrl.abort(); }, 2500);
            fetch("/health?_=" + Date.now(),
                  { mode: "no-cors", cache: "no-store", signal: ctrl ? ctrl.signal : undefined })
                .then(function () { a.classList.remove("offline"); })
                .catch(function () { a.classList.add("offline"); })
                .then(function () { clearTimeout(t); });
        }
        ping();
        setInterval(ping, 15000);
    }

    if (document.body) build();
    else document.addEventListener("DOMContentLoaded", build);
})();