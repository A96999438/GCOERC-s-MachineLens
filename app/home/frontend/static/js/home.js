/* GCOERC's Machinelens Homepage
   Builds the machine cards from machines.json and shows live online/offline dots. */

(function () {
    var grid = document.getElementById("machineGrid");
    var summaryText = document.getElementById("summaryText");
    var summaryDot = document.getElementById("summaryDot");
    var machines = [];
    var state = {};

    // Every machine website is served by this same application.
    // A "url" in machines.json still overrides the built-in route.
    function urlFor(m) {
        if (m.url) return m.url.replace(/\/?$/, "/");
        return "/machines/" + m.id + "/";
    }

    function escapeHtml(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    function render() {
        grid.innerHTML = machines.map(function (m, i) {
            var num = String(i + 1).padStart(2, "0");
            return (
                '<a class="guide-card machine-card' + (i === 0 ? " featured-card" : "") + '" ' +
                'href="' + urlFor(m) + '" data-id="' + escapeHtml(m.id) + '">' +
                    '<div class="card-image" style="background-image:url(\'static/images/' + escapeHtml(m.image) + '\')">' +
                        '<span class="card-number">No. ' + num + '</span>' +
                    '</div>' +
                    '<div class="card-body">' +
                        '<p class="card-category">' + escapeHtml(m.category) + '</p>' +
                        '<h3>' + escapeHtml(m.name) + '</h3>' +
                        '<p class="card-text">' + escapeHtml(m.description) + '</p>' +
                    '</div>' +
                    '<div class="card-foot">' +
                        '<span class="card-state"><span class="status-dot wait"></span><em>Checking</em></span>' +
                        '<span class="card-action"><b>Open website</b><span>→</span></span>' +
                    '</div>' +
                '</a>'
            );
        }).join("");
    }

    // The header only says whether the machines are online; it never shows a count.
    function paint() {
        var online = 0;
        var known = 0;
        machines.forEach(function (m) {
            var card = grid.querySelector('[data-id="' + m.id + '"]');
            if (!card) return;
            var up = state[m.id];
            if (up !== undefined) known++;
            if (up) online++;
            card.classList.toggle("is-online", up === true);
            card.classList.toggle("is-offline", up === false);
            var dot = card.querySelector(".card-state .status-dot");
            dot.classList.toggle("wait", up === undefined);
            dot.classList.toggle("off", up === false);
            card.querySelector(".card-state em").textContent =
                up === true ? "Online" : up === false ? "Unavailable" : "Checking";
            card.querySelector(".card-action b").textContent =
                up === false ? "Temporarily unavailable" : "Open website";
        });
        var text = "Checking…";
        if (known) {
            text = online === machines.length ? "All machines online"
                 : online === 0 ? "Machines offline" : "Some machines offline";
        }
        summaryText.textContent = text;
        summaryDot.classList.toggle("off", known > 0 && online === 0);
        summaryDot.classList.toggle("wait", known === 0);
    }

    function ping(m) {
        var ctrl = new AbortController();
        var t = setTimeout(function () { ctrl.abort(); }, 2500);
        // no-cors: we only need to know whether the server answers, not read the reply.
        return fetch(urlFor(m) + "api/health?_=" + Date.now(),
                     { mode: "no-cors", cache: "no-store", signal: ctrl.signal })
            .then(function () { state[m.id] = true; })
            .catch(function () { state[m.id] = false; })
            .then(function () { clearTimeout(t); });
    }

    function refresh() { return Promise.all(machines.map(ping)).then(paint); }

    fetch("machines.json", { cache: "no-store" })
        .then(function (r) { return r.json(); })
        .then(function (data) {
            machines = data.machines || [];
            render(); paint();
            refresh();
            setInterval(refresh, 30000);
        })
        .catch(function () {
            grid.innerHTML = '<p class="load-error">Could not load machines.json. ' +
                'Start the application with: python run.py';
        });
})();