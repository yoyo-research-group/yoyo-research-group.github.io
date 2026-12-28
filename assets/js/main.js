/* YoYo Research Group — renders every page from window.SITE (assets/js/data.js). */
(function () {
  "use strict";
  var S = window.SITE;
  S.collaborations = S.collaborations || [];
  var page = document.body.getAttribute("data-page");

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function pubById(id) { for (var i = 0; i < S.publications.length; i++) if (S.publications[i].id === id) return S.publications[i]; return null; }
  function fmtMonth(ym) {
    var p = ym.split("-");
    var m = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][parseInt(p[1], 10) - 1];
    return m + " " + p[0];
  }
  function ext(url) { return /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : ""; }

  var ICONS = {
    scale: '<path d="M12 3v18M5 7h14M7 7l-3 7a3 3 0 0 0 6 0L7 7Zm10 0-3 7a3 3 0 0 0 6 0l-3-7ZM8 21h8"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    wave: '<path d="M2 12h2M6 8v8M10 5v14M14 9v6M18 7v10M22 12h-2"/>',
    people: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2A5 5 0 0 1 21 19"/>',
  };
  function icon(name) {
    return '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || "") + "</svg>";
  }

  /* ---------- Theme (light / dark / auto) ---------- */
  function getTheme() { try { return localStorage.getItem("yoyo-theme"); } catch (e) { return null; } }
  function setTheme(t) {
    if (t) document.documentElement.setAttribute("data-theme", t);
    else document.documentElement.removeAttribute("data-theme");
    try { t ? localStorage.setItem("yoyo-theme", t) : localStorage.removeItem("yoyo-theme"); } catch (e) {}
  }
  var saved = getTheme();
  if (saved) setTheme(saved);

  /* ---------- Shared header and footer ---------- */
  var NAV = [
    ["home", "index.html", "Home"],
    ["research", "index.html#research", "Research"],
    ["publications", "publications.html", "Publications"],
    ["resources", "resources.html", "Datasets & Models"],
    ["people", "people.html", "People"],
    ["timeline", "timeline.html", "Timeline"],
  ];
  var header = document.createElement("header");
  header.className = "site-header";
  header.innerHTML =
    '<div class="wrap"><a class="brand" href="index.html"><img src="assets/img/logo.webp" alt="" width="36" height="36">' + esc(S.name) + "</a>" +
    '<nav class="nav" aria-label="Main">' +
    NAV.map(function (n) {
      return '<a href="' + n[1] + '"' + (n[0] === page ? ' class="active" aria-current="page"' : "") + ">" + n[2] + "</a>";
    }).join("") +
    "</nav></div>";
  document.body.insertBefore(header, document.body.firstChild);

  var footer = document.createElement("footer");
  footer.className = "site-footer";
  footer.innerHTML =
    '<div class="wrap"><div>© ' + new Date().getFullYear() + " " + esc(S.name) + "</div>" +
    '<nav><a href="' + S.hf + '" target="_blank" rel="noopener">Hugging Face</a>' +
    (S.contact ? '<a href="mailto:' + esc(S.contact) + '">Contact</a>' : "") +
    '<button class="theme-toggle" type="button" id="themeToggle"></button></nav></div>';
  document.body.appendChild(footer);
  var tt = $("themeToggle");
  function labelTheme() {
    var t = getTheme();
    tt.textContent = t === "dark" ? "Theme: dark" : t === "light" ? "Theme: light" : "Theme: auto";
  }
  tt.addEventListener("click", function () {
    var t = getTheme();
    setTheme(t === null ? "dark" : t === "dark" ? "light" : null);
    labelTheme();
  });
  labelTheme();

  /* ---------- Publications ---------- */
  var memberShorts = S.people.map(function (p) { return p.short; });
  function authorsHTML(p) {
    var parts = p.authors.map(function (a) {
      var clean = a.replace(/\*$/, "");
      var star = a !== clean ? "*" : "";
      if (memberShorts.indexOf(clean) !== -1) return '<span class="me">' + esc(clean) + "</span>" + star;
      return esc(clean) + star;
    });
    return parts.join(", ") + (p.authorNote ? ' <span class="note">(' + esc(p.authorNote) + ")</span>" : "");
  }
  function pubHTML(p) {
    var links = Object.keys(p.links || {}).map(function (k) {
      return '<a href="' + esc(p.links[k]) + '"' + ext(p.links[k]) + ">" + esc(k) + "</a>";
    });
    if (!p.links || (!p.links.arXiv && !p.links.PDF && !p.links.Paper)) {
      links.push('<a href="https://scholar.google.com/scholar?q=' + encodeURIComponent('"' + p.title + '"') + '" target="_blank" rel="noopener">Scholar</a>');
    }
    var tags = (p.topics || []).map(function (t) { return S.topics[t]; }).filter(Boolean).join(" · ");
    return (
      '<li class="pub" id="' + esc(p.id) + '">' +
      '<div class="badge">' + esc(p.badge) + "</div><div>" +
      '<div class="pub-title">' + esc(p.title) + "</div>" +
      '<div class="pub-authors">' + authorsHTML(p) + "</div>" +
      (p.venue ? '<div class="pub-venue">' + esc(p.venue) + (p.venue.indexOf(String(p.year)) === -1 && !/20\d\d/.test(p.venue) ? ", " + p.year : "") + "</div>" : '<div class="pub-venue">' + p.year + "</div>") +
      '<div class="pub-links">' + links.join("") + (tags ? '<span class="tag">' + esc(tags) + "</span>" : "") + "</div>" +
      "</div></li>"
    );
  }

  /* ---------- Collaborating labs ---------- */
  function labHTML(c, withResourcesLink) {
    var papers = c.pubs.map(pubById).filter(Boolean).map(function (p) {
      return '<a href="publications.html#' + p.id + '">' + esc(p.title.split(":")[0]) + "</a>";
    }).join(", ");
    return (
      '<article class="lab"><img src="' + esc(c.logo) + '" alt="' + esc(c.short) + ' logo" width="72" height="72">' +
      "<div><h3>" + esc(c.name) + "</h3><p>" + esc(c.text) + "</p>" +
      '<div class="plinks"><a href="' + esc(c.hf) + '" target="_blank" rel="noopener">' + esc(c.short) + " on Hugging Face</a>" +
      (withResourcesLink ? '<a href="resources.html#' + esc(c.id) + '">Shared datasets</a>' : "") +
      (c.links || []).map(function (l) { return '<a href="' + esc(l[1]) + '"' + ext(l[1]) + ">" + esc(l[0]) + "</a>"; }).join("") +
      "</div>" + (papers && withResourcesLink ? '<div class="lab-papers">Joint papers: ' + papers + "</div>" : "") +
      "</div></article>"
    );
  }

  /* ---------- Home ---------- */
  if (page === "home") {
    $("about").textContent = S.about;
    $("stats").innerHTML = [
      [S.publications.length, "publications"],
      [S.datasets.length, "open datasets"],
      [S.models.length, "released models"],
      [S.people.length, "core members"],
    ].map(function (s) { return '<div class="stat"><b>' + s[0] + "</b><span>" + s[1] + "</span></div>"; }).join("");

    $("themes").innerHTML = S.themes.map(function (t) {
      return (
        '<article class="theme"><div class="theme-icon">' + icon(t.icon) + "</div>" +
        "<h3>" + esc(t.title) + "</h3><p>" + esc(t.text) + "</p><ul>" +
        t.pubs.map(function (id) {
          var p = pubById(id);
          if (!p) return "";
          var short = p.title.split(":")[0];
          if (short.length > 60) short = short.slice(0, 57) + "…";
          return '<li><a href="publications.html#' + p.id + '">' + esc(short) + "</a> <span class=\"tag\">" + esc(p.badge) + "</span></li>";
        }).join("") +
        "</ul></article>"
      );
    }).join("");

    var NEWS_SHOWN = 6;
    function renderNews(all) {
      var items = all ? S.news : S.news.slice(0, NEWS_SHOWN);
      $("news").innerHTML = items.map(function (n) {
        return '<li><time datetime="' + n.date + '">' + fmtMonth(n.date) + "</time><div>" + n.text + "</div></li>";
      }).join("");
    }
    renderNews(false);
    var more = $("newsMore");
    if (S.news.length <= NEWS_SHOWN) more.hidden = true;
    more.addEventListener("click", function () {
      var open = more.getAttribute("aria-expanded") === "true";
      renderNews(!open);
      more.setAttribute("aria-expanded", String(!open));
      more.textContent = open ? "Show all news" : "Show less";
    });

    var selected = ["symphony", "azb", "subtle", "pbbq"];
    $("selected").innerHTML = selected.map(pubById).filter(Boolean).map(pubHTML).join("");
  }

  /* ---------- Timeline page ---------- */
  if (page === "timeline") {
    var TYPES = { paper: "Paper", dataset: "Dataset", model: "Model", collaboration: "Collaboration", milestone: "Milestone" };
    var LANES = [["paper", "Papers"], ["data", "Datasets & models"], ["mile", "Milestones"]];
    var LANE_OF = { paper: "paper", dataset: "data", model: "data", collaboration: "mile", milestone: "mile" };
    var years = [];
    (S.timeline || []).forEach(function (t, i) {
      t.i = i;
      var y = t.date.slice(0, 4);
      if (!years.length || years[years.length - 1].y !== y) years.push({ y: y, items: [] });
      years[years.length - 1].items.push(t);
    });
    $("timeline").innerHTML = years.map(function (g) {
      return '<section class="tl-year"><h2>' + g.y + '</h2><ol class="tl">' + g.items.map(function (t) {
        var pics = function (list, cls) {
          return list ? '<div class="' + cls + '">' + list.map(function (p) { return '<img src="' + esc(p[0]) + '" alt="' + esc(p[1]) + '" title="' + esc(p[1]) + '" width="64" height="64" loading="lazy">'; }).join("") + "</div>" : "";
        };
        var visual = t.img
          ? '<button type="button" class="tl-fig" aria-label="Enlarge figure: ' + esc(t.alt || t.title) + '"><img src="' + esc(t.img) + '" alt="' + esc(t.alt || t.title) + '" loading="lazy"></button>'
          : pics(t.photos, "tl-photos") + pics(t.logos, "tl-logos");
        return '<li id="tl-' + t.i + '" data-lane="' + LANE_OF[t.type] + '" class="lane-' + LANE_OF[t.type] + " tl-" + esc(t.type) + (visual ? " has-visual" : "") + '"><div class="tl-body"><div class="tl-meta"><time datetime="' + t.date + '">' + fmtMonth(t.date) + "</time><span>" + TYPES[t.type] + (t.upcoming ? " · Forthcoming" : "") + "</span></div>" +
          "<h3>" + (t.url ? '<a href="' + esc(t.url) + '"' + ext(t.url) + ">" + esc(t.title) + "</a>" : esc(t.title)) + "</h3>" +
          (t.text ? "<p>" + esc(t.text) + "</p>" : "") + "</div>" + visual + "</li>";
      }).join("") + "</ol></section>";
    }).join("");
    setupTimeline(LANES, LANE_OF, TYPES);
  }

  /* Interactive layer: filters, clickable map, scroll effects, enlarged figures */
  function setupTimeline(LANES, LANE_OF, TYPES) {
    var items = S.timeline, map = $("tlMap"), lane = "all";
    var calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var entries = [].slice.call(document.querySelectorAll(".tl li"));

    /* Map: one dot per entry, by month, in three lanes */
    map.innerHTML = '<div class="tl-plot"></div><div class="tl-tip" hidden><b></b><span></span></div><figcaption>Each point is an entry. Select one to jump to it.</figcaption>';
    var plot = map.firstChild, tip = map.children[1], dots = [], hot = null;
    function months(d) { return +d.slice(0, 4) * 12 + +d.slice(5, 7) - 1; }
    var all = items.map(function (t) { return months(t.date); });
    var lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);

    function draw(animate) {
      var W = plot.clientWidth, r = W < 560 ? 5 : 7, pad = r + 4, H = 62, base = 44, bottom = LANES.length * H + 4;
      var x = function (m) { return pad + (m - lo) / (hi - lo) * (W - 2 * pad); };
      var svg = '<svg width="' + W + '" height="' + (bottom + 24) + '" role="group" aria-label="Map of timeline entries by date">';
      for (var y = Math.ceil(lo / 12); y * 12 <= hi; y++) {
        svg += '<line class="grid" x1="' + x(y * 12) + '" x2="' + x(y * 12) + '" y1="0" y2="' + bottom + '"/><text class="year" text-anchor="middle" x="' + x(y * 12) + '" y="' + (bottom + 18) + '">' + y + "</text>";
      }
      LANES.forEach(function (l, i) {
        svg += '<line class="rail" x1="0" x2="' + W + '" y1="' + (i * H + base) + '" y2="' + (i * H + base) + '"/><text class="lane" x="0" y="' + (i * H + 16) + '">' + esc(l[1]) + "</text>";
      });
      var used = {};
      dots = [];
      items.slice().reverse().forEach(function (t, n) {
        var k = LANE_OF[t.type], li = LANES.map(function (l) { return l[0]; }).indexOf(k), key = k + t.date;
        used[key] = (used[key] || 0) + 1;
        var cx = x(months(t.date)), cy = li * H + base - (used[key] - 1) * (2 * r + 3);
        dots.push({ t: t, x: cx, y: cy, r: r });
        svg += '<a href="#tl-' + t.i + '" data-i="' + t.i + '" class="dot lane-' + k + (t.upcoming ? " upcoming" : "") + '" aria-label="' + esc(fmtMonth(t.date) + ", " + TYPES[t.type] + ": " + t.title) + '">' +
          '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + (animate && !calm ? ' class="pop" style="animation-delay:' + n * 30 + 'ms"' : "") + "/></a>";
      });
      plot.innerHTML = svg + "</svg>";
      dots.forEach(function (d) { d.el = plot.querySelector('[data-i="' + d.t.i + '"]'); });
      paint();
    }
    function on(d) { return lane === "all" || LANE_OF[d.t.type] === lane; }
    function paint() { dots.forEach(function (d) { d.el.classList.toggle("off", !on(d)); d.el.setAttribute("tabindex", on(d) ? "0" : "-1"); }); }
    function show(d) {
      if (hot === d) return;
      if (hot) hot.el.classList.remove("hot");
      hot = d;
      tip.hidden = !d;
      plot.style.cursor = d ? "pointer" : "";
      if (!d) return;
      d.el.classList.add("hot");
      tip.children[0].textContent = d.t.title;
      tip.children[1].textContent = fmtMonth(d.t.date) + " · " + TYPES[d.t.type] + (d.t.upcoming ? " · Forthcoming" : "");
      var half = tip.offsetWidth / 2;
      tip.style.left = Math.max(half, Math.min(plot.clientWidth - half, d.x)) + plot.offsetLeft + "px";
      tip.style.top = d.y - d.r - 8 + plot.offsetTop + "px";
    }
    function nearest(e) {
      var b = plot.getBoundingClientRect(), best = null, bd = 28;
      dots.filter(on).forEach(function (d) { var q = Math.hypot(e.clientX - b.left - d.x, e.clientY - b.top - d.y); if (q < bd) { bd = q; best = d; } });
      return best;
    }
    function jump(d) {
      var el = $("tl-" + d.t.i);
      el.classList.add("in");
      el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      entries.forEach(function (n) { n.classList.remove("flash"); });
      void el.offsetWidth;
      el.classList.add("flash");
      var link = el.querySelector("h3 a");
      if (link) link.focus({ preventScroll: true });
    }
    plot.addEventListener("pointermove", function (e) { show(nearest(e)); });
    plot.addEventListener("pointerleave", function () { show(null); });
    plot.addEventListener("focusin", function (e) {
      var a = e.target.closest(".dot");
      if (a) show(dots.filter(function (d) { return d.el === a; })[0]);
    });
    plot.addEventListener("focusout", function () { show(null); });
    plot.addEventListener("click", function (e) {
      e.preventDefault();
      var a = e.target.closest(".dot");
      var d = e.detail === 0 && a ? dots.filter(function (d) { return d.el === a; })[0] : nearest(e);
      if (d) { show(null); jump(d); }
    });
    draw(true);
    var width = plot.clientWidth;
    window.addEventListener("resize", function () { if (plot.clientWidth !== width) { width = plot.clientWidth; show(null); draw(false); } progress(); });

    /* Filters apply to the map and the list */
    var bar = $("tlFilter");
    bar.innerHTML = [["all", "All"]].concat(LANES).map(function (l) {
      var n = l[0] === "all" ? items.length : items.filter(function (t) { return LANE_OF[t.type] === l[0]; }).length;
      return '<button type="button" class="chip" data-lane="' + l[0] + '" aria-pressed="' + (l[0] === "all") + '">' + esc(l[1]) + " " + n + "</button>";
    }).join("");
    bar.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      lane = b.getAttribute("data-lane");
      [].forEach.call(bar.children, function (c) { c.setAttribute("aria-pressed", String(c === b)); });
      entries.forEach(function (li) { li.hidden = lane !== "all" && li.getAttribute("data-lane") !== lane; });
      [].forEach.call(document.querySelectorAll(".tl-year"), function (s) { s.hidden = !s.querySelector("li:not([hidden])"); });
      paint();
      progress();
    });

    /* Entries fade in, and the line fills, as you scroll */
    if (!calm && "IntersectionObserver" in window) {
      $("timeline").classList.add("reveal");
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
      }, { rootMargin: "0px 0px -6% 0px" });
      entries.forEach(function (li) { io.observe(li); });
    }
    var lists = [].slice.call(document.querySelectorAll(".tl"));
    function progress() {
      var mid = window.innerHeight * 0.6;
      var end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      lists.forEach(function (l) {
        var b = l.getBoundingClientRect();
        l.style.setProperty("--p", end ? 1 : b.height ? Math.max(0, Math.min(1, (mid - b.top) / b.height)) : 0);
      });
    }
    window.addEventListener("scroll", progress, { passive: true });
    progress();

    /* Enlarged figures */
    var box = $("lightbox");
    $("timeline").addEventListener("click", function (e) {
      var f = e.target.closest(".tl-fig");
      if (!f) return;
      var from = f.querySelector("img"), to = box.querySelector("img");
      to.src = from.src;
      to.alt = from.alt;
      box.showModal();
    });
    box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
    $("lightboxClose").addEventListener("click", function () { box.close(); });
  }

  /* ---------- Publications page ---------- */
  if (page === "publications") {
    var active = "all";
    var q = "";
    var chipKeys = ["all"].concat(Object.keys(S.topics));
    $("chips").innerHTML = chipKeys.map(function (k) {
      return '<button type="button" class="chip" data-topic="' + k + '" aria-pressed="' + (k === "all") + '">' + (k === "all" ? "All" : esc(S.topics[k])) + "</button>";
    }).join("");

    function render() {
      var list = S.publications.filter(function (p) {
        if (active !== "all" && p.topics.indexOf(active) === -1) return false;
        if (!q) return true;
        var hay = (p.title + " " + p.authors.join(" ") + " " + p.venue + " " + p.badge + " " + p.year).toLowerCase();
        return hay.indexOf(q) !== -1;
      });
      if (!list.length) { $("pubList").innerHTML = '<p class="empty">No publications match.</p>'; return; }
      var years = [];
      list.forEach(function (p) { if (years.indexOf(p.year) === -1) years.push(p.year); });
      years.sort(function (a, b) { return b - a; });
      $("pubList").innerHTML = years.map(function (y) {
        return '<h2 class="year-head">' + y + '</h2><ol class="pubs">' +
          list.filter(function (p) { return p.year === y; }).map(pubHTML).join("") + "</ol>";
      }).join("");
      $("count").textContent = list.length + " of " + S.publications.length;
    }
    $("chips").addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      active = b.getAttribute("data-topic");
      Array.prototype.forEach.call(document.querySelectorAll(".chip"), function (c) {
        c.setAttribute("aria-pressed", String(c === b));
      });
      render();
    });
    $("search").addEventListener("input", function (e) { q = e.target.value.trim().toLowerCase(); render(); });
    render();
    if (location.hash) {
      var el = document.querySelector(location.hash);
      if (el) { el.scrollIntoView(); el.style.background = "var(--accent-soft)"; el.style.borderRadius = "8px"; }
    }
  }

  /* ---------- Resources page ---------- */
  if (page === "resources") {
    function renderDatasets() {
      $("datasets").innerHTML = S.datasets.map(function (d) {
        var url = S.hf.replace("huggingface.co/", "huggingface.co/datasets/") + "/" + d.id;
        var p = d.paper ? pubById(d.paper) : null;
        return (
          '<article class="card"><h3><a href="' + url + '" target="_blank" rel="noopener">' + esc(d.name) + "</a></h3>" +
          "<p>" + esc(d.desc) + "</p>" +
          '<div class="facts">' + d.facts.map(function (f) { return "<span>" + esc(f) + "</span>"; }).join("") + "</div>" +
          '<div class="card-foot"><span>' + (p ? 'Paper: <a href="publications.html#' + p.id + '">' + esc(p.badge) + "</a>" : "Dataset release") + "</span>" +
          '<span class="stats-inline"><span title="All-time downloads">↓ ' + d.downloads.toLocaleString() + "</span></span></div></article>"
        );
      }).join("");
    }
    function renderModels() {
      $("modelRows").innerHTML = S.models.map(function (m) {
        var url = m.repo ? "https://huggingface.co/" + m.repo : S.hf + "/" + m.id;
        return "<tr><td><a href=\"" + url + '" target="_blank" rel="noopener"><code>' + esc(m.repo || m.id) + "</code></a></td><td>" + esc(m.base) + "</td><td>" + esc(m.variant) + '</td><td class="num">' + m.downloads + "</td></tr>";
      }).join("");
    }
    function renderTotals() {
      function sum(arr) { return arr.reduce(function (t, x) { return t + (x.downloads || 0); }, 0); }
      var allDatasets = S.collaborations.reduce(function (all, c) { return all.concat(c.datasets); }, S.datasets);
      $("dlTotals").innerHTML = [
        [sum(allDatasets), "dataset downloads", allDatasets.length + " datasets incl. collaborations, all time"],
        [sum(S.models), "model downloads", S.models.length + " models, all time"],
      ].map(function (t) {
        return '<div class="stat"><b>' + t[0].toLocaleString() + "</b><span>" + t[1] + '</span><span class="stat-sub">' + t[2] + "</span></div>";
      }).join("");
    }
    function renderCollabs() {
      $("collabs").innerHTML = S.collaborations.map(function (c) {
        return (
          '<section class="block" id="' + esc(c.id) + '">' +
          '<div class="section-head"><h2>In collaboration with ' + esc(c.short) + "</h2></div>" +
          labHTML(c, false) +
          '<div class="cards" style="margin-top:20px">' +
          c.datasets.map(function (d) {
            var url = c.hf.replace("huggingface.co/", "huggingface.co/datasets/") + "/" + d.id;
            return (
              '<article class="card"><h3><a href="' + url + '" target="_blank" rel="noopener">' + esc(d.name) + "</a></h3>" +
              "<p>" + esc(d.desc) + "</p>" +
              '<div class="card-foot"><span>Paper: <a href="publications.html#court">COLING WS</a> · Hosted by ' + esc(c.short) + "</span>" +
              '<span class="stats-inline"><span title="All-time downloads">↓ ' + d.downloads.toLocaleString() + "</span></span></div></article>"
            );
          }).join("") +
          "</div></section>"
        );
      }).join("");
    }
    renderDatasets();
    renderModels();
    renderCollabs();
    renderTotals();
    if (location.hash) { var target = document.querySelector(location.hash); if (target) target.scrollIntoView(); }

    // Refresh counts live from the Hugging Face API; the numbers in data.js are the fallback.
    function refresh(kind, arr, author) {
      author = author || "yoyo-research-group";
      return fetch("https://huggingface.co/api/" + kind + "?author=" + author + "&limit=100&expand%5B%5D=downloadsAllTime")
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (rows) {
          rows.forEach(function (row) {
            arr.forEach(function (x) {
              if ((x.repo || author + "/" + x.id) === row.id) { x.downloads = row.downloadsAllTime || 0; }
            });
          });
        });
    }
    // Models hosted on other accounts (e.g. a member's own profile) are refreshed from that account.
    var modelOwners = [];
    S.models.forEach(function (m) {
      var owner = m.repo && m.repo.split("/")[0];
      if (owner && modelOwners.indexOf(owner) === -1) modelOwners.push(owner);
    });
    var jobs = [refresh("datasets", S.datasets), refresh("models", S.models)]
      .concat(modelOwners.map(function (o) { return refresh("models", S.models, o); }))
      .concat(S.collaborations.map(function (c) { return refresh("datasets", c.datasets, c.short); }));
    Promise.all(jobs)
      .then(function () { renderDatasets(); renderModels(); renderCollabs(); renderTotals(); $("liveNote").textContent = "All-time download counts are fetched live from Hugging Face."; })
      .catch(function () {});
  }

  /* ---------- People page ---------- */
  if (page === "people") {
    $("people").innerHTML = S.people.map(function (p) {
      return (
        '<article class="person"><img src="' + esc(p.img) + '" alt="Photo of ' + esc(p.name) + '" width="104" height="104">' +
        "<div><h3>" + esc(p.name) + '</h3><div class="aff">' + esc(p.affiliation) + "</div>" +
        '<div class="interests">' + p.interests.map(function (i) { return "<span>" + esc(i) + "</span>"; }).join("") + "</div>" +
        '<div class="plinks">' + Object.keys(p.links).map(function (k) {
          return '<a href="' + esc(p.links[k]) + '" target="_blank" rel="noopener">' + esc(k) + "</a>";
        }).join("") +
        '<a href="publications.html?author=' + encodeURIComponent(p.short) + '" data-author="' + esc(p.short) + '">Publications</a></div></div></article>'
      );
    }).join("");
    $("labs").innerHTML = S.collaborations.map(function (c) { return labHTML(c, true); }).join("");
    $("collab").innerHTML = S.collaborators.map(function (c) {
      return "<li>" + esc(c[0]) + (c[1] ? " <span>· " + esc(c[1]) + "</span>" : "") + "</li>";
    }).join("");
    $("allCollab").innerHTML = (S.allCollaborators || []).map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("");
    $("join").innerHTML = S.contact
      ? 'Interested in collaborating? Email us at <a href="mailto:' + esc(S.contact) + '">' + esc(S.contact) + "</a>."
      : 'Interested in collaborating or using our resources? Reach us through our <a href="' + S.hf + '" target="_blank" rel="noopener">Hugging Face organization</a>.';
  }

  /* Publications page: ?author= pre-fills the search box */
  if (page === "publications") {
    var m = location.search.match(/[?&]author=([^&]+)/);
    if (m) {
      var s = $("search");
      s.value = decodeURIComponent(m[1]);
      s.dispatchEvent(new Event("input"));
    }
  }
})();
