(function () {
  "use strict";

  const course = document.getElementById("trn004Course");

  if (!course) {
    return;
  }

  const getById = function (id) {
    return document.getElementById(id);
  };

  const getAll = function (selector) {
    return Array.from(course.querySelectorAll(selector));
  };

  const progress = {
    core: false,
    preop: false,
    organicSequence: false,
    organicScenario: false,
    deviation: false,
    knowledge: false
  };

  function updateProgress() {
    const completed = Object.values(progress).filter(Boolean).length;
    const total = Object.keys(progress).length;
    const percent = Math.round((completed / total) * 100);

    getById("opProgressBar").style.width = percent + "%";
    getById("opProgressText").textContent =
      "Core progress: " + percent + "%";

    getById("opProgressTrack").setAttribute(
      "aria-valuenow",
      String(percent)
    );

    getById("opProgressStatus").textContent =
      percent === 100
        ? "Common Operator and Organic Core reviewed"
        : "Complete the Common Operator and Organic Core";
  }

  function showCorrect(element, title, message) {
    element.className = "op-result is-visible is-correct";

    element.innerHTML =
      "<strong>✓ " +
      title +
      "</strong>" +
      "<span>" +
      message +
      "</span>";
  }

  function showIncorrect(element, title, message) {
    element.className = "op-result is-visible is-incorrect";

    element.innerHTML =
      "<strong>✕ " +
      title +
      "</strong>" +
      "<span>" +
      message +
      "</span>";
  }

  function sameMembers(first, second) {
    return (
      first.length === second.length &&
      first.every(function (item) {
        return second.includes(item);
      })
    );
  }

  function numberedCards(items, className) {
    return items
      .map(function (item, index) {
        return (
          '<article class="' +
          className +
          '">' +
          "<span>" +
          String(index + 1).padStart(2, "0") +
          "</span>" +
          "<p>" +
          item +
          "</p>" +
          "</article>"
        );
      })
      .join("");
  }

  const equipmentLines = [
    {
      key: "flour",
      number: "LINE 1",
      title: "Flour Milling & Sifting",
      status: "CONDITIONAL QUALIFICATION",
      type: "conditional",
      route: [
        "Shuttle",
        "Fitz Mill DAS06",
        "48-inch SWECO",
        "24-inch SWECO",
        "Flour / Bran Collection"
      ],
      description:
        "Reduces identified oat material to the required flour size and separates flour and bran streams.",
      duties: [
        "Verify order, product, lot, status, and prior product.",
        "Confirm Fitz screen, product setup, and sifter mesh.",
        "Inspect mill, screens, sifters, containers, and foreign-material controls.",
        "Operate the approved route and monitor discharge, flour, bran, and product condition.",
        "Protect remaining product and complete records."
      ],
      problems: [
        "Wrong Fitz screen or undocumented setting",
        "Torn or damaged sifter screen",
        "Loose component, residue, or abnormal discharge",
        "Collection label mismatch or near overflow"
      ],
      qualification: [
        "Pre-op and line release",
        "Correct documented setup",
        "Startup and product routing",
        "Collection identification",
        "Shutdown and records",
        "Wrong-setup or damaged-screen deviation"
      ],
      boundary:
        "Record only the exact Fitz Mill, SWECO assets, configuration, product scope, and organic scope demonstrated."
    },
    {
      key: "roller",
      number: "LINE 2",
      title: "Roller Mill Processing",
      status: "RESTRICTED",
      type: "restricted",
      route: [
        "Auger",
        "RMS Roller Mill 8×24",
        "Dust Collection",
        "Conveyor / Discharge"
      ],
      description:
        "Feeds identified oat material through controlled roller milling and conveys the milled product onward.",
      duties: [
        "Verify material, lot, order, status, prior product, and approved configuration.",
        "Inspect route, guards, dust collection, and discharge.",
        "Use only approved gap and control-panel sequence.",
        "Monitor feed, sound, movement, dust, and discharge.",
        "Perform required product checks and protect deviations."
      ],
      problems: [
        "Backed-up inlet or wrong material route",
        "Missing or damaged guard",
        "Abnormal sound, vibration, or dust collection",
        "Out-of-specification thickness or appearance"
      ],
      qualification: [
        "Verified instruction",
        "Approved gap and configuration",
        "Startup and feed control",
        "In-process checks",
        "Shutdown and records",
        "Out-of-specification response"
      ],
      boundary:
        "Independent qualification remains restricted until the exact procedure, limits, and check method are verified."
    },
    {
      key: "mixing",
      number: "LINE 3",
      title: "Mixing",
      status: "ASSET-SPECIFIC",
      type: "conditional",
      route: [
        "Ingredient Verification",
        "Defender 3000 Scale",
        "Assigned Mixer",
        "Identified Discharge"
      ],
      description:
        "Combines correctly identified and weighed ingredients according to the approved formula.",
      duties: [
        "Verify order, formula, ingredients, lots, organic status, and release status.",
        "Verify prior product, cleaning evidence, mixer clearance, and condition.",
        "Verify scale readiness and weigh each ingredient.",
        "Follow approved addition sequence and parameters.",
        "Discharge into identified containers and complete batch records."
      ],
      problems: [
        "Wrong ingredient, lot, or status",
        "Incorrect weight or substitution",
        "Residue or failed clearance",
        "Undocumented sequence or setting"
      ],
      qualification: [
        "Formula and lot verification",
        "Scale check and weighing",
        "Loading sequence",
        "Mixing and discharge",
        "Batch identification",
        "Wrong-ingredient or weight deviation"
      ],
      boundary:
        "The record must name the exact mixer. Qualification on one mixer does not qualify every mixer."
    },
    {
      key: "smallpack",
      number: "LINE 4",
      title: "Primary / Small-Package Packaging",
      status: "SUPERVISED / RESTRICTED",
      type: "restricted",
      route: [
        "Bulk Product",
        "Logical S4",
        "Package",
        "Continuous Band Sealer",
        "Weight Check"
      ],
      description:
        "Converts identified bulk product into accurately filled, sealed, coded, and verified packages.",
      duties: [
        "Verify product, lot, status, package, label, and code.",
        "Complete clearance and verify the product-contact route.",
        "Verify supply, feed, weigh, drop, and container route.",
        "Use approved setup and target weight.",
        "Monitor fill, seals, coding, rejects, and records."
      ],
      problems: [
        "Underweight or overweight package",
        "Poor or incomplete seal",
        "Wrong or unreadable lot code",
        "Damaged or incorrect package"
      ],
      qualification: [
        "Line clearance",
        "Approved setup",
        "Weigh and fill",
        "Seal and code",
        "Reject handling",
        "Weight or code deviation"
      ],
      boundary:
        "Independent operation remains restricted until machine-specific instructions are approved and demonstrated."
    },
    {
      key: "largepack",
      number: "LINE 5",
      title: "Finished Package Handling / Large Retail",
      status: "COMPONENT-SCOPE SPECIFIC",
      type: "conditional",
      route: [
        "Finished Package",
        "Videojet",
        "Metal Detector",
        "Conveyor",
        "Taping / Final Closure"
      ],
      description:
        "Moves finished packages through coding, foreign-material verification, conveying, and final closure.",
      duties: [
        "Verify released product, lot, packaging, organic claim, and code.",
        "Verify Videojet information.",
        "Complete approved detector verification.",
        "Monitor rejects, flow, and package condition.",
        "Verify closure and records."
      ],
      problems: [
        "Failed metal-detector verification",
        "Wrong or unreadable code",
        "Rejected package not segregated",
        "Damaged package or failed closure"
      ],
      qualification: [
        "Product and package verification",
        "Coding",
        "Detector checks",
        "Conveyor and closure",
        "Records",
        "Failed-detector boundary"
      ],
      boundary:
        "List the exact components demonstrated; one component does not equal the entire line."
    },
    {
      key: "oven",
      number: "LINE 6",
      title: "Oven / Pan Fill / Baking & Cooling",
      status: "AWARENESS ONLY",
      type: "noqual",
      route: [
        "Analog Weigher",
        "Preparation Table",
        "Reed 5-26X110",
        "Cooling Racks"
      ],
      description:
        "Weighs and prepares identified oat product, processes it thermally, then unloads and cools it.",
      duties: [
        "Recognize product, lot, status, scale, and preparation controls.",
        "Recognize route and approved time/temperature parameters.",
        "Monitor only under supervision and current instruction.",
        "Recognize alarms and deviations.",
        "Protect product and time/temperature evidence."
      ],
      problems: [
        "Time or temperature outside requirement",
        "Alarm or abnormal movement",
        "Wrong product, lot, or setting",
        "Uncontrolled unloading, cooling, or exposure"
      ],
      qualification: [
        "Material route awareness",
        "Control-point identification",
        "Deviation recognition",
        "Product protection",
        "Record awareness",
        "No independent operation"
      ],
      boundary:
        "Do not authorize independent operation until a complete controlled procedure and limits are approved."
    },
    {
      key: "grain",
      number: "LINE 7",
      title: "Grain Cleaning & Hulling",
      status: "SUPERVISED / PENDING PROCEDURES",
      type: "restricted",
      route: [
        "Convey",
        "Screen / Size",
        "Aspirate",
        "Destone",
        "Hull",
        "Separate / Classify",
        "Discharge"
      ],
      description:
        "Prepares incoming grain through staged conveying, screening, aspiration, destoning, hulling, and separation.",
      duties: [
        "Verify source grain, lot, organic status, release status, prior product, and clean start.",
        "Follow only the verified route.",
        "Inspect screening, airflow, destoning, hulling, and separation.",
        "Monitor product, reject, and by-product streams.",
        "Respond to plugging without bypass."
      ],
      problems: [
        "Plugged transfer or wrong route",
        "Damaged screen or abnormal airflow",
        "Unexpected material in product or reject stream",
        "Abnormal vibration, dust, or product quality"
      ],
      qualification: [
        "Verified sequence",
        "Pre-op and route",
        "Stream recognition",
        "Sampling and foreign-material controls",
        "Shutdown and records",
        "Plugging or abnormal-stream deviation"
      ],
      boundary:
        "Independent qualification waits for verified point-of-work procedures and exact assets."
    }
  ];

  const organicControls = [
    "Verify product, lot, release status, and organic status.",
    "Verify previous product and required cleaning evidence.",
    "Maintain the approved route and protect against commingling.",
    "Keep source material, WIP, partials, purge, rework, rejects, by-products, and finished product identified.",
    "Stop, establish the boundary, protect/HOLD, preserve evidence, and report when organic integrity is uncertain.",
    "Do not independently approve substitutions, restore organic status, or release HOLD."
  ];

  function buildEquipmentModules() {
    const container = getById("equipmentLineModules");

    equipmentLines.forEach(function (line) {
      const details = document.createElement("details");

      details.className =
        "op-line-module op-line-" + line.type;

      details.dataset.line = line.key;

      details.innerHTML =
        "<summary>" +
          '<div class="op-line-number">' +
            line.number +
          "</div>" +
          '<div class="op-line-title">' +
            "<h3>" + line.title + "</h3>" +
            "<p>" + line.route.join(" → ") + "</p>" +
          "</div>" +
          '<div class="op-line-status">' +
            line.status +
          "</div>" +
          '<div class="op-chevron">⌄</div>' +
        "</summary>" +

        '<div class="op-line-training">' +

          '<section class="op-module-intro">' +
            "<div>" +
              '<p class="op-kicker">WHAT THIS LINE DOES</p>' +
              "<h4>" + line.title + "</h4>" +
              "<p>" + line.description + "</p>" +
            "</div>" +

            '<div class="op-route-card">' +
              "<span>PROCESS ROUTE</span>" +
              "<strong>" + line.route.join(" → ") + "</strong>" +
            "</div>" +
          "</section>" +

          "<section>" +
            '<p class="op-kicker">YOUR WORK ON THIS LINE</p>' +
            "<h4>During normal work, you will</h4>" +
            '<div class="op-module-grid">' +
              numberedCards(line.duties, "op-info-card") +
            "</div>" +
          "</section>" +

          '<section class="op-organic-module">' +
            '<p class="op-kicker">ORGANIC CONTROLS ON THIS LINE</p>' +
            "<h4>Protect identity, cleaning, segregation, and status</h4>" +
            '<div class="op-module-grid">' +
              numberedCards(organicControls, "op-organic-card") +
            "</div>" +
          "</section>" +

          "<section>" +
            '<p class="op-kicker">FOLLOW THE PROCESS</p>' +
            "<h4>Explore the material route</h4>" +
            '<div class="op-route-explorer" ' +
              'data-route-explorer="' + line.key + '">' +
            "</div>" +
            '<div class="op-result" ' +
              'data-route-result="' + line.key + '">' +
            "</div>" +
          "</section>" +

          "<section>" +
            '<p class="op-kicker">WATCH FOR THESE PROBLEMS</p>' +
            "<h4>Select every condition that should stop or control the process</h4>" +

            '<div class="op-problem-grid">' +
              line.problems
                .map(function (problem) {
                  return (
                    '<button type="button" ' +
                      'data-problem="' + line.key + '" ' +
                      'data-correct="true">' +
                      problem +
                    "</button>"
                  );
                })
                .join("") +

              '<button type="button" ' +
                'data-problem="' + line.key + '" ' +
                'data-correct="false">' +
                "Minor cosmetic scuff with no effect on product or controls" +
              "</button>" +
            "</div>" +

            '<button type="button" class="op-check" ' +
              'data-check-problems="' + line.key + '">' +
              "Check Conditions" +
            "</button>" +

            '<div class="op-result" ' +
              'data-problem-result="' + line.key + '">' +
            "</div>" +
          "</section>" +

          "<section>" +
            '<p class="op-kicker">TRAINER WILL EVALUATE</p>' +
            "<h4>Practical qualification requirements</h4>" +
            '<div class="op-module-grid">' +
              numberedCards(line.qualification, "op-qual-card") +
            "</div>" +
          "</section>" +

          '<section class="op-boundary op-boundary-' +
            line.type +
          '">' +
            '<p class="op-kicker">QUALIFICATION BOUNDARY</p>' +
            "<h4>" + line.status + "</h4>" +
            "<p>" + line.boundary + "</p>" +
            "<p>" +
              "<strong>Online completion does not grant authorization.</strong> " +
              "The evaluator records exact assets, product/configuration, " +
              "organic scope, instruction revision, observed runs, deviation " +
              "response, decision, and restrictions." +
            "</p>" +
          "</section>" +

        "</div>";

      container.appendChild(details);
    });
  }

  buildEquipmentModules();

  const coreSelected = new Set();

  const coreCorrect = [
    "identity",
    "instruction",
    "equipment",
    "cleaning",
    "records"
  ];

  const coreButtons = getAll("[data-core]");

  coreButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const key = button.dataset.core;

      if (coreSelected.has(key)) {
        coreSelected.delete(key);
        button.classList.remove("is-selected");
      } else {
        coreSelected.add(key);
        button.classList.add("is-selected");
      }
    });
  });

  getById("checkCore").addEventListener("click", function () {
    coreButtons.forEach(function (button) {
      button.classList.remove(
        "is-correct",
        "is-incorrect",
        "is-missed"
      );
    });

    coreButtons.forEach(function (button) {
      const key = button.dataset.core;
      const selected = coreSelected.has(key);
      const correct = coreCorrect.includes(key);

      if (selected && correct) {
        button.classList.add("is-correct");
      } else if (selected) {
        button.classList.add("is-incorrect");
      }
    });

    if (sameMembers(Array.from(coreSelected), coreCorrect)) {
      progress.core = true;

      showCorrect(
        getById("coreFeedback"),
        "CORE COMPLETE",
        "All required start conditions were identified."
      );
    } else {
      showIncorrect(
        getById("coreFeedback"),
        "TRY AGAIN",
        "Review the start requirements and try again. Memory is not a controlled setup."
      );
    }

    updateProgress();
  });

  const preopDescriptions = {
    order:
      "Verify the production order identifies the scheduled product, formula, quantity, line, and organic/non-organic status.",

    spec:
      "Use the current approved product specification or formula.",

    lot:
      "Verify the exact source lot and required genealogy. Never invent or borrow material identity.",

    material:
      "The physical material at the machine must match the order, formula, labels, and records.",

    organic:
      "Verify organic status is supported and required controls apply. Do not infer organic eligibility.",

    status:
      "Verify material and product are released for the scheduled use. HOLD or restricted material cannot be used.",

    previous:
      "Identify the previous product and whether the transition requires cleaning or other changeover controls.",

    clean:
      "Verify required cleaning was performed and documented using current CIVC cleaning evidence, including the active Daily Cleaning Log where applicable.",

    clearance:
      "Remove incompatible material, labels, packaging, residue, rework, tools, and documents; verify segregation and the intended route.",

    guards:
      "Required guards, covers, and protective devices must be installed and suitable.",

    devices:
      "Verify required screens, sifters, magnets, detectors, and foreign-material controls.",

    labels:
      "Packaging, labels, source/collection containers, WIP, partials, and by-products must match product, lot, and status.",

    records:
      "Current production, cleaning, inspection, and required equipment records must be available before startup."
  };

  const preopSeen = new Set();

  getAll("[data-preop]").forEach(function (button) {
    button.addEventListener("click", function () {
      const key = button.dataset.preop;

      preopSeen.add(key);
      button.classList.add("is-explored");

      getById("preopDetail").innerHTML =
        "<strong>" +
        button.textContent.trim() +
        "</strong><br>" +
        preopDescriptions[key];

      if (preopSeen.size === 13) {
        progress.preop = true;

        showCorrect(
          getById("preopResult"),
          "PRE-OP REVIEW COMPLETE",
          "All thirteen startup controls were reviewed. If one cannot be verified at the equipment, do not start."
        );

        updateProgress();
      }
    });
  });

  function createSequence(config) {
    let step = 0;

    function resetSequence() {
      step = 0;
      progress[config.state] = false;

      getAll(config.actionSelector).forEach(function (button) {
        button.disabled = false;
      });

      getAll(config.slotSelector).forEach(function (slot, index) {
        const labels = ["First", "Next", "Next", "Next", "Last"];

        slot.classList.remove("is-filled");

        slot.innerHTML =
          "<span>" +
          (index + 1) +
          "</span><strong>" +
          (labels[index] || "Next") +
          "</strong>";
      });

      config.feedback.className = "op-result";
      config.feedback.innerHTML = "";

      updateProgress();
    }

    getAll(config.actionSelector).forEach(function (button) {
      button.addEventListener("click", function () {
        const selected = button.dataset[config.dataAttribute];
        const expected = config.order[step];

        if (selected !== expected) {
          showIncorrect(
            config.feedback,
            "TRY AGAIN",
            "Another required action must occur first."
          );

          return;
        }

        const slot = getAll(config.slotSelector)[step];

        slot.classList.add("is-filled");

        slot.innerHTML =
          "<span>" +
          (step + 1) +
          "</span><strong>" +
          config.labels[selected] +
          "</strong>";

        button.disabled = true;
        step += 1;

        if (step === config.order.length) {
          progress[config.state] = true;

          showCorrect(
            config.feedback,
            "ACTIVITY COMPLETE",
            config.completeMessage
          );

          updateProgress();
        } else {
          showCorrect(
            config.feedback,
            "CORRECT",
            "Continue to the next required action."
          );
        }
      });
    });

    getById(config.resetId).addEventListener(
      "click",
      resetSequence
    );

    resetSequence();
  }

  createSequence({
    state: "organicSequence",
    actionSelector: "[data-organic-action]",
    slotSelector: "[data-organic-slot]",
    dataAttribute: "organicAction",
    order: [
      "order",
      "material",
      "previous",
      "clean",
      "route"
    ],
    labels: {
      order: "Verify order/formula/status",
      material: "Verify material and lot",
      previous: "Verify previous product",
      clean: "Verify cleaning and clearance",
      route: "Verify route/containers/segregation"
    },
    feedback: getById("organicSequenceFeedback"),
    completeMessage:
      "The organic start sequence was completed in order.",
    resetId: "resetOrganicSequence"
  });

  const organicSelected = new Set();

  const organicCorrect = [
    "stop",
    "protect",
    "report"
  ];

  const organicButtons = getAll("[data-organic-response]");

  organicButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      const key = button.dataset.organicResponse;

      if (organicSelected.has(key)) {
        organicSelected.delete(key);
        button.classList.remove("is-selected");
      } else {
        organicSelected.add(key);
        button.classList.add("is-selected");
      }
    });
  });

  getById("checkOrganicScenario").addEventListener(
    "click",
    function () {
      organicButtons.forEach(function (button) {
        button.classList.remove(
          "is-correct",
          "is-incorrect",
          "is-missed"
        );
      });

      organicButtons.forEach(function (button) {
        const key = button.dataset.organicResponse;
        const selected = organicSelected.has(key);
        const correct = organicCorrect.includes(key);

        if (selected && correct) {
          button.classList.add("is-correct");
        } else if (selected) {
          button.classList.add("is-incorrect");
        }
      });

      if (
        sameMembers(
          Array.from(organicSelected),
          organicCorrect
        )
      ) {
        progress.organicScenario = true;

        showCorrect(
          getById("organicScenarioFeedback"),
          "CORRECT",
          "Do not start. Protect the materials and line, preserve existing evidence, and escalate. Never backfill cleaning evidence."
        );
      } else {
        showIncorrect(
          getById("organicScenarioFeedback"),
          "TRY AGAIN",
          "Appearance or a test run cannot replace required cleaning evidence. Do not backfill records."
        );
      }

      updateProgress();
    }
  );

  createSequence({
    state: "deviation",
    actionSelector: "[data-boundary-action]",
    slotSelector: "[data-boundary-slot]",
    dataAttribute: "boundaryAction",
    order: [
      "stop",
      "boundary",
      "hold",
      "report"
    ],
    labels: {
      stop: "Stop process",
      boundary: "Establish product boundary",
      hold: "Protect/HOLD product",
      report: "Preserve findings and report"
    },
    feedback: getById("boundaryFeedback"),
    completeMessage:
      "The process was stopped, the product boundary established, affected product protected, and findings reported.",
    resetId: "resetBoundary"
  });

  getById("opQuizConfirm").addEventListener(
    "change",
    function () {
      progress.knowledge =
        getById("opQuizConfirm").checked;

      updateProgress();
    }
  );

  equipmentLines.forEach(function (line) {
    const routeContainer = course.querySelector(
      '[data-route-explorer="' + line.key + '"]'
    );

    const result = course.querySelector(
      '[data-route-result="' + line.key + '"]'
    );

    const explored = new Set();

    line.route.forEach(function (stage, index) {
      const button = document.createElement("button");

      button.type = "button";
      button.className = "op-route-step";
      button.textContent = stage;

      button.addEventListener("click", function () {
        explored.add(stage);
        button.classList.add("is-explored");

        if (explored.size === line.route.length) {
          showCorrect(
            result,
            "ROUTE EXPLORED",
            "Every stage in this equipment-line route was reviewed."
          );
        }
      });

      routeContainer.appendChild(button);

      if (index < line.route.length - 1) {
        const arrow = document.createElement("span");

        arrow.className = "op-route-arrow";
        arrow.textContent = "→";

        routeContainer.appendChild(arrow);
      }
    });
  });

  getAll("[data-problem]").forEach(function (button) {
    button.addEventListener("click", function () {
      button.classList.remove(
        "is-correct",
        "is-incorrect",
        "is-missed"
      );

      button.classList.toggle("is-selected");
    });
  });

  getAll("[data-check-problems]").forEach(function (checkButton) {
    checkButton.addEventListener("click", function () {
      const key = checkButton.dataset.checkProblems;

      const buttons = getAll(
        '[data-problem="' + key + '"]'
      );

      const result = course.querySelector(
        '[data-problem-result="' + key + '"]'
      );

      let allCorrect = true;

      buttons.forEach(function (button) {
        const selected =
          button.classList.contains("is-selected");

        const correct =
          button.dataset.correct === "true";

        button.classList.remove(
          "is-correct",
          "is-incorrect",
          "is-missed"
        );

        if (selected && correct) {
          button.classList.add("is-correct");
        } else if (selected && !correct) {
          button.classList.add("is-incorrect");
          allCorrect = false;
        } else if (!selected && correct) { allCorrect = false; }
      });

      if (allCorrect) {
        showCorrect(
          result,
          "CORRECT",
          "All stopping or process-control conditions were identified."
        );
      } else {
        showIncorrect(
          result,
          "TRY AGAIN",
          "Review the stopping conditions and try again. Selected incorrect options are marked in red."
        );
      }
    });
  });

  getById("closeAllLines").addEventListener(
    "click",
    function () {
      getAll(".op-line-module").forEach(function (module) {
        module.open = false;
      });
    }
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          getAll(".op-course-menu a").forEach(function (link) {
            link.classList.toggle(
              "is-active",
              link.getAttribute("href") ===
                "#" + entry.target.id
            );
          });
        });
      },
      {
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0
      }
    );

    getAll(".op-section").forEach(function (section) {
      observer.observe(section);
    });
  }

  updateProgress();
})();
(function(){"use strict";const root=document.getElementById('trn004Course');if(!root)return;const boxes=[...root.querySelectorAll('[data-op-reading]')];function update(){const terms=boxes.filter(b=>b.dataset.opReading.startsWith('term-'));const count=terms.filter(b=>b.checked).length;document.getElementById('operatorReadingStatus').textContent=count+' of '+terms.length+' terms reviewed; '+boxes.filter(b=>b.checked).length+' of '+boxes.length+' total reading checks';const bar=document.getElementById('operatorReadingProgress');bar.max=terms.length;bar.value=count}boxes.forEach(b=>{const key='civc-trn004-read-v1-'+b.dataset.opReading;try{b.checked=localStorage.getItem(key)==='yes'}catch(e){}b.addEventListener('change',()=>{try{localStorage.setItem(key,b.checked?'yes':'no')}catch(e){}update()})});update();const form=document.getElementById('operatorQuestionForm');form.addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('operatorQuestion').value.trim(),status=document.getElementById('operatorQuestionStatus');if(!q){status.textContent='Enter a question or comment.';return}const name=document.getElementById('operatorName').value.trim(),section=document.getElementById('operatorSection').value;status.textContent='Your email app should open. Add the training contact and press Send. Nothing has been submitted yet.';location.href='mailto:?subject='+encodeURIComponent('CIVC TRN-004 Training Question: '+section)+'&body='+encodeURIComponent('Name: '+(name||'Not provided')+'\nSection: '+section+'\n\n'+q)})})();
