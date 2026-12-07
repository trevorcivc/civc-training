(function () {
  "use strict";

  const course = document.getElementById("trn005Course");

  if (!course) {
    return;
  }

  const query = function (selector) {
    return course.querySelector(selector);
  };

  const queryAll = function (selector) {
    return Array.from(course.querySelectorAll(selector));
  };

  const sectionIds = [
    "story",
    "sources",
    "backward",
    "forward",
    "organic",
    "conflicts",
    "balance",
    "pallet",
    "package",
    "quiz",
    "practical"
  ];

  const completedSections = new Set();

  const sectionState = {
    story: false,
    sources: false,
    backward: false,
    forward: false,
    organic: false,
    conflicts: false,
    balance: false,
    pallet: false,
    package: false,
    quiz: false,
    practical: false
  };

  const progressBar = query("#trProgressBar");
  const progressText = query("#trProgressText");
  const progressStatus = query("#trProgressStatus");
  const progressTrack = query("#trProgressTrack");
  const courseComplete = query("#trCourseComplete");

  function updateProgress() {
    const completedCount = completedSections.size;
    const totalSections = sectionIds.length;
    const percent = Math.round(
      (completedCount / totalSections) * 100
    );

    progressBar.style.width = percent + "%";

    progressText.textContent =
      "Course progress: " + percent + "%";

    progressTrack.setAttribute(
      "aria-valuenow",
      String(percent)
    );

    const remaining = totalSections - completedCount;

    progressStatus.textContent =
      percent === 100
        ? "TRN-005 online training reviewed"
        : remaining +
          (remaining === 1
            ? " section remaining"
            : " sections remaining");

    courseComplete.hidden = percent !== 100;

    queryAll("[data-menu-section]").forEach(function (link) {
      link.classList.toggle(
        "is-complete",
        completedSections.has(link.dataset.menuSection)
      );
    });
  }

  function showFeedback(
    element,
    isCorrect,
    title,
    explanation,
    nextAction
  ) {
    element.className =
      "tr-result is-visible " +
      (isCorrect ? "is-correct" : "is-incorrect");

    element.innerHTML =
      "<strong>" +
      (isCorrect
        ? "✓ CORRECT — "
        : "✕ TRY AGAIN — ") +
      title +
      "</strong>" +
      "<span><b>WHY:</b> " +
      explanation +
      "</span>" +
      "<span><b>NEXT ACTION:</b> " +
      nextAction +
      "</span>";
  }

  function showActivityComplete(
    element,
    title,
    explanation,
    nextAction
  ) {
    showFeedback(
      element,
      true,
      title,
      explanation,
      nextAction
    );
  }

  function enableSectionButton(sectionId, label) {
    const button = query(
      '[data-complete-section="' + sectionId + '"]'
    );

    if (
      !button ||
      button.classList.contains("is-complete")
    ) {
      return;
    }

    sectionState[sectionId] = true;

    button.disabled = false;
    button.classList.add("is-ready");

    button.textContent =
      "✓ INTERACTIVE PASSED — " + label + " →";
  }

  function completeSection(sectionId, button) {
    completedSections.add(sectionId);

    button.disabled = true;
    button.classList.remove("is-ready");
    button.classList.add("is-complete");

    button.textContent =
      "✓ SECTION " +
      (sectionIds.indexOf(sectionId) + 1) +
      " COMPLETE";

    updateProgress();
  }

  function sameMembers(first, second) {
    return (
      first.length === second.length &&
      first.every(function (item) {
        return second.includes(item);
      })
    );
  }

  function clearGrade(buttons) {
    buttons.forEach(function (button) {
      button.classList.remove(
        "tr-is-correct",
        "tr-is-incorrect",
        "tr-is-missed"
      );
    });
  }

  /* =======================================================
     GENERIC ORDERED-SEQUENCE ACTIVITY
     ======================================================= */

  function createSequenceActivity(config) {
    let currentStep = 0;

    const actionButtons = queryAll(
      config.actionSelector
    );

    const slots = queryAll(
      config.slotSelector
    );

    function resetActivity() {
      currentStep = 0;
      sectionState[config.sectionId] = false;

      actionButtons.forEach(function (button) {
        button.disabled = false;

        button.classList.remove(
          "tr-is-correct",
          "tr-is-incorrect"
        );
      });

      slots.forEach(function (slot, index) {
        let slotLabel = "Next";

        if (index === 0) {
          slotLabel = "Start";
        } else if (index === config.order.length - 1) {
          slotLabel = "Finish";
        }

        slot.classList.remove("is-filled");

        slot.innerHTML =
          "<span>" +
          (index + 1) +
          "</span>" +
          "<strong>" +
          slotLabel +
          "</strong>";
      });

      config.feedback.className = "tr-result";
      config.feedback.innerHTML = "";
    }

    actionButtons.forEach(function (button) {
      button.addEventListener("click", function () {
        const selected =
          button.dataset[config.dataAttribute];

        const expected =
          config.order[currentStep];

        actionButtons.forEach(function (otherButton) {
          otherButton.classList.remove(
            "tr-is-incorrect"
          );
        });

        if (selected !== expected) {
          button.classList.add("tr-is-incorrect");

          showFeedback(
            config.feedback,
            false,
            "Evidence selected out of order",
            "The trace must preserve the evidence relationship in process order.",
            "Review the evidence chain and try a different card."
          );

          return;
        }

        button.classList.add("tr-is-correct");
        button.disabled = true;

        const slot = slots[currentStep];

        slot.classList.add("is-filled");

        slot.innerHTML =
          "<span>" +
          (currentStep + 1) +
          "</span>" +
          "<strong>✓ " +
          config.labels[selected] +
          "</strong>";

        currentStep += 1;

        if (currentStep === config.order.length) {
          showActivityComplete(
            config.feedback,
            config.completeTitle,
            config.completeExplanation,
            config.completeNextAction
          );

          enableSectionButton(
            config.sectionId,
            "Mark Section " +
              (sectionIds.indexOf(
                config.sectionId
              ) +
                1) +
              " Complete"
          );
        } else {
          showFeedback(
            config.feedback,
            true,
            config.labels[selected] +
              " is in the correct position",
            config.reasons[selected] ||
              "This evidence belongs at this point in the trace.",
            "Choose the next evidence card based on the process sequence."
          );
        }
      });
    });

    query(config.resetSelector).addEventListener(
      "click",
      resetActivity
    );

    resetActivity();
  }

  /* =======================================================
     SECTION 1 — LOT STORY
     ======================================================= */

  createSequenceActivity({
    sectionId: "story",

    actionSelector: "[data-story-action]",
    slotSelector: "[data-story-slot]",
    dataAttribute: "storyAction",
    resetSelector: "#resetStory",
    feedback: query("#storyFeedback"),

    order: [
      "source",
      "production",
      "finished",
      "quality",
      "inventory",
      "customer"
    ],

    labels: {
      source: "Supplier / Source Lot",
      production: "Production Event",
      finished: "Finished Lot",
      quality: "Quality Evidence",
      inventory: "Inventory / Order",
      customer: "Customer / Shipment"
    },

    reasons: {
      source:
        "The trace begins with the authoritative supplier or source-lot identity.",

      production:
        "The production event shows where the source material was consumed.",

      finished:
        "The finished lot identifies the output population created by production.",

      quality:
        "Quality evidence connects results, decisions, HOLDs, and investigations.",

      inventory:
        "Inventory and order records connect the finished lot to commercial movement.",

      customer:
        "Customer and shipment evidence complete the outward genealogy."
    },

    completeTitle: "Full lot story built",

    completeExplanation:
      "Source identity, production, finished product, Quality evidence, inventory, and shipment remain connected.",

    completeNextAction:
      "Mark Section 1 complete, then continue to authoritative sources."
  });

  /* =======================================================
     SECTION 2 — SOURCE ROUTER
     ======================================================= */

  let currentRouteRequest = null;
  let routedRequestCount = 0;

  const sourceFeedback =
    query("#sourceFeedback");

  const sourceExplanations = {
    acctivate:
      "Acctivate is the authoritative starting point for inventory transactions, genealogy, production consumption, orders, customers, and shipments.",

    quality:
      "Quality records are the starting point for samples, results, Quality Issues, HOLD evidence, investigations, and Quality decisions.",

    physical:
      "Physical labels and pallet controls provide direct evidence of what is actually present.",

    organic:
      "Supplier and organic records support certification, exact product scope, supplier identity, receipt evidence, and source-lot eligibility.",

    procedure:
      "The current controlled procedure defines the approved trace, correction, escalation, and authorization method."
  };

  function resetSourceRouter() {
    currentRouteRequest = null;
    routedRequestCount = 0;
    sectionState.sources = false;

    queryAll("[data-route-request]").forEach(
      function (button) {
        button.disabled = false;

        button.classList.remove(
          "tr-is-selected",
          "tr-is-correct",
          "tr-is-incorrect"
        );
      }
    );

    sourceFeedback.className = "tr-result";
    sourceFeedback.innerHTML = "";
  }

  queryAll("[data-route-request]").forEach(
    function (button) {
      button.addEventListener("click", function () {
        queryAll("[data-route-request]").forEach(
          function (otherButton) {
            otherButton.classList.remove(
              "tr-is-selected",
              "tr-is-incorrect"
            );
          }
        );

        currentRouteRequest = button;

        button.classList.add("tr-is-selected");
      });
    }
  );

  queryAll("[data-route-destination]").forEach(
    function (destinationButton) {
      destinationButton.addEventListener(
        "click",
        function () {
          if (!currentRouteRequest) {
            showFeedback(
              sourceFeedback,
              false,
              "No evidence request selected",
              "A source cannot be evaluated until a specific traceability question is selected.",
              "Select one request and then choose its best starting source."
            );

            return;
          }

          const expected =
            currentRouteRequest.dataset.routeTarget;

          const selected =
            destinationButton.dataset
              .routeDestination;

          if (selected !== expected) {
            currentRouteRequest.classList.add(
              "tr-is-incorrect"
            );

            showFeedback(
              sourceFeedback,
              false,
              destinationButton.textContent.trim() +
                " is not the best starting source",
              "Think about which record directly answers the selected question.",
              "Keep the request selected and choose the correct evidence source."
            );

            return;
          }

          currentRouteRequest.classList.remove(
            "tr-is-selected",
            "tr-is-incorrect"
          );

          currentRouteRequest.classList.add(
            "tr-is-correct"
          );

          currentRouteRequest.disabled = true;
          currentRouteRequest = null;
          routedRequestCount += 1;

          if (routedRequestCount === 7) {
            showActivityComplete(
              sourceFeedback,
              "All evidence requests routed correctly",
              "Each investigation begins with the source best suited to answer that type of question.",
              "Mark Section 2 complete, then practice a backward trace."
            );

            enableSectionButton(
              "sources",
              "Mark Section 2 Complete"
            );
          } else {
            showFeedback(
              sourceFeedback,
              true,
              "Correct starting source",
              sourceExplanations[selected],
              "Select another unrouted request."
            );
          }
        }
      );
    }
  );

  query("#resetSourceRouter").addEventListener(
    "click",
    resetSourceRouter
  );

  resetSourceRouter();

  /* =======================================================
     SECTION 3 — BACKWARD TRACE
     ======================================================= */

  createSequenceActivity({
    sectionId: "backward",

    actionSelector: "[data-backward]",
    slotSelector: "[data-back-slot]",
    dataAttribute: "backward",
    resetSelector: "#resetBackward",
    feedback: query("#backwardFeedback"),

    order: [
      "finished",
      "production",
      "source",
      "receipt",
      "organic",
      "quality"
    ],

    labels: {
      finished: "Finished Lot",
      production: "Production",
      source: "Source Lot",
      receipt: "Receiving Evidence",
      organic: "Organic Certificate / Scope",
      quality: "Quality Evidence"
    },

    reasons: {
      finished:
        "The exact finished lot defines the subject population for the investigation.",

      production:
        "The production record identifies where the finished lot was created.",

      source:
        "The source lot identifies the material consumed in the production event.",

      receipt:
        "Receiving evidence connects the physical source lot to the supplier delivery.",

      organic:
        "The current certificate and exact certified product scope support organic eligibility.",

      quality:
        "Quality evidence completes the lot-specific quality story."
    },

    completeTitle: "Backward trace complete",

    completeExplanation:
      "The finished lot is connected to production, its verified source lot, receiving evidence, organic evidence, and applicable Quality evidence.",

    completeNextAction:
      "Mark Section 3 complete, then trace a source lot forward."
  });

  /* =======================================================
     SECTION 4 — FORWARD TRACE
     ======================================================= */

  const forwardDescriptions = {
    source:
      "The subject source lot defines the starting population.",

    production:
      "The production record shows where source lot 26-1231 was consumed.",

    quality:
      "Quality evidence supports status, testing, HOLD, and disposition decisions.",

    finished:
      "ROF26275 is the verified finished lot associated with source lot 26-1231.",

    inventory:
      "Inventory and order records show the commercial movement of ROF26275.",

    customer:
      "The customer record identifies the recipient of the affected finished lot.",

    shipment:
      "Shipment evidence completes the verified outward branch."
  };

  const forwardSeen = new Set();

  const forwardDetail =
    query("#forwardDetail");

  const forwardFeedback =
    query("#forwardFeedback");

  queryAll("[data-forward-node]").forEach(
    function (button) {
      button.addEventListener("click", function () {
        const node =
          button.dataset.forwardNode;

        forwardSeen.add(node);

        button.classList.add("is-explored");

        forwardDetail.innerHTML =
          "<strong>✓ " +
          button.textContent.trim() +
          "</strong><br>" +
          forwardDescriptions[node];

        if (
          forwardSeen.size ===
          Object.keys(forwardDescriptions).length
        ) {
          showActivityComplete(
            forwardFeedback,
            "Forward trace complete",
            "Every supported branch for source lot 26-1231 was explored without adding unrelated finished lot OTOF26296.",
            "Mark Section 4 complete, then build the organic evidence chain."
          );

          enableSectionButton(
            "forward",
            "Mark Section 4 Complete"
          );
        } else {
          showFeedback(
            forwardFeedback,
            true,
            "Supported branch found",
            forwardDescriptions[node],
            "Continue until every supported node is green."
          );
        }
      });
    }
  );

  /* =======================================================
     SECTION 5 — ORGANIC TRACEABILITY
     ======================================================= */

  createSequenceActivity({
    sectionId: "organic",

    actionSelector: "[data-organic-action]",
    slotSelector: "[data-organic-slot]",
    dataAttribute: "organicAction",
    resetSelector: "#resetOrganic",
    feedback: query("#organicFeedback"),

    order: [
      "supplier",
      "certificate",
      "receipt",
      "storage",
      "production",
      "finished",
      "inventory",
      "shipment"
    ],

    labels: {
      supplier: "Certified Supplier",
      certificate: "Certificate + Product Scope",
      receipt: "Receipt + Source Lot",
      storage: "CIVC Storage / Silo",
      production: "Organic Production",
      finished: "Finished Organic Lot",
      inventory: "Organic Inventory",
      shipment: "Shipment / Customer"
    },

    reasons: {
      supplier:
        "The organic trace begins with the actual supplier responsible for the delivered material.",

      certificate:
        "The certificate and exact certified product scope support the product's organic eligibility.",

      receipt:
        "Receiving evidence connects the certified source to the actual material and source lot received by CIVC.",

      storage:
        "Organic identity and segregation must remain intact while the material is stored onsite.",

      production:
        "The production record connects the organic source material to the processing event.",

      finished:
        "The finished organic lot identifies the output population created by production.",

      inventory:
        "Inventory records preserve finished-lot identity, organic status, quantity, and location.",

      shipment:
        "Customer and shipment evidence complete the outward organic trace."
    },

    completeTitle: "Organic evidence chain complete",

    completeExplanation:
      "Certified supplier, exact product scope, receipt, onsite identity, production, finished lot, inventory, and shipment remain connected.",

    completeNextAction:
      "Mark Section 5 complete, then practice preserving conflicts."
  });

  /* =======================================================
     GENERIC MULTI-SELECT GRADER
     ======================================================= */

  function configureMultiSelect(
    buttons,
    feedbackElement,
    sectionId,
    expectedCount,
    completeTitle,
    completeExplanation
  ) {
    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        button.classList.remove(
          "tr-is-correct",
          "tr-is-incorrect",
          "tr-is-missed"
        );

        button.classList.toggle(
          "tr-is-selected"
        );
      });
    });

    return function () {
      clearGrade(buttons);

      let allCorrect = true;
      let correctCount = 0;

      buttons.forEach(function (button) {
        const selected =
          button.classList.contains(
            "tr-is-selected"
          );

        const shouldBeSelected =
          button.dataset.correct === "true" ||
          button.dataset.incorrect !== "true";

        if (selected && shouldBeSelected) {
          button.classList.add(
            "tr-is-correct"
          );

          correctCount += 1;
        } else if (
          selected &&
          !shouldBeSelected
        ) {
          button.classList.add(
            "tr-is-incorrect"
          );

          allCorrect = false;
        } else if (
          !selected &&
          shouldBeSelected
        ) {
          

          allCorrect = false;
        }
      });

      if (allCorrect) {
        showActivityComplete(
          feedbackElement,
          completeTitle,
          completeExplanation,
          "Mark Section " +
            (sectionIds.indexOf(sectionId) + 1) +
            " complete."
        );

        enableSectionButton(
          sectionId,
          "Mark Section " +
            (sectionIds.indexOf(sectionId) + 1) +
            " Complete"
        );
      } else {
        showFeedback(
          feedbackElement,
          false,
          correctCount +
            " OF " +
            expectedCount +
            " REQUIRED ITEMS FOUND",
          "Review the requirements and try again. Selected incorrect choices are marked in red; unselected answers are not revealed.",
          "Revise the selections and check the activity again."
        );
      }
    };
  }

  /* =======================================================
     SECTION 6 — CONFLICTS
     ======================================================= */

  const conflictButtons =
    queryAll("[data-conflict-action]");

  const gradeConflict =
    configureMultiSelect(
      conflictButtons,
      query("#conflictFeedback"),
      "conflicts",
      4,
      "Conflict response complete",
      "The disagreement remains visible, the product is protected, and correction occurs only through authorized controls."
    );

  query("#checkConflict").addEventListener(
    "click",
    gradeConflict
  );

  /* =======================================================
     SECTION 7 — MASS BALANCE
     ======================================================= */

  let currentBalance = null;

  const balanceFeedback =
    query("#balanceFeedback");

  const balanceAnswer =
    query("#balanceAnswer");

  function chooseRandom(values) {
    return values[
      Math.floor(Math.random() * values.length)
    ];
  }

  function createNewBalance() {
    const starting = chooseRandom([
      1500,
      1800,
      2000,
      2200,
      2500
    ]);

    const remaining = chooseRandom([
      50,
      100,
      150,
      200
    ]);

    const retained = chooseRandom([
      5,
      10,
      15,
      20
    ]);

    const waste = chooseRandom([
      40,
      60,
      80,
      100,
      120
    ]);

    const variance = chooseRandom([
      0,
      10,
      20,
      30,
      40,
      50
    ]);

    const finished =
      starting -
      remaining -
      retained -
      waste -
      variance;

    currentBalance = {
      starting: starting,
      remaining: remaining,
      retained: retained,
      waste: waste,
      variance: variance,
      finished: finished
    };

    query("#balanceStarting").textContent =
      starting + " lb";

    query("#balanceRemaining").textContent =
      remaining + " lb";

    query("#balanceFinished").textContent =
      finished + " lb";

    query("#balanceRetained").textContent =
      retained + " lb";

    query("#balanceWaste").textContent =
      waste + " lb";

    balanceAnswer.value = "";

    balanceFeedback.className = "tr-result";
    balanceFeedback.innerHTML = "";
  }

  query("#checkBalance").addEventListener(
    "click",
    function () {
      const enteredText =
        balanceAnswer.value.trim();

      const enteredValue =
        Number(enteredText);

      if (
        enteredText === "" ||
        !Number.isFinite(enteredValue) ||
        enteredValue < 0
      ) {
        showFeedback(
          balanceFeedback,
          false,
          "Enter a valid nonnegative quantity",
          "A mass-balance answer must be a numeric quantity in pounds.",
          "Calculate Starting − Remaining − Finished − Retained − Waste."
        );

        return;
      }

      if (
        enteredValue === currentBalance.variance
      ) {
        showActivityComplete(
          balanceFeedback,
          currentBalance.variance +
            " lb unexplained",
          "The calculation matches the displayed evidence.",
          currentBalance.variance === 0
            ? "Mark Section 7 complete."
            : "Record and investigate the nonzero variance. Do not invent an adjustment. Then mark Section 7 complete."
        );

        enableSectionButton(
          "balance",
          "Mark Section 7 Complete"
        );
      } else {
        showFeedback(
          balanceFeedback,
          false,
          "Variance does not match the evidence",
          "Use Starting − Remaining − Finished − Retained − Documented Waste.",
          "Recalculate and submit the answer again."
        );
      }
    }
  );

  query("#newBalance").addEventListener(
    "click",
    createNewBalance
  );

  createNewBalance();

  /* =======================================================
     SECTION 8 — MIXED-LOT PALLET
     ======================================================= */

  const palletButtons =
    queryAll("[data-pallet-control]");

  const palletSelected = new Set();

  const slipSheet =
    query("#slipSheetVisual");

  palletButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const control =
        button.dataset.palletControl;

      button.classList.remove(
        "tr-is-correct",
        "tr-is-incorrect",
        "tr-is-missed"
      );

      if (palletSelected.has(control)) {
        palletSelected.delete(control);

        button.classList.remove(
          "tr-is-selected"
        );
      } else {
        palletSelected.add(control);

        button.classList.add(
          "tr-is-selected"
        );
      }

      slipSheet.hidden =
        !palletSelected.has("slip");
    });
  });

  const gradePallet =
    configureMultiSelect(
      palletButtons,
      query("#palletFeedback"),
      "pallet",
      5,
      "Mixed-lot pallet complete",
      "Lot separation, quantity, sequence, and matching shipping evidence are preserved."
    );

  query("#checkPallet").addEventListener(
    "click",
    gradePallet
  );

  /* =======================================================
     SECTION 9 — TRACE PACKAGE
     ======================================================= */

  const packageButtons =
    queryAll("[data-package-item]");

  const packageSelected = new Set();

  const packageList =
    query("#tracePackageList");

  function rebuildPackageList() {
    packageList.innerHTML = "";

    packageButtons.forEach(function (button) {
      const item =
        button.dataset.packageItem;

      if (!packageSelected.has(item)) {
        return;
      }

      const listItem =
        document.createElement("li");

      listItem.textContent =
        (button.dataset.incorrect === "true"
          ? "✕ "
          : "✓ ") +
        button.textContent.trim();

      packageList.appendChild(listItem);
    });
  }

  packageButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const item =
        button.dataset.packageItem;

      button.classList.remove(
        "tr-is-correct",
        "tr-is-incorrect",
        "tr-is-missed"
      );

      if (packageSelected.has(item)) {
        packageSelected.delete(item);

        button.classList.remove(
          "tr-is-selected"
        );
      } else {
        packageSelected.add(item);

        button.classList.add(
          "tr-is-selected"
        );
      }

      rebuildPackageList();
    });
  });

  const gradePackage =
    configureMultiSelect(
      packageButtons,
      query("#tracePackageFeedback"),
      "package",
      10,
      "Trace package complete",
      "Original searches, parameters, backward, forward, organic and Quality evidence, conflicts, assumptions, quantities, and reviewer conclusions are preserved."
    );

  query("#checkTracePackage").addEventListener(
    "click",
    gradePackage
  );

  /* =======================================================
     SECTION 10 — QUIZ
     ======================================================= */

  const quizConfirmation =
    query("#trQuizConfirmation");

  const quizCompleteButton =
    query(
      '[data-complete-section="quiz"]'
    );

  quizConfirmation.addEventListener(
    "change",
    function () {
      sectionState.quiz =
        quizConfirmation.checked;

      quizCompleteButton.disabled =
        !quizConfirmation.checked;

      quizCompleteButton.classList.toggle(
        "is-ready",
        quizConfirmation.checked
      );

      quizCompleteButton.textContent =
        quizConfirmation.checked
          ? "✓ QUIZ CONFIRMED — Mark Section 10 Complete →"
          : "Confirm Quiz Completion Above";
    }
  );

  /* =======================================================
     SECTION 11 — PRACTICAL PREPARATION
     ======================================================= */

  const practicalFeedback =
    query("#practicalFeedback");

  queryAll("[data-practical-answer]").forEach(
    function (button) {
      button.addEventListener("click", function () {
        queryAll(
          "[data-practical-answer]"
        ).forEach(function (otherButton) {
          otherButton.classList.remove(
            "tr-is-correct",
            "tr-is-incorrect"
          );
        });

        if (
          button.dataset.practicalAnswer ===
          "fresh"
        ) {
          button.classList.add(
            "tr-is-correct"
          );

          showActivityComplete(
            practicalFeedback,
            "Correct practical path selected",
            "Competency requires fresh lots, current systems and records, organic evidence, realistic discrepancies, quantity reconciliation, and direct evaluator observation.",
            "Mark online preparation complete and report to the authorized evaluator."
          );

          enableSectionButton(
            "practical",
            "Mark Online Preparation Complete"
          );
        } else {
          button.classList.add(
            "tr-is-incorrect"
          );

          showFeedback(
            practicalFeedback,
            false,
            "Online examples do not grant authorization",
            "Passing the Form or repeating examples cannot replace a fresh practical evaluation.",
            "Select the option requiring fresh work with an authorized evaluator."
          );
        }
      });
    }
  );

  /* =======================================================
     SECTION-COMPLETION BUTTONS
     ======================================================= */

  queryAll("[data-complete-section]").forEach(
    function (button) {
      button.addEventListener("click", function () {
        const sectionId =
          button.dataset.completeSection;

        const requirementSatisfied =
          sectionState[sectionId] ||
          (
            sectionId === "quiz" &&
            quizConfirmation.checked
          );

        if (requirementSatisfied) {
          completeSection(sectionId, button);
        }
      });
    }
  );

  /* =======================================================
     ACTIVE NAVIGATION
     ======================================================= */

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          queryAll("[data-menu-section]").forEach(
            function (link) {
              link.classList.toggle(
                "is-active",
                link.dataset.menuSection ===
                  entry.target.id
              );
            }
          );
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0
      }
    );

    queryAll(".tr-course-section").forEach(
      function (section) {
        observer.observe(section);
      }
    );
  }

  updateProgress();
})();
(function(){"use strict";const root=document.getElementById('trn005Course');if(!root)return;const boxes=[...root.querySelectorAll('[data-tr-reading]')];function update(){const terms=boxes.filter(b=>b.dataset.trReading.startsWith('term-'));const count=terms.filter(b=>b.checked).length;document.getElementById('trReadingStatus').textContent=count+' of '+terms.length+' terms reviewed; '+boxes.filter(b=>b.checked).length+' of '+boxes.length+' total reading checks';const bar=document.getElementById('trReadingProgress');bar.max=terms.length;bar.value=count}boxes.forEach(b=>{const key='civc-trn005-read-v1-'+b.dataset.trReading;try{b.checked=localStorage.getItem(key)==='yes'}catch(e){}b.addEventListener('change',()=>{try{localStorage.setItem(key,b.checked?'yes':'no')}catch(e){}update()})});update();const form=document.getElementById('trn005QuestionForm');form.addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('trn005Question').value.trim(),status=document.getElementById('trn005QuestionStatus');if(!q){status.textContent='Enter a question or comment.';return}const name=document.getElementById('trn005Name').value.trim(),section=document.getElementById('trn005Section').value;status.textContent='Your email app should open. Add the training contact and press Send. Nothing has been submitted yet.';location.href='mailto:?subject='+encodeURIComponent('CIVC TRN-005 Training Question: '+section)+'&body='+encodeURIComponent('Name: '+(name||'Not provided')+'\nSection: '+section+'\n\n'+q)})})();
