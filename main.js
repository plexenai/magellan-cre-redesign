// Magellan CRE — shared interactions

(function () {
  // Sticky header shadow
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("scrolled", window.scrollY > 8);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  // Scroll reveals
  var revealed = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && revealed.length) {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -60px 0px", threshold: 0.1 }
    );
    revealed.forEach(function (el) {
      observer.observe(el);
    });
  } else {
    revealed.forEach(function (el) {
      el.classList.add("visible");
    });
  }


  // Manus-style homepage hero carousel
  var heroSlides = Array.prototype.slice.call(document.querySelectorAll(".hero-slide"));
  if (heroSlides.length > 1) {
    var heroIndex = 0;
    window.setInterval(function () {
      heroSlides[heroIndex].classList.remove("active");
      heroIndex = (heroIndex + 1) % heroSlides.length;
      heroSlides[heroIndex].classList.add("active");
    }, 3750);
  }

  // Footer year
  var year = document.querySelector("[data-year]");
  if (year) {
    year.textContent = new Date().getFullYear();
  }

  function connectForm(form, options) {
    if (!form) return;

    form.addEventListener("submit", async function (event) {
      event.preventDefault();
      if (!form.reportValidity()) return;

      var button = form.querySelector('button[type="submit"]');
      var status = form.querySelector(options.statusSelector);
      var originalLabel = button ? button.textContent : "";
      var payload = Object.fromEntries(new FormData(form).entries());

      if (button) {
        button.disabled = true;
        button.textContent = options.pendingLabel;
      }
      if (status) {
        status.classList.remove("is-success", "is-error");
        status.textContent = options.pendingMessage;
      }

      try {
        var response = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        var result = await response.json();
        if (!response.ok || !result.ok) throw new Error(result.message || "Unable to submit the form.");

        if (status) {
          status.classList.add("is-success");
          status.textContent = result.message;
        }
        form.reset();
        if (options.downloadUrl) {
          window.open(options.downloadUrl, "_blank", "noopener");
        }
      } catch (error) {
        if (status) {
          status.classList.add("is-error");
          status.textContent = error.message || options.errorMessage;
        }
      } finally {
        if (button) {
          button.disabled = false;
          button.textContent = originalLabel;
        }
      }
    });
  }

  connectForm(document.querySelector("[data-inquiry-form]"), {
    statusSelector: "[data-form-status]",
    pendingLabel: "Sending...",
    pendingMessage: "Sending your inquiry securely...",
    errorMessage: "We could not deliver your inquiry. Please email max@ccim.net or call (901) 606-4941.",
  });

  connectForm(document.querySelector("[data-resource-form]"), {
    statusSelector: ".resource-form-status",
    pendingLabel: "Preparing...",
    pendingMessage: "Preparing your checklist...",
    errorMessage: "We could not process your request. Please email max@ccim.net or call (901) 606-4941.",
    downloadUrl: "output/pdf/commercial-property-sale-readiness-checklist.pdf",
  });
})();
