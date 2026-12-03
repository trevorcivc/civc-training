(function () {
  "use strict";

  const home = document.getElementById("civcHome");

  if (!home) {
    return;
  }

  const query = function (selector) {
    return home.querySelector(selector);
  };

  const queryAll = function (selector) {
    return Array.from(
      home.querySelectorAll(selector)
    );
  };

  const reducedMotionQuery = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  );

  function prefersReducedMotion() {
    return reducedMotionQuery.matches;
  }

  /* =======================================================
     INTERNAL NAVIGATION
     ======================================================= */

  const internalLinks = queryAll('a[href^="#"]');

  internalLinks.forEach(function (link) {
    link.addEventListener("click", function (event) {
      const targetId = link.getAttribute("href");

      if (!targetId || targetId === "#") {
        return;
      }

      const target = document.querySelector(targetId);

      if (!target) {
        return;
      }

      event.preventDefault();

      target.scrollIntoView({
        behavior: prefersReducedMotion()
          ? "auto"
          : "smooth",
        block: "start"
      });

      if (targetId === "#trn011") {
        target.classList.add(
          "home-target-highlight"
        );

        window.setTimeout(function () {
          target.classList.remove(
            "home-target-highlight"
          );
        }, 1800);
      }

      if (
        window.history &&
        typeof window.history.replaceState ===
          "function"
      ) {
        window.history.replaceState(
          null,
          "",
          targetId
        );
      }
    });
  });

  /* =======================================================
     COURSE FILTERING
     ======================================================= */

  const filterButtons = queryAll(
    "[data-course-filter]"
  );

  const courseTiles = queryAll(
    "[data-course-category]"
  );

  const filterStatus = query(
    "#courseFilterStatus"
  );

  const noResults = query(
    "#noCourseResults"
  );

  const categoryLabels = {
    all: "all",
    core: "Core",
    operations: "Operations",
    quality: "Quality",
    "food-safety": "Food Safety",
    temporary: "Temporary"
  };

  function updateCourseFilter(selectedFilter) {
    let visibleCount = 0;

    courseTiles.forEach(function (tile) {
      const categories = (
        tile.dataset.courseCategory || ""
      )
        .split(/\s+/)
        .filter(Boolean);

      const shouldShow =
        selectedFilter === "all" ||
        categories.includes(selectedFilter);

      tile.hidden = !shouldShow;

      if (shouldShow) {
        visibleCount += 1;
      }
    });

    filterButtons.forEach(function (button) {
      const isSelected =
        button.dataset.courseFilter ===
        selectedFilter;

      button.classList.toggle(
        "is-active",
        isSelected
      );

      button.setAttribute(
        "aria-pressed",
        isSelected ? "true" : "false"
      );
    });

    if (selectedFilter === "all") {
      filterStatus.textContent =
        "Showing all " +
        visibleCount +
        " courses.";
    } else {
      filterStatus.textContent =
        "Showing " +
        visibleCount +
        " " +
        categoryLabels[selectedFilter] +
        (visibleCount === 1
          ? " course."
          : " courses.");
    }

    noResults.hidden = visibleCount !== 0;
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      updateCourseFilter(
        button.dataset.courseFilter
      );
    });
  });

  updateCourseFilter("all");

  /* =======================================================
     KEYBOARD SUPPORT FOR COURSE FILTERS
     ======================================================= */

  filterButtons.forEach(function (button, index) {
    button.addEventListener(
      "keydown",
      function (event) {
        let targetIndex = null;

        if (
          event.key === "ArrowRight" ||
          event.key === "ArrowDown"
        ) {
          targetIndex =
            (index + 1) % filterButtons.length;
        }

        if (
          event.key === "ArrowLeft" ||
          event.key === "ArrowUp"
        ) {
          targetIndex =
            (index - 1 + filterButtons.length) %
            filterButtons.length;
        }

        if (event.key === "Home") {
          targetIndex = 0;
        }

        if (event.key === "End") {
          targetIndex =
            filterButtons.length - 1;
        }

        if (targetIndex === null) {
          return;
        }

        event.preventDefault();

        filterButtons[targetIndex].focus();
      }
    );
  });
})();
