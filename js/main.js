/* global jQuery */
(function ($) {
  "use strict";

  $(function () {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    if (!window.location.hash) {
      window.scrollTo(0, 0);
    }

    var $header = $(".site-header");
    var $menuToggle = $("[data-menu-toggle]");
    var $accordion = $("[data-accordion]");
    var $slider = $("[data-slider]");
    var $tabs = $("[data-tabs]");
    var $dropdowns = $("[data-dropdown]");
    var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Burger menu: переключаем класс у шапки и aria-атрибут для мобильной навигации.
    $menuToggle.on("click", function () {
      var isExpanded = $(this).attr("aria-expanded") === "true";
      $(this).attr("aria-expanded", String(!isExpanded));
      $header.toggleClass("menu-open", !isExpanded);
    });

    $(".site-header__nav a.site-header__link").on("click", function () {
      $header.removeClass("menu-open");
      $menuToggle.attr("aria-expanded", "false");
    });

    // Header dropdowns: раскрываем подменю по клику и закрываем остальные.
    $dropdowns.each(function () {
      var $item = $(this);
      var $button = $item.find(".site-header__link");

      $button.on("click", function (event) {
        event.preventDefault();
        var isOpen = $item.hasClass("is-open");

        $dropdowns.removeClass("is-open").find(".site-header__link").attr("aria-expanded", "false");

        if (!isOpen) {
          $item.addClass("is-open");
          $button.attr("aria-expanded", "true");
        }
      });
    });

    $(document).on("click", function (event) {
      if (!$(event.target).closest("[data-dropdown]").length) {
        $dropdowns.removeClass("is-open").find(".site-header__link").attr("aria-expanded", "false");
      }
    });

    // FAQ accordion: раскрываем только один ответ, чтобы список оставался компактным.
    $accordion.on("click", ".faq-item__question", function () {
      var $item = $(this).closest(".faq-item");
      var $answer = $item.find(".faq-item__answer");
      var isOpen = $item.hasClass("is-open");

      $accordion.find(".faq-item").removeClass("is-open");
      $accordion.find(".faq-item__question").attr("aria-expanded", "false");
      $accordion.find(".faq-item__answer").attr("hidden", true);

      if (!isOpen) {
        $item.addClass("is-open");
        $(this).attr("aria-expanded", "true");
        $answer.removeAttr("hidden");
      }
    });

    // Cases slider: держим активный кейс в центре ленты и синхронизируем его с пагинацией.
    $slider.each(function () {
      var $root = $(this);
      var $track = $root.find("[data-slider-track]");
      var $slides = $root.find("[data-slide]");
      var $pagination = $root.parent().find("[data-slider-pagination] button");
      var currentIndex = $slides.index($slides.filter(".is-active"));

      if (currentIndex < 0) {
        currentIndex = 0;
      }

      function updateTrackPosition() {
        if (window.innerWidth <= 640) {
          $track.css("transform", "translateX(0)");
          return;
        }

        var visibleCount = window.innerWidth <= 1100 ? 2 : 3;
        var gap = 12;
        var slideWidth = $slides.first().outerWidth() || 0;
        var targetIndex = visibleCount === 3 ? currentIndex - 1 : currentIndex;
        var maxOffset = Math.max(0, ($slides.length - visibleCount) * (slideWidth + gap));
        var offset = Math.min(Math.max(targetIndex * (slideWidth + gap), 0), maxOffset);

        window.requestAnimationFrame(function () {
          $track.css("transform", "translate3d(" + (-offset) + "px, 0, 0)");
        });
      }

      function updateSlider(index) {
        currentIndex = (index + $slides.length) % $slides.length;

        $slides.removeClass("is-active");
        $slides.eq(currentIndex).addClass("is-active");
        $pagination.removeClass("is-active");
        $pagination.eq(currentIndex).addClass("is-active");
        updateTrackPosition();
      }

      $root.find("[data-slider-next]").on("click", function () {
        updateSlider(currentIndex + 1);
      });

      $root.find("[data-slider-prev]").on("click", function () {
        updateSlider(currentIndex - 1);
      });

      $pagination.on("click", function () {
        updateSlider($(this).index());
      });

      updateSlider(currentIndex);
      $(window).on("resize", updateTrackPosition);
    });

    // Tabs: переключаем активную кнопку и связанную панель в блоке услуги.
    $tabs.each(function () {
      var $root = $(this);
      var $buttons = $root.find("[data-tab-target]");
      var $panels = $root.find("[role='tabpanel']");

      $buttons.on("click", function () {
        var targetId = $(this).attr("data-tab-target");
        var $targetPanel = $("#" + targetId);

        $buttons.removeClass("is-active").attr("aria-selected", "false");
        $panels.removeClass("is-active").attr("hidden", true);

        $(this).addClass("is-active").attr("aria-selected", "true");
        $targetPanel.addClass("is-active").removeAttr("hidden");
      });
    });

    if (!prefersReducedMotion) {
      var revealGroups = [
        { selector: ".hero__content", direction: "left" },
        { selector: ".hero__visual", direction: "right" },
        { selector: ".recommend .section__head", direction: "left" },
        { selector: ".recommend .info-card", direction: "zoom" },
        { selector: ".service .section__head", direction: "left" },
        { selector: ".service .service-panel", direction: "zoom" },
        { selector: ".cases .section__head", direction: "left" },
        { selector: ".cases .case-card", direction: "zoom" },
        { selector: ".faq .faq__content", direction: "left" },
        { selector: ".faq .faq__visual", direction: "right" },
        { selector: ".form-section .lead-form", direction: "zoom" },
        { selector: ".footer-top", direction: "zoom" },
        { selector: ".site-footer__grid > .site-footer__col", direction: "zoom" },
        { selector: ".site-footer__bottom > *", direction: "zoom" },
        { selector: ".button", direction: "zoom", markInview: true },
        { selector: ".hero__link", direction: "left", markInview: true }
      ];

      revealGroups.forEach(function (group) {
        $(group.selector).each(function (index) {
          this.setAttribute("data-reveal", group.direction);
          this.style.setProperty("--reveal-delay", String(index * 90) + "ms");

          if (group.markInview) {
            this.setAttribute("data-reveal-button", "true");
          }
        });
      });

      var $heroReveal = $(".hero__content, .hero__visual, .hero .button, .hero__link");
      $heroReveal.addClass("is-visible");
      $heroReveal.filter("[data-reveal-button]").addClass("is-inview");

      if ("IntersectionObserver" in window) {
        var revealObserver = new IntersectionObserver(function (entries, observer) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) {
              return;
            }

            entry.target.classList.add("is-visible");

            if (entry.target.hasAttribute("data-reveal-button")) {
              entry.target.classList.add("is-inview");
            }

            observer.unobserve(entry.target);
          });
        }, {
          threshold: 0.08,
          rootMargin: "0px 0px -6% 0px"
        });

        $("[data-reveal]").each(function () {
          if ($(this).closest(".hero").length) {
            return;
          }

          revealObserver.observe(this);
        });
      } else {
        $("[data-reveal]").addClass("is-visible");
        $("[data-reveal-button]").addClass("is-inview");
      }
    } else {
      $(".button, .hero__link").addClass("is-inview");
    }
  });
})(jQuery);
