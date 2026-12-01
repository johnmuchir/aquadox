/**
 * East Africa Aquadox - Interactive Site Script
 * Lightweight, zero-dependency JS for mobile navigation, scroll animations,
 * gallery filtering/lightbox, and instant quote/WhatsApp/email inquiry handling.
 */

(function () {
  "use strict";

  const WHATSAPP_NUMBER = "254734720875";
  const COMPANY_EMAIL = "aquadox2030@gmail.com";

  // 1. Sticky Header Scroll State
  const header = document.querySelector(".site-header");
  if (header) {
    const onScroll = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
  }

  // 2. Mobile Navigation Drawer
  const navToggle = document.querySelector(".nav-toggle");
  const navDrawer = document.querySelector(".nav-drawer");
  if (navToggle && navDrawer) {
    navToggle.addEventListener("click", () => {
      const expanded = navToggle.getAttribute("aria-expanded") === "true";
      navToggle.setAttribute("aria-expanded", String(!expanded));
      navDrawer.classList.toggle("is-open", !expanded);
    });

    navDrawer.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navToggle.setAttribute("aria-expanded", "false");
        navDrawer.classList.remove("is-open");
      });
    });
  }

  // 3. Scroll Reveal Animations (IntersectionObserver)
  const revealEls = document.querySelectorAll(".reveal");
  if (revealEls.length > 0 && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );
    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  // 4. Gallery Category Filter
  const filterBtns = document.querySelectorAll("[data-filter]");
  const galleryItems = document.querySelectorAll("[data-category]");
  if (filterBtns.length > 0 && galleryItems.length > 0) {
    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const filter = btn.getAttribute("data-filter");
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");

        galleryItems.forEach((item) => {
          const cat = item.getAttribute("data-category");
          const show = filter === "all" || cat === filter;
          item.classList.toggle("is-hidden", !show);
        });
      });
    });
  }

  // 5. Gallery Lightbox Modal
  const lightbox = document.getElementById("galleryLightbox");
  if (lightbox) {
    const lbImg = lightbox.querySelector(".lightbox__img");
    const lbTitle = lightbox.querySelector("[data-lb-title]");
    const lbCat = lightbox.querySelector("[data-lb-cat]");
    const lbClose = lightbox.querySelector(".lightbox__close");

    const closeLightbox = () => {
      lightbox.classList.remove("is-open");
      lightbox.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
    };

    galleryItems.forEach((card) => {
      card.addEventListener("click", () => {
        const img = card.querySelector("img");
        const title = card.querySelector(".gallery-card__title")?.textContent || "";
        const cat = card.querySelector(".gallery-card__cat")?.textContent || "";
        if (img && lbImg) {
          lbImg.src = img.src;
          lbImg.alt = img.alt;
        }
        if (lbTitle) lbTitle.textContent = title;
        if (lbCat) lbCat.textContent = cat;
        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.style.overflow = "hidden";
      });
    });

    if (lbClose) lbClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
      if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && lightbox.classList.contains("is-open")) {
        closeLightbox();
      }
    });
  }

  // 6. Pre-select Service from URL query param (e.g., contact.html?service=Borehole%20Drilling)
  const urlParams = new URLSearchParams(window.location.search);
  const preselectedService = urlParams.get("service");
  if (preselectedService) {
    document.querySelectorAll('select[name="service"]').forEach((select) => {
      for (const option of select.options) {
        if (
          option.value.toLowerCase() === preselectedService.toLowerCase() ||
          option.textContent.toLowerCase().includes(preselectedService.toLowerCase())
        ) {
          select.value = option.value;
          break;
        }
      }
    });
  }

  // 7. Quote & Contact Inquiry Form Handler
  // Builds a structured summary for instant WhatsApp or Email dispatch + clear confirmation
  const forms = document.querySelectorAll("[data-inquiry-form]");
  forms.forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const phone = String(data.get("phone") || "").trim();
      const email = String(data.get("email") || "").trim();
      const location = String(data.get("location") || "").trim();
      const service = String(data.get("service") || "").trim();
      const message = String(data.get("message") || "").trim();

      const lines = [
        "Hello East Africa Aquadox, I would like to request a quote:",
        `Name: ${name}`,
        `Phone: ${phone}`,
        email ? `Email: ${email}` : null,
        `Location: ${location}`,
        `Service Needed: ${service}`,
        message ? `Project Details: ${message}` : null,
      ].filter(Boolean);

      const textBody = lines.join("\n");
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(textBody)}`;
      const mailtoUrl = `mailto:${COMPANY_EMAIL}?subject=${encodeURIComponent(
        `Quote Request: ${service} - ${location}`
      )}&body=${encodeURIComponent(textBody)}`;

      const statusBox = form.querySelector(".form-status");
      if (statusBox) {
        statusBox.innerHTML = "";
        const heading = document.createElement("strong");
        heading.textContent = `Thank you, ${name}! Your inquiry for ${service} is ready.`;
        const info = document.createElement("p");
        info.style.margin = "0.4rem 0 0.75rem";
        info.textContent =
          "Choose your preferred instant channel below to send your details directly to our engineering team, or call us on 0718 768 435 / 0724 611 737.";

        const actions = document.createElement("div");
        actions.style.display = "flex";
        actions.style.flexWrap = "wrap";
        actions.style.gap = "0.6rem";

        const waLink = document.createElement("a");
        waLink.href = waUrl;
        waLink.target = "_blank";
        waLink.rel = "noopener noreferrer";
        waLink.className = "btn btn--whatsapp btn--sm";
        waLink.textContent = "Send via WhatsApp Now";

        const mailLink = document.createElement("a");
        mailLink.href = mailtoUrl;
        mailLink.className = "btn btn--outline-blue btn--sm";
        mailLink.textContent = "Send via Email App";

        actions.appendChild(waLink);
        actions.appendChild(mailLink);
        statusBox.appendChild(heading);
        statusBox.appendChild(info);
        statusBox.appendChild(actions);
        statusBox.classList.add("is-visible");
      }

      form.reset();
    });
  });

  // 7. Dynamic Copyright Year
  const yearEl = document.getElementById("currentYear");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
})();
