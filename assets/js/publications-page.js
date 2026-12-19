/* ==========================================================================
   Publications page — search, year filter, pagination.
   Depends on PUBLICATIONS (assets/js/publications.js).
   ========================================================================== */
(function () {
  "use strict";

  var data = typeof PUBLICATIONS !== "undefined" ? PUBLICATIONS : [];
  var PER_PAGE = 8;
  var state = { query: "", year: "all", page: 1 };

  var searchInput = document.getElementById("pubSearch");
  var yearSelect = document.getElementById("pubYearFilter");
  var countEl = document.getElementById("pubCount");
  var resultsEl = document.getElementById("pubResults");
  var emptyEl = document.getElementById("pubEmpty");
  var pagerEl = document.getElementById("pubPager");
  if (!resultsEl || !pagerEl) return;

  function escapeHTML(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* populate year filter */
  var years = [];
  data.forEach(function (p) {
    if (years.indexOf(p.year) === -1) years.push(p.year);
  });
  years.sort(function (a, b) { return b - a; });
  if (yearSelect) {
    years.forEach(function (y) {
      var opt = document.createElement("option");
      opt.value = String(y);
      opt.textContent = y;
      yearSelect.appendChild(opt);
    });
  }

  function filtered() {
    var q = state.query.trim().toLowerCase();
    return data.filter(function (p) {
      var matchesYear = state.year === "all" || String(p.year) === String(state.year);
      if (!matchesYear) return false;
      if (!q) return true;
      return (
        String(p.title).toLowerCase().indexOf(q) !== -1 ||
        String(p.authors).toLowerCase().indexOf(q) !== -1 ||
        String(p.journal).toLowerCase().indexOf(q) !== -1
      );
    });
  }

  function renderPageButtons(totalPages) {
    var html = "";
    html += '<button type="button" class="pager-btn" data-page="prev" ' + (state.page === 1 ? "disabled" : "") + ' aria-label="Previous page">← Prev</button>';
    for (var i = 1; i <= totalPages; i++) {
      html += '<button type="button" class="pager-btn' + (i === state.page ? " active" : "") + '" data-page="' + i + '"' + (i === state.page ? ' aria-current="page"' : "") + '>' + i + "</button>";
    }
    html += '<button type="button" class="pager-btn" data-page="next" ' + (state.page === totalPages ? "disabled" : "") + ' aria-label="Next page">Next →</button>';
    html += '<span class="pager-info">Page ' + state.page + " of " + totalPages + "</span>";
    pagerEl.innerHTML = html;
  }

  function render() {
    var list = filtered();
    var totalPages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > totalPages) state.page = totalPages;
    var start = (state.page - 1) * PER_PAGE;
    var slice = list.slice(start, start + PER_PAGE);

    if (countEl) {
      countEl.textContent =
        list.length === data.length
          ? data.length + " publications"
          : "Showing " + list.length + " of " + data.length;
    }
    if (emptyEl) emptyEl.hidden = list.length !== 0;

    resultsEl.innerHTML = slice
      .map(function (p, i) {
        var idx = start + i + 1;
        var indexLabel = "#" + (idx < 10 ? "0" + idx : idx);
        var side = p.doi
          ? '<a class="doi-btn" href="https://doi.org/' + encodeURIComponent(p.doi) + '" target="_blank" rel="noopener">View DOI <span aria-hidden="true">↗</span></a>'
          : '<span class="muted">Full text on request</span>';
        return (
          '<article class="pub-item reveal in-view" style="animation-delay:' + Math.min(i * 0.05, 0.3) + 's">' +
            '<div class="pub-item-year"><span class="y">' + escapeHTML(p.year) + '</span><span class="idx">' + indexLabel + "</span></div>" +
            '<div class="pub-item-main">' +
              "<h3>" + escapeHTML(p.title) + "</h3>" +
              '<p class="pub-item-authors">' + escapeHTML(p.authors) + "</p>" +
              '<p class="pub-item-journal">' + escapeHTML(p.journal) + "</p>" +
            "</div>" +
            '<div class="pub-item-side">' + side + "</div>" +
          "</article>"
        );
      })
      .join("");

    renderPageButtons(totalPages);
  }

  if (pagerEl) {
    pagerEl.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-page]");
      if (!btn || btn.disabled) return;
      var target = btn.getAttribute("data-page");
      var totalPages = Math.max(1, Math.ceil(filtered().length / PER_PAGE));
      if (target === "prev") state.page = Math.max(1, state.page - 1);
      else if (target === "next") state.page = Math.min(totalPages, state.page + 1);
      else state.page = parseInt(target, 10) || 1;
      render();
      var top = resultsEl.getBoundingClientRect().top + window.scrollY - 120;
      window.scrollTo({ top: top, behavior: "smooth" });
    });
  }

  if (searchInput) {
    var timer = null;
    searchInput.addEventListener("input", function () {
      window.clearTimeout(timer);
      timer = window.setTimeout(function () {
        state.query = searchInput.value;
        state.page = 1;
        render();
      }, 140);
    });
  }

  if (yearSelect) {
    yearSelect.addEventListener("change", function () {
      state.year = yearSelect.value;
      state.page = 1;
      render();
    });
  }

  render();
})();
