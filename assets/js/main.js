/* ==========================================================================
   Dr. Adebukola Taiwo — main.js
   Shared interactions: sticky header, mobile nav, reading progress,
   scroll reveal, counters, tabs, accordion, ripple, contact form.
   ========================================================================== */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- sticky header ---------- */
  var header = document.getElementById("siteHeader");
  function onScrollHeader() {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  }
  document.addEventListener("scroll", onScrollHeader, { passive: true });
  onScrollHeader();

  /* ---------- mobile navigation ---------- */
  var menuToggle = document.getElementById("menuToggle");
  var mobileNav = document.getElementById("mobileNav");
  function closeMenu() {
    if (!mobileNav || !menuToggle) return;
    mobileNav.classList.remove("open");
    menuToggle.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    mobileNav.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }
  if (menuToggle && mobileNav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = mobileNav.classList.toggle("open");
      menuToggle.classList.toggle("open", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      mobileNav.setAttribute("aria-hidden", String(!isOpen));
      document.body.style.overflow = isOpen ? "hidden" : "";
    });
    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });
  }

  /* ---------- reading progress ---------- */
  var progressBar = document.getElementById("progressBar");
  function updateProgress() {
    if (!progressBar) return;
    var docHeight = document.documentElement.scrollHeight - window.innerHeight;
    var pct = docHeight > 0 ? (window.scrollY / docHeight) * 100 : 0;
    progressBar.style.width = Math.min(pct, 100) + "%";
  }
  document.addEventListener("scroll", updateProgress, { passive: true });
  window.addEventListener("resize", updateProgress, { passive: true });
  updateProgress();

  /* ---------- scroll to top ---------- */
  var scrollTopBtn = document.getElementById("scrollTop");
  if (scrollTopBtn) {
    var toggleScrollTop = function () {
      scrollTopBtn.classList.toggle("visible", window.scrollY > 520);
    };
    document.addEventListener("scroll", toggleScrollTop, { passive: true });
    toggleScrollTop();
    scrollTopBtn.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- button ripple ---------- */
  document.querySelectorAll(".btn").forEach(function (btn) {
    btn.addEventListener("click", function (e) {
      if (reduceMotion) return;
      var rect = btn.getBoundingClientRect();
      var size = Math.max(rect.width, rect.height);
      var ripple = document.createElement("span");
      ripple.className = "btn-ripple";
      ripple.style.width = ripple.style.height = size + "px";
      ripple.style.left = e.clientX - rect.left - size / 2 + "px";
      ripple.style.top = e.clientY - rect.top - size / 2 + "px";
      btn.appendChild(ripple);
      window.setTimeout(function () { ripple.remove(); }, 700);
    });
  });

  /* ---------- scroll reveal + stagger ---------- */
  var groups = document.querySelectorAll(
    ".research-cards, .skills-list, .pub-list, .cert-grid, .stats-card, .accordion, .honor-card, .honors-grid, .timeline, .membership-grid, .contact-cards, .presentation-stack, .pub-item"
  );
  groups.forEach(function (group) {
    var children = group.querySelectorAll(".reveal");
    children.forEach(function (child, i) {
      child.style.setProperty("--d", Math.min(i * 0.07, 0.36) + "s");
    });
  });

  var revealEls = document.querySelectorAll(".reveal");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
    document.querySelectorAll(".stat").forEach(function (el) { el.classList.add("in-view"); });
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -48px 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  }

  /* ---------- animated counters ---------- */
  var counters = document.querySelectorAll(".stat-number[data-count]");
  function animateCounter(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    var duration = 1500;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(eased * target);
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = target;
    }
    requestAnimationFrame(step);
  }
  if (counters.length) {
    if (reduceMotion || !("IntersectionObserver" in window)) {
      counters.forEach(function (el) { el.textContent = el.getAttribute("data-count"); });
    } else {
      var counterIO = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              animateCounter(entry.target);
              counterIO.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.45 }
      );
      counters.forEach(function (el) { counterIO.observe(el); });
    }
  }

  /* ---------- teaching tabs ---------- */
  var tabButtons = document.querySelectorAll(".tab-btn");
  if (tabButtons.length) {
    tabButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        var target = btn.getAttribute("data-tab");
        document.querySelectorAll(".tab-btn").forEach(function (b) {
          b.classList.toggle("active", b === btn);
          b.setAttribute("aria-selected", String(b === btn));
        });
        document.querySelectorAll(".tab-panel").forEach(function (panel) {
          var match = panel.id === target;
          panel.classList.toggle("active", match);
          panel.hidden = !match;
        });
      });
    });
  }

  /* ---------- accordion ---------- */
  document.querySelectorAll(".accordion-trigger").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      var item = trigger.closest(".accordion-item");
      var panel = document.getElementById(trigger.getAttribute("aria-controls")) || trigger.nextElementSibling;
      var expanded = trigger.getAttribute("aria-expanded") === "true";
      trigger.setAttribute("aria-expanded", String(!expanded));
      if (panel) panel.hidden = expanded;
      if (item) item.classList.toggle("open", !expanded);
    });
  });

  /* ---------- contact form validation ---------- */
  var form = document.getElementById("contactForm");
  if (form) {
    var emailPattern = /^\S+@\S+\.\S+$/;
    function validateField(field) {
      var wrapper = field.closest(".form-field");
      var errorEl = wrapper ? wrapper.querySelector(".field-error") : null;
      var value = field.value.trim();
      var valid = value.length > 0;
      if (valid && field.type === "email") valid = emailPattern.test(value);
      if (wrapper) wrapper.classList.toggle("invalid", !valid);
      if (errorEl) {
        errorEl.textContent = valid
          ? ""
          : field.type === "email"
          ? "Please enter a valid email address."
          : "This field is required.";
      }
      return valid;
    }
    form.querySelectorAll("[required]").forEach(function (field) {
      field.addEventListener("blur", function () {
        if (field.value.trim().length) validateField(field);
      });
      field.addEventListener("input", function () {
        var wrapper = field.closest(".form-field");
        if (wrapper && wrapper.classList.contains("invalid")) validateField(field);
      });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      form.querySelectorAll("[required]").forEach(function (field) {
        if (!validateField(field)) valid = false;
      });
      var successEl = document.getElementById("formSuccess");
      if (valid) {
        if (successEl) successEl.hidden = false;
        form.reset();
        form.querySelectorAll(".form-field").forEach(function (w) { w.classList.remove("invalid"); });
      } else if (successEl) {
        successEl.hidden = true;
      }
    });
  }
})();
