(function () {

  "use strict";

  const course = document.getElementById("trn001Course");

  if (!course) {
    return;
  }

  const sectionIds = [
    "why",
    "respond",
    "identity",
    "organic",
    "records",
    "bridges",
    "emergency",
    "authorization",
    "quiz",
    "walkthrough"
  ];

  const completedSections = new Set();

  const state = {
    evidence: false,
    response: false,
    protection: false,
    identity: false,

    organicControls: false,
    organicScenario: false,
    organicDecisions: false,

    record: false,
    instruction: false,
    bridges: false,
    evacuation: false,
    authorization: false,
    preparation: false
  };

  const progressBar =
    document.getElementById("orProgressBar");

  const progressText =
    document.getElementById("orProgressText");

  const progressStatus =
    document.getElementById("orProgressStatus");

  const progressTrack =
    document.getElementById("orProgressTrack");

  const courseComplete =
    document.getElementById("orCourseComplete");

  function updateProgress() {

    const percentage = Math.round(
      (completedSections.size / sectionIds.length) * 100
    );

    if (progressBar) {
      progressBar.style.width = percentage + "%";
    }

    if (progressText) {
      progressText.textContent =
        "Course progress: " + percentage + "%";
    }

    if (progressTrack) {
      progressTrack.setAttribute(
        "aria-valuenow",
        String(percentage)
      );
    }

    if (progressStatus) {

      const remaining =
        sectionIds.length - completedSections.size;

      progressStatus.textContent =
        percentage === 100
          ? "Online orientation reviewed"
          : remaining +
            (remaining === 1
              ? " section remaining"
              : " sections remaining");

    }

    if (courseComplete) {
      courseComplete.hidden =
        percentage !== 100;
    }

    course
      .querySelectorAll("[data-menu-section]")
      .forEach(function (link) {

        link.classList.toggle(
          "is-complete",
          completedSections.has(
            link.dataset.menuSection
          )
        );

      });

  }

  function result(
    element,
    correct,
    title,
    explanation
  ) {

    if (!element) {
      return;
    }

    element.className =
      "or-result-panel is-visible " +
      (correct
        ? "is-correct"
        : "is-incorrect");

    element.innerHTML =
      '<span class="or-result-title">' +
      (correct
        ? "✓ CORRECT"
        : "✕ TRY AGAIN") +
      "</span>" +
      "<span>" +
      title +
      "</span><br>" +
      "<span>" +
      explanation +
      "</span>";

  }

  function activityComplete(
    element,
    explanation
  ) {

    if (!element) {
      return;
    }

    element.className =
      "or-result-panel is-visible is-correct";

    element.innerHTML =
      '<span class="or-result-title">' +
      "✓ ACTIVITY COMPLETE" +
      "</span>" +
      "<span>" +
      explanation +
      "</span>";

  }

  function clearGradeClasses(elements) {

    elements.forEach(function (element) {

      element.classList.remove(
        "or-is-correct",
        "or-is-incorrect",
        "or-is-missed"
      );

    });

  }

  function sameMembers(first, second) {

    return (
      first.length === second.length &&
      first.every(function (item) {
        return second.includes(item);
      })
    );

  }

  function enableSection(
    sectionId,
    label
  ) {

    const button =
      course.querySelector(
        "[data-complete-section='" +
          sectionId +
          "']"
      );

    if (
      !button ||
      button.classList.contains("is-complete")
    ) {
      return;
    }

    button.disabled = false;

    button.classList.add("is-ready");

    button.textContent =
      "✓ Activity Complete — " + label;

  }

  function completeSection(
    sectionId,
    button
  ) {

    completedSections.add(sectionId);

    button.disabled = true;

    button.classList.remove("is-ready");

    button.classList.add("is-complete");

    button.textContent =
      "Section Complete ✓";

    updateProgress();

  }

  /* =========================================================
     EVIDENCE CHAIN
     ========================================================= */

  const chainText = {

    ingredient:
      "Ingredient identity connects received material to the correct product, source, lot, and controlled status. Organic status must be supported rather than assumed.",

    lot:
      "Lot identity preserves traceability. Never create, borrow, or guess a lot number.",

    process:
      "Process evidence shows which handling, cleaning, segregation, equipment, and production controls were actually performed.",

    record:
      "Records preserve truthful evidence of identity, status, quantities, checks, cleaning, results, actions, and corrections.",

    finished:
      "Finished-product identity connects the production history, ingredients, lot status, applicable testing, packaging, and shipment.",

    consumer:
      "The consumer and CIVC customers depend on every earlier link in the chain being accurate and supportable."

  };

  const chainSeen = new Set();

  const chainDetail =
    document.getElementById(
      "evidenceChainDetail"
    );

  const chainCount =
    document.getElementById(
      "evidenceChainCount"
    );

  const chainResult =
    document.getElementById(
      "evidenceChainResult"
    );

  course
    .querySelectorAll("[data-chain]")
    .forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.chain;

          chainSeen.add(key);

          button.classList.add(
            "is-explored"
          );

          chainDetail.innerHTML =
            "<strong>" +
            button.textContent.trim() +
            "</strong><br>" +
            chainText[key];

          chainCount.textContent =
            chainSeen.size +
            " of 6 links explored";

          if (chainSeen.size === 6) {

            state.evidence = true;

            activityComplete(
              chainResult,
              "You explored the full evidence chain from ingredient identity to consumer protection."
            );

            enableSection(
              "why",
              "Mark Section 1 Complete"
            );

          }

        }
      );

    });

  /* =========================================================
     RESPONSE BUILDER
     ========================================================= */

  const responseSequence = [
    "stop",
    "protect",
    "report"
  ];

  const responseLabels = {
    stop: "🛑 STOP",
    protect: "🛡️ PROTECT",
    report: "📣 REPORT"
  };

  let responseStep = 0;

  const responseFeedback =
    document.getElementById(
      "responseBuilderFeedback"
    );

  function checkRespondReady() {

    if (
      state.response &&
      state.protection
    ) {

      enableSection(
        "respond",
        "Mark Section 2 Complete"
      );

    }

  }

  function resetResponse() {

    responseStep = 0;

    state.response = false;

    course
      .querySelectorAll(
        "[data-response-action]"
      )
      .forEach(function (button) {

        button.disabled = false;

      });

    course
      .querySelectorAll(
        "[data-response-slot]"
      )
      .forEach(function (slot) {

        const number =
          Number(
            slot.dataset.responseSlot
          );

        slot.classList.remove(
          "is-filled"
        );

        slot.innerHTML =
          "<span>" +
          (number + 1) +
          "</span><strong>" +
          [
            "First action",
            "Second action",
            "Third action"
          ][number] +
          "</strong>";

      });

    responseFeedback.className =
      "or-result-panel";

    responseFeedback.innerHTML = "";

  }

  course
    .querySelectorAll(
      "[data-response-action]"
    )
    .forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          const selected =
            button.dataset.responseAction;

          const expected =
            responseSequence[
              responseStep
            ];

          if (selected !== expected) {

            result(
              responseFeedback,
              false,
              "That action is not the next step.",
              "Stop the affected condition before protecting product and evidence and reporting the facts."
            );

            return;

          }

          const slot =
            course.querySelector(
              "[data-response-slot='" +
                responseStep +
                "']"
            );

          slot.classList.add(
            "is-filled"
          );

          slot.innerHTML =
            "<span>" +
            (responseStep + 1) +
            "</span><strong>" +
            responseLabels[selected] +
            "</strong>";

          button.disabled = true;

          responseStep += 1;

          if (responseStep === 3) {

            state.response = true;

            activityComplete(
              responseFeedback,
              "STOP → PROTECT → REPORT is the correct CIVC response."
            );

            checkRespondReady();

          } else {

            result(
              responseFeedback,
              true,
              responseLabels[selected] +
                " is correct.",
              "Continue to the next required action."
            );

          }

        }
      );

    });

  document
    .getElementById(
      "resetResponseBuilder"
    )
    .addEventListener(
      "click",
      resetResponse
    );

  resetResponse();

  /* =========================================================
     PROTECTION PLAN
     ========================================================= */

  const protectSelected =
    new Set();

  const protectCorrect = [
    "product",
    "label",
    "record",
    "nearby",
    "area",
    "evidence"
  ];

  const protectButtons =
    Array.from(
      course.querySelectorAll(
        "[data-protect-item]"
      )
    );

  protectButtons.forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.protectItem;

          button.classList.remove(
            "or-is-correct",
            "or-is-incorrect",
            "or-is-missed"
          );

          if (
            protectSelected.has(key)
          ) {

            protectSelected.delete(
              key
            );

            button.classList.remove(
              "is-selected"
            );

          } else {

            protectSelected.add(key);

            button.classList.add(
              "is-selected"
            );

          }

        }
      );

    }
  );

  document
    .getElementById(
      "checkProtectedItems"
    )
    .addEventListener(
      "click",
      function () {

        clearGradeClasses(
          protectButtons
        );

        const selected =
          Array.from(
            protectSelected
          );

        const correct =
          sameMembers(
            selected,
            protectCorrect
          );

        if (correct) {

          protectButtons.forEach(
            function (button) {

              button.classList.remove(
                "is-selected"
              );

              button.classList.add(
                "or-is-correct"
              );

            }
          );

          state.protection = true;

          activityComplete(
            document.getElementById(
              "protectFeedback"
            ),
            "All six items may be affected or needed for evaluation."
          );

          checkRespondReady();

          return;

        }

        protectButtons.forEach(
          function (button) {

            const key =
              button.dataset.protectItem;

            if (
              protectSelected.has(key) &&
              protectCorrect.includes(key)
            ) {

              button.classList.add(
                "or-is-correct"
              );

            } else if (
              protectSelected.has(key)
            ) {

              button.classList.add(
                "or-is-incorrect"
              );

            } else if (
              protectCorrect.includes(key)
            ) {

              button.classList.add(
                "or-is-missed"
              );

            }

          }
        );

        result(
          document.getElementById(
            "protectFeedback"
          ),
          false,
          "The protection plan is incomplete.",
          "Review the situation and try again. Consider the product, identification, records, nearby material, affected area and evidence."
        );

      }
    );

  /* =========================================================
     IDENTITY INSPECTION
     ========================================================= */

  const identitySelected =
    new Set();

  const identityCorrect = [
    "lot",
    "status",
    "record"
  ];

  const identityButtons =
    Array.from(
      course.querySelectorAll(
        "[data-inspection-field]"
      )
    );

  identityButtons.forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.inspectionField;

          button.classList.remove(
            "or-is-correct",
            "or-is-incorrect",
            "or-is-missed"
          );

          if (
            identitySelected.has(key)
          ) {

            identitySelected.delete(
              key
            );

            button.classList.remove(
              "is-selected"
            );

          } else {

            identitySelected.add(key);

            button.classList.add(
              "is-selected"
            );

          }

        }
      );

    }
  );

  document
    .getElementById(
      "checkIdentityInspection"
    )
    .addEventListener(
      "click",
      function () {

        clearGradeClasses(
          identityButtons
        );

        const selected =
          Array.from(
            identitySelected
          );

        const correct =
          sameMembers(
            selected,
            identityCorrect
          );

        identityButtons.forEach(
          function (button) {

            const key =
              button.dataset.inspectionField;

            if (
              identitySelected.has(key) &&
              identityCorrect.includes(key)
            ) {

              button.classList.add(
                "or-is-correct"
              );

            } else if (
              identitySelected.has(key)
            ) {

              button.classList.add(
                "or-is-incorrect"
              );

            }

          }
        );

        if (correct) {

          state.identity = true;

          activityComplete(
            document.getElementById(
              "identityFeedback"
            ),
            "You found the missing lot identity, HOLD status, and unsupported production-record information. “Organic” on the description does not override those controls."
          );

          enableSection(
            "identity",
            "Mark Section 3 Complete"
          );

        } else {

          result(
            document.getElementById(
              "identityFeedback"
            ),
            false,
            "Not all required issues were identified.",
            "The word Organic does not make a missing lot, HOLD status, or unsupported record acceptable."
          );

        }

      }
    );

  /* =========================================================
     ORGANIC CONTROL EXPLORER
     ========================================================= */

  const organicControlText = {

    identify:
      "<strong>IDENTIFY</strong><br>Keep product identity, lot identity, and organic status connected to the actual material. This applies to incoming material, storage, partial containers, WIP, HOLD, rework, finished product, and shipment.",

    segregate:
      "<strong>SEGREGATE</strong><br>Prevent organic material from commingling with conventional, non-organic, unidentified, questionable, or unapproved material. Protect material during storage, movement, transfer, and processing.",

    clean:
      "<strong>CLEAN / CHANGEOVER</strong><br>Do not begin organic work when required cleaning or changeover status cannot be verified. Use the current CIVC cleaning process and truthful cleaning records. Never start production and complete the evidence later.",

    inputs:
      "<strong>CONTROL INPUTS</strong><br>Cleaning chemicals, sanitizers, processing aids, pest-control materials, and other inputs must follow current approved instructions. Food safe does not automatically mean approved for every organic use.",

    records:
      "<strong>PRESERVE RECORDS</strong><br>Organic integrity depends on truthful receiving, lot, cleaning, production, inventory, packaging, and shipment evidence. Never backfill or change a record merely to make a questionable condition look acceptable.",

    escalate:
      "<strong>ESCALATE</strong><br>If organic identity, lot identity, cleaning status, segregation, input approval, or supporting evidence cannot be verified, stop affected work, protect the material and evidence, and notify the supervisor or Quality.",

    containers:
      "<strong>CONTAINERS</strong><br>Opened bags, partial totes, WIP containers, HOLD material, rework, and reusable containers must remain identified and protected. Prior contact or unknown container history may require evaluation before organic use.",

    transport:
      "<strong>TRANSPORT</strong><br>Organic identity must remain protected during receiving, internal movement, loading, and shipping. Do not substitute memory, a supplier name, or a product description for missing identifying evidence.",

    waste:
      "<strong>REWORK / PURGE / WASTE</strong><br>Do not automatically carry organic status onto rework, purge, sweepings, damaged product, or waste. Keep material identified and follow authorized disposition.",

    construction:
      "<strong>MAINTENANCE / CONSTRUCTION</strong><br>Dust, debris, tools, chemicals, contractors, and temporary product routes can affect organic integrity. Protect product and food-contact equipment and wait for authorized return to service."

  };

  const organicControlsSeen =
    new Set();

  const organicControlButtons =
    Array.from(
      course.querySelectorAll(
        "[data-organic-control]"
      )
    );

  function checkOrganicReady() {

    if (
      state.organicControls &&
      state.organicScenario &&
      state.organicDecisions
    ) {

      enableSection(
        "organic",
        "Mark Section 4 Complete"
      );

    }

  }

  organicControlButtons.forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.organicControl;

          organicControlsSeen.add(
            key
          );

          button.classList.add(
            "is-explored"
          );

          document.getElementById(
            "organicControlDetail"
          ).innerHTML =
            organicControlText[key];

          document.getElementById(
            "organicControlCount"
          ).textContent =
            organicControlsSeen.size +
            " of 10 controls explored";

          if (
            organicControlsSeen.size === 10
          ) {

            state.organicControls =
              true;

            activityComplete(
              document.getElementById(
                "organicControlResult"
              ),
              "You explored all ten employee-level OSP organic-integrity controls."
            );

            checkOrganicReady();

          }

        }
      );

    }
  );

  /* =========================================================
     ORGANIC SCENARIO
     ========================================================= */

  const organicScenarioSelected =
    new Set();

  const organicScenarioCorrect = [
    "stop",
    "segregate",
    "evidence",
    "report"
  ];

  const organicScenarioButtons =
    Array.from(
      course.querySelectorAll(
        "[data-organic-scenario]"
      )
    );

  organicScenarioButtons.forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.organicScenario;

          button.classList.remove(
            "or-is-correct",
            "or-is-incorrect",
            "or-is-missed"
          );

          if (
            organicScenarioSelected.has(
              key
            )
          ) {

            organicScenarioSelected.delete(
              key
            );

            button.classList.remove(
              "is-selected"
            );

          } else {

            organicScenarioSelected.add(
              key
            );

            button.classList.add(
              "is-selected"
            );

          }

        }
      );

    }
  );

  document
    .getElementById(
      "checkOrganicScenario"
    )
    .addEventListener(
      "click",
      function () {

        clearGradeClasses(
          organicScenarioButtons
        );

        const selected =
          Array.from(
            organicScenarioSelected
          );

        const correct =
          sameMembers(
            selected,
            organicScenarioCorrect
          );

        organicScenarioButtons.forEach(
          function (button) {

            const key =
              button.dataset.organicScenario;

            if (
              organicScenarioSelected.has(
                key
              ) &&
              organicScenarioCorrect.includes(
                key
              )
            ) {

              button.classList.add(
                "or-is-correct"
              );

            } else if (
              organicScenarioSelected.has(
                key
              )
            ) {

              button.classList.add(
                "or-is-incorrect"
              );

            }

          }
        );

        if (correct) {

          state.organicScenario =
            true;

          activityComplete(
            document.getElementById(
              "organicScenarioFeedback"
            ),
            "Correct. Stop use, segregate and protect the material, preserve the available evidence, and report the missing lot identity. Do not guess or create the missing lot."
          );

          checkOrganicReady();

        } else {

          result(
            document.getElementById(
              "organicScenarioFeedback"
            ),
            false,
            "The organic-integrity response is incomplete.",
            "The word Organic and a coworker's memory do not repair missing lot identity. Never guess the lot, blend questionable material, or move the problem elsewhere."
          );

        }

      }
    );

  /* =========================================================
     ORGANIC AUTHORITY REVIEW
     ========================================================= */

  const organicDecisionsSeen =
    new Set();

  const organicDecisionButtons =
    Array.from(
      course.querySelectorAll(
        "[data-organic-decision]"
      )
    );

  organicDecisionButtons.forEach(
    function (button, index) {

      button.addEventListener(
        "click",
        function () {

          const type =
            button.dataset.organicDecision;

          const text =
            button.dataset.organicDecisionText;

          organicDecisionsSeen.add(
            String(index)
          );

          button.classList.remove(
            "is-employee",
            "is-authorized"
          );

          if (
            type === "employee"
          ) {

            button.classList.add(
              "is-employee"
            );

            result(
              document.getElementById(
                "organicDecisionFeedback"
              ),
              true,
              "Employee protective action",
              text +
                " is an appropriate protective action."
            );

          } else {

            button.classList.add(
              "is-authorized"
            );

            result(
              document.getElementById(
                "organicDecisionFeedback"
              ),
              true,
              "Authorized decision",
              text +
                " requires the applicable CIVC authority or qualification."
            );

          }

          document.getElementById(
            "organicDecisionCount"
          ).textContent =
            organicDecisionsSeen.size +
            " of 8 decisions reviewed";

          if (
            organicDecisionsSeen.size === 8
          ) {

            state.organicDecisions =
              true;

            activityComplete(
              document.getElementById(
                "organicDecisionFeedback"
              ),
              "All eight organic authority boundaries were reviewed. TRN-001 provides awareness, not independent organic decision authority."
            );

            checkOrganicReady();

          }

        }
      );

    }
  );

  /* =========================================================
     RECORD DETECTIVE
     ========================================================= */

  const recordSelected =
    new Set();

  const recordCorrect = [
    "time",
    "result"
  ];

  const recordButtons =
    Array.from(
      course.querySelectorAll(
        "[data-record-discrepancy]"
      )
    );

  function checkRecordsReady() {

    if (
      state.record &&
      state.instruction
    ) {

      enableSection(
        "records",
        "Mark Section 5 Complete"
      );

    }

  }

  recordButtons.forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.recordDiscrepancy;

          if (
            recordSelected.has(key)
          ) {

            recordSelected.delete(
              key
            );

            button.classList.remove(
              "is-selected"
            );

          } else {

            recordSelected.add(key);

            button.classList.add(
              "is-selected"
            );

          }

        }
      );

    }
  );

  document
    .getElementById(
      "checkRecordDiscrepancies"
    )
    .addEventListener(
      "click",
      function () {

        clearGradeClasses(
          recordButtons
        );

        const selected =
          Array.from(
            recordSelected
          );

        const correct =
          sameMembers(
            selected,
            recordCorrect
          );

        recordButtons.forEach(
          function (button) {

            const key =
              button.dataset.recordDiscrepancy;

            if (
              recordSelected.has(key) &&
              recordCorrect.includes(key)
            ) {

              button.classList.add(
                "or-is-correct"
              );

            } else if (
              recordSelected.has(key)
            ) {

              button.classList.add(
                "or-is-incorrect"
              );

            }

          }
        );

        if (correct) {

          state.record = true;

          activityComplete(
            document.getElementById(
              "recordFeedback"
            ),
            "The 10:00 AM time and acceptable result are unsupported because the check was not performed."
          );

          checkRecordsReady();

        } else {

          result(
            document.getElementById(
              "recordFeedback"
            ),
            false,
            "The record review is not complete.",
            "Use the actual evidence. Do not invent information that was never observed."
          );

        }

      }
    );

  /* =========================================================
     INSTRUCTION CONFLICT
     ========================================================= */

  const conflictSelected =
    new Set();

  const conflictCorrect = [
    "stop",
    "verify",
    "report"
  ];

  const conflictButtons =
    Array.from(
      course.querySelectorAll(
        "[data-conflict-action]"
      )
    );

  conflictButtons.forEach(
    function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.conflictAction;

          if (
            conflictSelected.has(key)
          ) {

            conflictSelected.delete(
              key
            );

            button.classList.remove(
              "is-selected"
            );

          } else {

            conflictSelected.add(key);

            button.classList.add(
              "is-selected"
            );

          }

        }
      );

    }
  );

  document
    .getElementById(
      "checkInstructionConflict"
    )
    .addEventListener(
      "click",
      function () {

        clearGradeClasses(
          conflictButtons
        );

        const selected =
          Array.from(
            conflictSelected
          );

        const correct =
          sameMembers(
            selected,
            conflictCorrect
          );

        conflictButtons.forEach(
          function (button) {

            const key =
              button.dataset.conflictAction;

            if (
              conflictSelected.has(key) &&
              conflictCorrect.includes(key)
            ) {

              button.classList.add(
                "or-is-correct"
              );

            } else if (
              conflictSelected.has(key)
            ) {

              button.classList.add(
                "or-is-incorrect"
              );

            }

          }
        );

        if (correct) {

          state.instruction = true;

          activityComplete(
            document.getElementById(
              "instructionFeedback"
            ),
            "Stop affected work, verify the current controlled copy, and report the conflict."
          );

          checkRecordsReady();

        } else {

          result(
            document.getElementById(
              "instructionFeedback"
            ),
            false,
            "The document-conflict response is incomplete.",
            "Do not combine instructions or choose whichever version is easier."
          );

        }

      }
    );

  /* =========================================================
     TRAINING BRIDGES
     ========================================================= */

  const bridgeText = {

    gmp:
      "<strong>TRN-002 | GMP & Personal Practices</strong><br>Detailed training covers hygiene, handwashing, restraints, clothing, illness, wounds, personal items, and contamination response.",

    defense:
      "<strong>TRN-003 | Food Defense & Site Security</strong><br>Detailed training covers access, visitors, suspicious conditions, tampering, evidence protection, and reporting.",

    gluten:
      "<strong>TRN-006 | Gluten-Free Control</strong><br>Gluten-free is a separate controlled claim. Employees assigned gluten-control duties receive the applicable training and qualification.",

    organic:
      "<strong>Organic Integrity</strong><br>TRN-001 provides all-employee OSP awareness. Detailed organic production, cleaning, traceability, sampling, COA, investigation, and program duties are trained through the applicable assigned TRNs and role qualification.",

    role:
      "<strong>Job-Specific Qualification</strong><br>Equipment operation, sanitation, sampling, testing, traceability, Quality decisions, and specialized organic work require applicable qualification."

  };

  const bridgesSeen =
    new Set();

  const bridgeDetail =
    document.getElementById(
      "bridgeDetail"
    );

  const bridgeCount =
    document.getElementById(
      "bridgeCount"
    );

  course
    .querySelectorAll(
      "[data-bridge]"
    )
    .forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          const key =
            button.dataset.bridge;

          bridgesSeen.add(key);

          button.classList.add(
            "is-selected"
          );

          bridgeDetail.innerHTML =
            bridgeText[key];

          bridgeCount.textContent =
            bridgesSeen.size +
            " of 5 control areas explored";

          if (
            bridgesSeen.size === 5
          ) {

            state.bridges = true;

            activityComplete(
              document.getElementById(
                "bridgeResult"
              ),
              "You explored all five training pathways introduced in TRN-001."
            );

            enableSection(
              "bridges",
              "Mark Section 6 Complete"
            );

          }

        }
      );

    });

  /* =========================================================
     EVACUATION
     ========================================================= */

  const evacuationSequence = [
    "alert",
    "stop",
    "exit",
    "assemble",
    "account",
    "wait"
  ];

  const evacuationLabels = {

    alert:
      "Recognize the alert",

    stop:
      "Stop affected work",

    exit:
      "Use the nearest safe exit",

    assemble:
      "Reach the assembly area",

    account:
      "Remain for accountability",

    wait:
      "Wait for authorized reentry"

  };

  let evacuationStep = 0;

  const evacuationFeedback =
    document.getElementById(
      "evacuationFeedback"
    );

  function resetEvacuation() {

    evacuationStep = 0;

    state.evacuation = false;

    course
      .querySelectorAll(
        "[data-evacuation-action]"
      )
      .forEach(function (button) {

        button.disabled = false;

      });

    document
      .querySelectorAll(
        "#evacuationSlots > div"
      )
      .forEach(
        function (
          slot,
          index
        ) {

          slot.classList.remove(
            "is-filled"
          );

          slot.innerHTML =
            "<span>" +
            (index + 1) +
            "</span><strong>" +
            [
              "First",
              "Next",
              "Next",
              "Next",
              "Next",
              "Last"
            ][index] +
            "</strong>";

        }
      );

    evacuationFeedback.className =
      "or-result-panel";

    evacuationFeedback.innerHTML =
      "";

  }

  course
    .querySelectorAll(
      "[data-evacuation-action]"
    )
    .forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          const selected =
            button.dataset.evacuationAction;

          const expected =
            evacuationSequence[
              evacuationStep
            ];

          if (selected !== expected) {

            result(
              evacuationFeedback,
              false,
              "That is not the next action.",
              "Begin by recognizing the alert and follow the employee-response sequence."
            );

            return;

          }

          const slot =
            document.querySelectorAll(
              "#evacuationSlots > div"
            )[evacuationStep];

          slot.classList.add(
            "is-filled"
          );

          slot.innerHTML =
            "<span>" +
            (evacuationStep + 1) +
            "</span><strong>" +
            evacuationLabels[selected] +
            "</strong>";

          button.disabled = true;

          evacuationStep += 1;

          if (
            evacuationStep ===
            evacuationSequence.length
          ) {

            state.evacuation = true;

            activityComplete(
              evacuationFeedback,
              "The evacuation-response sequence is complete. Wait for authorized reentry."
            );

            enableSection(
              "emergency",
              "Mark Section 7 Complete"
            );

          } else {

            result(
              evacuationFeedback,
              true,
              evacuationLabels[selected] +
                " is correct.",
              "Continue to the next required emergency action."
            );

          }

        }
      );

    });

  document
    .getElementById(
      "resetEvacuation"
    )
    .addEventListener(
      "click",
      resetEvacuation
    );

  resetEvacuation();

  /* =========================================================
     AUTHORIZATION SORTER
     ========================================================= */

  let currentSortItem = null;

  let sortedCount = 0;

  const sorterFeedback =
    document.getElementById(
      "authorizationFeedback"
    );

  const authorizationTotal =
    course.querySelectorAll(
      "[data-sort-item]"
    ).length;

  function resetSorter() {

    currentSortItem = null;

    sortedCount = 0;

    state.authorization = false;

    course
      .querySelectorAll(
        "[data-sort-item]"
      )
      .forEach(function (button) {

        button.disabled = false;

        button.classList.remove(
          "is-selected"
        );

      });

    course
      .querySelectorAll(
        "[data-sort-list]"
      )
      .forEach(function (list) {

        list.innerHTML = "";

      });

    sorterFeedback.className =
      "or-result-panel";

    sorterFeedback.innerHTML =
      "";

  }

  course
    .querySelectorAll(
      "[data-sort-item]"
    )
    .forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          course
            .querySelectorAll(
              "[data-sort-item]"
            )
            .forEach(
              function (item) {

                item.classList.remove(
                  "is-selected"
                );

              }
            );

          currentSortItem =
            button;

          button.classList.add(
            "is-selected"
          );

        }
      );

    });

  course
    .querySelectorAll(
      "[data-sort-destination]"
    )
    .forEach(
      function (destination) {

        destination.addEventListener(
          "click",
          function () {

            if (!currentSortItem) {

              result(
                sorterFeedback,
                false,
                "No action is selected.",
                "Select an action before selecting a destination."
              );

              return;

            }

            const expected =
              currentSortItem.dataset
                .sortTarget;

            const selected =
              destination.dataset
                .sortDestination;

            if (
              expected !== selected
            ) {

              result(
                sorterFeedback,
                false,
                "Try the other category.",
                "This action requires a different level of authority."
              );

              return;

            }

            const list =
              course.querySelector(
                "[data-sort-list='" +
                  selected +
                  "']"
              );

            const item =
              document.createElement(
                "li"
              );

            item.textContent =
              currentSortItem
                .textContent
                .trim();

            list.appendChild(item);

            currentSortItem.disabled =
              true;

            currentSortItem.classList.remove(
              "is-selected"
            );

            currentSortItem = null;

            sortedCount += 1;

            if (
              sortedCount ===
              authorizationTotal
            ) {

              state.authorization =
                true;

              activityComplete(
                sorterFeedback,
                "All actions were correctly sorted by employee authority."
              );

              enableSection(
                "authorization",
                "Mark Section 8 Complete"
              );

            } else {

              result(
                sorterFeedback,
                true,
                "Correct placement.",
                "Continue sorting the remaining actions."
              );

            }

          }
        );

      }
    );

  document
    .getElementById(
      "resetAuthorizationSorter"
    )
    .addEventListener(
      "click",
      resetSorter
    );

  resetSorter();

  /* =========================================================
     QUIZ CONFIRMATION
     ========================================================= */

  const quizConfirmation =
    document.getElementById(
      "orQuizConfirmation"
    );

  const quizButton =
    course.querySelector(
      "[data-complete-section='quiz']"
    );

  quizConfirmation.addEventListener(
    "change",
    function () {

      quizButton.disabled =
        !quizConfirmation.checked;

      quizButton.classList.toggle(
        "is-ready",
        quizConfirmation.checked
      );

      quizButton.textContent =
        quizConfirmation.checked
          ? "✓ Confirmed — Mark Section 9 Complete"
          : "Confirm Quiz Completion Above";

    }
  );

  /* =========================================================
     WALKTHROUGH PREPARATION
     ========================================================= */

  const preparationFeedback =
    document.getElementById(
      "preparationFeedback"
    );

  course
    .querySelectorAll(
      "[data-preparation]"
    )
    .forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          const correct =
            button.dataset.preparation ===
            "demonstrate";

          if (correct) {

            state.preparation =
              true;

            activityComplete(
              preparationFeedback,
              "Correct. Prepare online, then identify and explain actual CIVC controls, including organic identification, segregation, cleaning status, and escalation, during the trainer-led walkthrough."
            );

            enableSection(
              "walkthrough",
              "Mark Online Preparation Complete"
            );

          } else {

            result(
              preparationFeedback,
              false,
              "The physical walkthrough cannot be completed online.",
              "An authorized trainer or evaluator must perform and document site verification separately."
            );

          }

        }
      );

    });

  /* =========================================================
     SECTION COMPLETION
     ========================================================= */

  course
    .querySelectorAll(
      "[data-complete-section]"
    )
    .forEach(function (button) {

      button.addEventListener(
        "click",
        function () {

          const sectionId =
            button.dataset.completeSection;

          const requirements = {

            why:
              state.evidence,

            respond:
              state.response &&
              state.protection,

            identity:
              state.identity,

            organic:
              state.organicControls &&
              state.organicScenario &&
              state.organicDecisions,

            records:
              state.record &&
              state.instruction,

            bridges:
              state.bridges,

            emergency:
              state.evacuation,

            authorization:
              state.authorization,

            quiz:
              quizConfirmation.checked,

            walkthrough:
              state.preparation

          };

          if (
            requirements[
              sectionId
            ]
          ) {

            completeSection(
              sectionId,
              button
            );

          }

        }
      );

    });

  /* =========================================================
     ACTIVE NAVIGATION
     ========================================================= */

  if (
    "IntersectionObserver"
    in window
  ) {

    const observer =
      new IntersectionObserver(

        function (entries) {

          entries.forEach(
            function (entry) {

              if (
                !entry.isIntersecting
              ) {
                return;
              }

              course
                .querySelectorAll(
                  "[data-menu-section]"
                )
                .forEach(
                  function (link) {

                    link.classList.toggle(
                      "is-active",
                      link.dataset
                        .menuSection ===
                        entry.target.id
                    );

                  }
                );

            }
          );

        },

        {
          rootMargin:
            "-25% 0px -60% 0px",

          threshold: 0
        }

      );

    course
      .querySelectorAll(
        ".or-course-section"
      )
      .forEach(function (section) {

        observer.observe(section);

      });

  }

  updateProgress();

})();
/* Reading checkoffs and learner feedback, separate from official competency evidence. */
(function(){"use strict";
const root=document.getElementById('trn001Course');if(!root)return;
const boxes=Array.from(root.querySelectorAll('[data-or-read]'));
function update(){const terms=boxes.filter(b=>b.dataset.orRead.startsWith('term-'));const done=terms.filter(b=>b.checked).length;const status=document.getElementById('orReadingStatus');const bar=document.getElementById('orReadingProgress');if(status)status.textContent=done+' of '+terms.length+' terms reviewed; '+boxes.filter(b=>b.checked).length+' of '+boxes.length+' total reading checkoffs';if(bar){bar.max=terms.length;bar.value=done}}
boxes.forEach(box=>{const key='civc-trn001-read-v1-'+box.dataset.orRead;try{box.checked=localStorage.getItem(key)==='yes'}catch(e){}box.addEventListener('change',()=>{try{localStorage.setItem(key,box.checked?'yes':'no')}catch(e){}update()})});update();
const form=document.getElementById('orQuestionForm');if(form)form.addEventListener('submit',function(e){e.preventDefault();const question=document.getElementById('orQuestionText').value.trim();const status=document.getElementById('orQuestionStatus');if(!question){status.textContent='Enter your question first.';return}const name=document.getElementById('orQuestionName').value.trim();const section=document.getElementById('orQuestionSection').value;const subject='CIVC TRN-001 Training Question: '+section;const body='Name: '+(name||'Not provided')+'\nSection: '+section+'\n\n'+question;status.textContent='Your email app should open. Add the appropriate training contact and press Send. Your question has not been submitted yet.';window.location.href='mailto:?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body)});
})();
