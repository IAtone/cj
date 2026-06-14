(function () {
  const content = window.siteContent;
  if (!content) {
    return;
  }

  const body = document.body;
  const page = body.dataset.page;
  let lightboxInitialized = false;

  function createPlaceholder(title, tone, accent, height) {
    const safeHeight = height || 360;
    const svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="' +
      safeHeight +
      '" viewBox="0 0 800 ' +
      safeHeight +
      '">' +
      '<defs><linearGradient id="g" x1="0" x2="1" y1="0" y2="1">' +
      '<stop offset="0%" stop-color="' +
      tone +
      '" />' +
      '<stop offset="100%" stop-color="#ffffff" />' +
      "</linearGradient></defs>" +
      '<rect width="800" height="' +
      safeHeight +
      '" rx="36" fill="url(#g)" />' +
      '<circle cx="120" cy="110" r="84" fill="' +
      accent +
      '" fill-opacity="0.18" />' +
      '<circle cx="700" cy="' +
      Math.max(120, safeHeight - 90) +
      '" r="110" fill="' +
      accent +
      '" fill-opacity="0.12" />' +
      '<path d="M90 ' +
      Math.max(160, safeHeight * 0.55) +
      "C180 " +
      safeHeight * 0.36 +
      ", 320 " +
      safeHeight * 0.8 +
      ", 470 " +
      safeHeight * 0.52 +
      "S690 " +
      safeHeight * 0.86 +
      ", 760 " +
      safeHeight * 0.6 +
      '" fill="none" stroke="' +
      accent +
      '" stroke-opacity="0.28" stroke-width="10" stroke-linecap="round"/>' +
      '<text x="72" y="' +
      Math.max(88, safeHeight - 94) +
      '" fill="' +
      accent +
      '" font-family="Inter, Arial, sans-serif" font-size="42" font-weight="700">' +
      title +
      "</text>" +
      '<text x="72" y="' +
      Math.max(124, safeHeight - 52) +
      '" fill="' +
      accent +
      '" fill-opacity="0.68" font-family="Inter, Arial, sans-serif" font-size="22">A small pause held in light</text>' +
      "</svg>";

    return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
  }

  function revealElements() {
    const targets = document.querySelectorAll("[data-reveal]");
    if (!targets.length) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      targets.forEach(function (target) {
        target.classList.add("revealed");
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -8% 0px"
      }
    );

    targets.forEach(function (target, index) {
      let revealX = "0px";
      if (page === "home") {
        if (target.classList.contains("panel-copy")) {
          revealX = "-20px";
        } else if (
          target.classList.contains("panel-preview") ||
          target.classList.contains("intro-card")
        ) {
          revealX = "20px";
        } else if (target.classList.contains("mini-card")) {
          revealX = index % 2 === 0 ? "14px" : "-14px";
        }
      }

      target.style.setProperty("--reveal-delay", (index % 6) * 70 + "ms");
      target.style.setProperty("--reveal-x", revealX);
      observer.observe(target);
    });
  }

  function bindScrollTop() {
    const trigger = document.querySelector("[data-scroll-top]");
    if (!trigger) {
      return;
    }

    trigger.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function setupMobileNav() {
    const topbar = document.querySelector(".topbar");
    const nav = document.querySelector(".topnav");
    if (!topbar || !nav || topbar.querySelector(".nav-toggle")) {
      return;
    }

    const navId = nav.id || "site-nav";
    nav.id = navId;

    const toggle = document.createElement("button");
    toggle.className = "nav-toggle";
    toggle.type = "button";
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", navId);
    toggle.setAttribute("aria-label", "展开导航菜单");
    toggle.innerHTML =
      '<span class="nav-toggle-bar"></span>' +
      '<span class="nav-toggle-bar"></span>' +
      '<span class="nav-toggle-bar"></span>';

    topbar.insertBefore(toggle, nav);

    function closeNav() {
      topbar.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "展开导航菜单");
    }

    toggle.addEventListener("click", function () {
      const isOpen = topbar.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", isOpen ? "true" : "false");
      toggle.setAttribute("aria-label", isOpen ? "收起导航菜单" : "展开导航菜单");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        if (isMobileViewport()) {
          closeNav();
        }
      });
    });

    window.addEventListener("resize", function () {
      if (!isMobileViewport()) {
        closeNav();
      }
    });
  }

  function openLightbox(src, alt) {
    const lightbox = document.querySelector("[data-image-lightbox]");
    if (!lightbox) {
      return;
    }

    const image = lightbox.querySelector("[data-lightbox-image]");
    if (!image) {
      return;
    }

    image.src = src;
    image.alt = alt || "";
    lightbox.classList.add("is-open");
    body.classList.add("lightbox-open");
  }

  function isMobileViewport() {
    return window.matchMedia("(max-width: 679px)").matches;
  }

  function closeLightbox() {
    const lightbox = document.querySelector("[data-image-lightbox]");
    if (!lightbox) {
      return;
    }

    const image = lightbox.querySelector("[data-lightbox-image]");
    lightbox.classList.remove("is-open");
    body.classList.remove("lightbox-open");

    if (image) {
      image.src = "";
      image.alt = "";
    }
  }

  function setupImageLightbox() {
    if (lightboxInitialized) {
      return;
    }

    lightboxInitialized = true;

    const wrapper = document.createElement("div");
    wrapper.className = "image-lightbox";
    wrapper.setAttribute("data-image-lightbox", "");
    wrapper.setAttribute("aria-hidden", "true");
    wrapper.innerHTML =
      '<div class="image-lightbox-backdrop" data-lightbox-close></div>' +
      '<div class="image-lightbox-dialog" role="dialog" aria-modal="true" aria-label="图片放大预览">' +
      '<button class="image-lightbox-close" type="button" aria-label="关闭预览" data-lightbox-close>×</button>' +
      '<img class="image-lightbox-image" data-lightbox-image src="" alt="" />' +
      "</div>";

    body.appendChild(wrapper);

    document.addEventListener("click", function (event) {
      const trigger = event.target.closest("[data-lightbox-src]");
      if (trigger) {
        if (isMobileViewport()) {
          return;
        }
        openLightbox(trigger.dataset.lightboxSrc, trigger.dataset.lightboxAlt);
        return;
      }

      if (event.target.closest("[data-lightbox-close]")) {
        closeLightbox();
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        closeLightbox();
      }
    });
  }

  function getModuleEntries(module) {
    if (Array.isArray(module.entries)) {
      return module.entries;
    }

    if (!Array.isArray(module.series)) {
      return [];
    }

    return module.series.reduce(function (allEntries, series) {
      return allEntries.concat(series.entries || []);
    }, []);
  }

  function renderEntryCards(entries, options) {
    const imageOnly = options && options.imageOnly;

    return entries
      .map(function (entry, index) {
        const image =
          entry.image ||
          createPlaceholder(entry.title, entry.tone, entry.accent, entry.height);
        const previewImage = entry.previewImage || image;

        if (imageOnly) {
          return (
            '<article class="masonry-card image-only-card" style="--tone:' +
            entry.tone +
            "; --accent:" +
            entry.accent +
            ';" data-reveal>' +
            '<button class="masonry-media progressive-media image-lightbox-trigger" type="button" data-lightbox-src="' +
            image +
            '" data-lightbox-alt="' +
            entry.title +
            '">' +
            '<img class="progressive-preview" src="' +
            previewImage +
            '" alt="" aria-hidden="true" loading="eager" decoding="async" />' +
            '<img class="progressive-full" src="' +
            image +
            '" alt="' +
            entry.title +
            '" loading="eager" decoding="async" />' +
            "</button>" +
            "</article>"
          );
        }

        return (
          '<article class="masonry-card" style="--tone:' +
          entry.tone +
          "; --accent:" +
          entry.accent +
          ';" data-reveal>' +
          '<div class="masonry-media">' +
          '<img src="' +
          image +
          '" alt="' +
          entry.title +
          '" loading="lazy" />' +
          "</div>" +
          '<div class="masonry-body">' +
          '<div class="masonry-meta">' +
          "<span>" +
          entry.tag +
          "</span>" +
          "<span>" +
          String(index + 1).padStart(2, "0") +
          "</span>" +
          "</div>" +
          "<h3>" +
          entry.title +
          "</h3>" +
          "<p>" +
          entry.description +
          "</p>" +
          "<strong>" +
          entry.meta +
          "</strong>" +
          "</div>" +
          "</article>"
        );
      })
      .join("");
  }

  function renderHome() {
    const container = document.getElementById("home-sections");
    if (!container) {
      return;
    }

    const modules = Object.keys(content.modules).map(function (key) {
      return content.modules[key];
    });

    const intro =
      '<section class="panel panel-home panel-hero revealed">' +
      '<div class="panel-bg"></div>' +
      '<div class="panel-grid intro-grid">' +
      '<div class="panel-copy" data-reveal>' +
      '<p class="eyebrow">onCJonely / 晨清</p>' +
      "<h1>" +
      content.profile.title +
      '<br /><span>' +
      content.profile.subtitle +
      "</span></h1>" +
      '<p class="lead">' +
      content.profile.intro +
      "</p>" +
      '<div class="action-row">' +
      '<a class="btn btn-primary" href="#module-books">翻开这一页</a>' +
      '<a class="btn btn-outline" href="./books.html">从书籍开始</a>' +
      "</div>" +
      "</div>" +
      '<div class="intro-card" data-reveal>' +
      "<p>书籍 / 文章 / 摄影 / 美食</p>" +
      "<strong>这里不是内容的陈列，更像我与世界相认的几种方式。</strong>" +
      "<span>我把喜欢读的书、想留下的句子、舍不得忘的光影和认真吃过的热气，一起安静地放在这里。</span>" +
      "</div>" +
      "</div>" +
      "</section>";

    const sections = modules
      .map(function (module) {
        const preview = getModuleEntries(module)
          .slice(0, 3)
          .map(function (entry) {
            return (
              '<article class="mini-card" style="--card-tone:' +
              entry.tone +
              "; --card-accent:" +
              entry.accent +
              ';" data-reveal>' +
              "<span>" +
              entry.tag +
              "</span>" +
              "<strong>" +
              entry.title +
              "</strong>" +
              "<p>" +
              entry.meta +
              "</p>" +
              "</article>"
            );
          })
          .join("");

        return (
          '<section id="module-' +
          module.slug +
          '" class="panel" style="--accent:' +
          module.accent +
          "; --accent-soft:" +
          module.accentSoft +
          "; --panel:" +
          module.panel +
          ';">' +
          '<div class="panel-bg"></div>' +
          '<div class="panel-grid">' +
          '<div class="panel-copy" data-reveal>' +
          '<p class="eyebrow">' +
          module.eyebrow +
          "</p>" +
          "<h2>" +
          module.name +
          "</h2>" +
          "<h3>" +
          module.heroTitle +
          "</h3>" +
          '<p class="lead">' +
          module.heroText +
          "</p>" +
          '<div class="tag-row">' +
          module.spotlight
            .map(function (item) {
              return "<span>" + item + "</span>";
            })
            .join("") +
          "</div>" +
          '<div class="action-row">' +
          '<a class="btn btn-primary" href="' +
          module.href +
          '">进入' +
          module.name +
          "</a>" +
          "</div>" +
          "</div>" +
          '<div class="panel-preview" data-reveal>' +
          '<div class="preview-lead"><p>' +
          module.cover +
          "</p></div>" +
          '<div class="preview-stack">' +
          preview +
          "</div>" +
          "</div>" +
          "</div>" +
          "</section>"
        );
      })
      .join("");

    container.innerHTML = intro + sections;
  }

  function renderModule() {
    const moduleKey = body.dataset.module;
    const module = content.modules[moduleKey];
    if (!module) {
      return;
    }

    const hero = document.getElementById("module-hero");
    const grid = document.getElementById("module-grid");
    const seriesContent = document.getElementById("module-series-content");
    if (!hero || !grid) {
      return;
    }

    hero.innerHTML =
      '<div class="module-hero-copy" data-reveal>' +
      '<p class="eyebrow">' +
      module.eyebrow +
      "</p>" +
      "<h1>" +
      module.name +
      "</h1>" +
      "<h2>" +
      module.heroTitle +
      "</h2>" +
      "<p>" +
      module.heroText +
      "</p>" +
      '<div class="tag-row">' +
      module.spotlight
        .map(function (item) {
          return "<span>" + item + "</span>";
        })
        .join("") +
      "</div>" +
      "</div>" +
      '<div class="module-hero-card" style="--accent:' +
      module.accent +
      "; --panel:" +
      module.panel +
      ';" data-reveal>' +
      "<span>" +
      (module.sideCardEyebrow || "Quiet Note") +
      "</span>" +
      "<strong>" +
      (module.sideCardTitle || "把那些细微而珍贵的感受，认真安放在这一页。") +
      "</strong>" +
      "<p>" +
      (module.sideCardText ||
        "页面会随着内容慢慢丰盈，而此刻先让文字替你点亮这片小小的空间。") +
      "</p>" +
      "</div>";

    if (Array.isArray(module.series) && module.series.length) {
      grid.classList.add("series-layout");
      grid.innerHTML =
        '<div class="series-tabs" role="tablist" aria-label="美食系列切换">' +
        module.series
          .map(function (series, index) {
            return (
              '<button class="series-tab' +
              (index === 0 ? " is-active" : "") +
              '" type="button" role="tab" aria-selected="' +
              (index === 0 ? "true" : "false") +
              '" data-series-tab="' +
              series.key +
              '">' +
              series.title +
              "</button>"
            );
          })
          .join("") +
        "</div>";

      if (seriesContent) {
        seriesContent.innerHTML = module.series
          .map(function (series, index) {
            return (
              '<section class="series-block' +
              (index === 0 ? " is-active" : "") +
              '" data-series-panel="' +
              series.key +
              '" role="tabpanel">' +
              '<div class="series-heading" data-reveal>' +
              "<p>Series</p>" +
              "<h3>" +
              series.title +
              "</h3>" +
              "<span>" +
              (series.description || "") +
              "</span>" +
              "</div>" +
              '<div class="masonry-grid series-grid">' +
              renderEntryCards(series.entries || [], { imageOnly: true }) +
              "</div>" +
              "</section>"
            );
          })
          .join("");
      }

      const tabs = grid.querySelectorAll("[data-series-tab]");
      const panels = (seriesContent || grid).querySelectorAll("[data-series-panel]");

      tabs.forEach(function (tab) {
        tab.addEventListener("click", function () {
          const key = tab.dataset.seriesTab;

          tabs.forEach(function (item) {
            const active = item === tab;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-selected", active ? "true" : "false");
          });

          panels.forEach(function (panel) {
            panel.classList.toggle("is-active", panel.dataset.seriesPanel === key);
          });
        });
      });

      return;
    }

    grid.classList.remove("series-layout");
    grid.innerHTML = renderEntryCards(getModuleEntries(module));
    if (seriesContent) {
      seriesContent.innerHTML = "";
    }
  }

  function setupProgressiveImages() {
    document.querySelectorAll(".progressive-media").forEach(function (media) {
      const fullImage = media.querySelector(".progressive-full");
      if (!fullImage) {
        return;
      }

      function markLoaded() {
        media.classList.add("is-loaded");
      }

      if (fullImage.complete) {
        markLoaded();
        return;
      }

      fullImage.addEventListener("load", markLoaded, { once: true });
    });
  }

  if (page === "home") {
    renderHome();
  }

  if (page === "module") {
    renderModule();
  }

  setupMobileNav();
  setupProgressiveImages();
  revealElements();
  bindScrollTop();
  setupImageLightbox();
})();
