(function () {
  "use strict";

  var root = document.getElementById("trn006Course");

  if (!root || root.getAttribute("data-initialized") === "true") {
    return;
  }

  root.setAttribute("data-initialized", "true");

  var completedActivities = new Set();

  var activityNames = [
    "lot-decision",
    "path-sequence",
    "spot-problems",
    "startup-decision",
    "sample-decision",
    "invalid-control",
    "result-simulator",
    "genealogy-decision",
    "final-practice"
  ];

  var pathData = {
    supplier: {
      number: "Stage 1",
      title: "Supplier and Material",
      text:
        "Confirm that the supplier, site, material, and supporting evidence apply to the ingredient being received and used.",
      risk:
        "Evidence belonging to a different supplier, material, site, or lot."
    },
    receiving: {
      number: "Stage 2",
      title: "Receiving",
      text:
        "Verify material identity, lot information, condition, and required evidence before the material is accepted for use.",
      risk:
        "Wrong material, questionable identity, damaged packaging, or missing evidence."
    },
    storage: {
      number: "Stage 3",
      title: "Storage and Handling",
      text:
        "Keep materials identified, closed, protected, and separated from uncontrolled tools, dust, traffic, and other materials.",
      risk:
        "Open containers, unknown dust, damaged labels, or uncontrolled tool contact."
    },
    cleaning: {
      number: "Stage 4",
      title: "Cleaning and Changeover",
      text:
        "Follow the current equipment-specific SSOP. Complete cleaning, inspection, verification, and the required record before startup.",
      risk:
        "Remaining material, the wrong instruction, incomplete verification, or backfilled records."
    },
    testing: {
      number: "Stage 5",
      title: "Sampling and Testing",
      text:
        "Confirm sample identity, representativeness, work-area condition, the current method, kit information, timing, controls, and records.",
      risk:
        "Wrong sample, expired kit, dirty grinder, incorrect extraction, missed timing, or an invalid control."
    },
    finished: {
      number: "Stage 6",
      title: "Finished Lot",
      text:
        "Use production records to connect the tested source material and related evidence to the exact finished lot.",
      risk:
        "Applying a valid source-lot result to an unsupported finished lot."
    },
    review: {
      number: "Stage 7",
      title: "Authorized Review",
      text:
        "An authorized reviewer evaluates the required evidence, active requirement, HOLD status, and lot records before the decision is made.",
      risk:
        "Treating a passing result as automatic release or automatic COA approval."
    }
  };

  var correctSequence = [
    "Supplier",
    "Receiving",
    "Storage",
    "Cleaning",
    "Sampling and Testing",
    "Finished Lot",
    "Review"
  ];

  var resultCases = {
    below: {
      label: "Scenario A",
      title: "Valid result below the applicable requirement",
      description:
        "The method was followed, the test is valid, and the result is below the active requirement.",
      correct:
        "Record the result and continue with the required lot review.",
      explanation:
        "The result supports the review, but it does not automatically release the lot.",
      options: [
        "Release the lot immediately.",
        "Record the result and continue with the required lot review.",
        "Issue the COA without further review.",
        "Remove any HOLD automatically."
      ]
    },
    above: {
      label: "Scenario B",
      title: "Result at or above the applicable requirement",
      description:
        "A valid test result does not meet the active requirement for the product.",
      correct:
        "Stop, protect the lot and evidence, and notify Quality.",
      explanation:
        "Preserve the result and use the approved HOLD and investigation process. Do not test until a favorable result appears.",
      options: [
        "Retest until a passing result appears.",
        "Ship the lot based on historical results.",
        "Stop, protect the lot and evidence, and notify Quality.",
        "Change the result after reviewing previous lots."
      ]
    },
    invalid: {
      label: "Scenario C",
      title: "Invalid test",
      description:
        "The test does not meet the method's validity requirements.",
      correct:
        "Preserve the record and follow the current approved method.",
      explanation:
        "An invalid test is not positive or negative. The original record remains part of the evidence.",
      options: [
        "Call the sample negative.",
        "Preserve the record and follow the current approved method.",
        "Discard the record and start over.",
        "Choose the result that matches earlier lots."
      ]
    },
    repeat: {
      label: "Scenario D",
      title: "First result concerning, repeat result passes",
      description:
        "The original result raised concern. A later repeat result is below the applicable requirement.",
      correct:
        "Keep both results and follow the approved investigation and retest process.",
      explanation:
        "The passing repeat does not erase the first result or automatically resolve the conflict.",
      options: [
        "Delete the first result.",
        "Use only the most recent result.",
        "Average the two results.",
        "Keep both results and follow the approved investigation and retest process."
      ]
    },
    customer: {
      label: "Scenario E",
      title: "Customer requirement differs",
      description:
        "The customer and product have a current approved gluten requirement that differs from the normal requirement.",
      correct:
        "Use the current approved requirement for that customer and product.",
      explanation:
        "Use the active approved requirement applying to the actual customer and product.",
      options: [
        "Always use 20 ppm for every decision.",
        "Use whichever requirement is easier to meet.",
        "Use the requirement from the previous production run.",
        "Use the current approved requirement for that customer and product."
      ]
    }
  };

  var finalCases = [
    {
      type: "Cross-contact",
      title: "The scoop was cleaned, but the storage hook is dusty.",
      description:
        "The scoop is intended for gluten-free material. The dust on the storage hook has not been identified.",
      correct:
        "Stop use, protect affected product, and resolve the scoop's contact and cleaning status.",
      explanation:
        "A cleaned tool can be contaminated again by an uncontrolled storage surface.",
      choices: [
        "Use the scoop because it was cleaned earlier.",
        "Wipe the scoop with a dry towel and continue.",
        "Stop use, protect affected product, and resolve the scoop's contact and cleaning status.",
        "Use it only for the first batch."
      ]
    },
    {
      type: "Cleaning evidence",
      title: "Production is ready, but verification is incomplete.",
      description:
        "The equipment looks clean. One required verification entry has not been completed.",
      correct:
        "Do not start until verification and the required record are complete.",
      explanation:
        "Visual appearance does not replace the required verification or record.",
      choices: [
        "Start because the equipment looks clean.",
        "Start and complete the record later.",
        "Run one batch and inspect the product.",
        "Do not start until verification and the required record are complete."
      ]
    },
    {
      type: "Test validity",
      title: "The required test control does not appear.",
      description:
        "The employee cannot confirm that the lateral-flow test operated correctly.",
      correct:
        "Record the test as invalid and follow the current approved method.",
      explanation:
        "The test cannot be called positive or negative when a required validity condition is absent.",
      choices: [
        "Record the test as negative.",
        "Record the test as invalid and follow the current approved method.",
        "Read the strip again the next day.",
        "Release the lot if the sample line is faint."
      ]
    },
    {
      type: "Sample identity",
      title: "The Sample ID does not match the physical label.",
      description:
        "The test record points to one ID. The sample container shows another.",
      correct:
        "Stop, preserve the information and evidence, and resolve the mismatch.",
      explanation:
        "Do not choose the most likely lot or correct the record from memory.",
      choices: [
        "Choose whichever lot number looks correct.",
        "Correct the record from memory.",
        "Run another test using the expected lot number.",
        "Stop, preserve the information and evidence, and resolve the mismatch."
      ]
    },
    {
      type: "Conflicting results",
      title: "The first result is concerning. The repeat passes.",
      description:
        "The employee wants to keep only the passing repeat result.",
      correct:
        "Keep both results and use the approved investigation and retest process.",
      explanation:
        "The original result remains part of the evidence and must not be hidden or overwritten.",
      choices: [
        "Delete the original result.",
        "Use the average of both results.",
        "Keep both results and use the approved investigation and retest process.",
        "Release the lot because the newest result passed."
      ]
    },
    {
      type: "Genealogy",
      title: "The source result cannot be connected to the finished lot.",
      description:
        "A source-lot result is valid, but the required production record cannot be found.",
      correct:
        "Do not extend the result until the finished-lot genealogy is established.",
      explanation:
        "A valid result cannot support an unlinked finished lot.",
      choices: [
        "Apply the result because the dates are close.",
        "Apply the result because Production remembers the material.",
        "Do not extend the result until the finished-lot genealogy is established.",
        "Copy the result because the product name is the same."
      ]
    },
    {
      type: "Customer requirement",
      title: "The customer has a different approved requirement.",
      description:
        "The normal requirement used for another product does not match the active customer requirement.",
      correct:
        "Use the current approved requirement for that customer and product.",
      explanation:
        "Do not use a generic threshold when another active approved requirement applies.",
      choices: [
        "Always use 20 ppm.",
        "Use the requirement from the last run.",
        "Use whichever requirement is easiest.",
        "Use the current approved requirement for that customer and product."
      ]
    }
  ];

  var selectedFinalCases = [];
  var currentFinalCase = 0;
  var finalScore = 0;
  var finalCaseAnswered = false;

  function shuffle(items) {
    var copy = items.slice();
    var index;
    var randomIndex;
    var temporary;

    for (index = copy.length - 1; index > 0; index -= 1) {
      randomIndex = Math.floor(Math.random() * (index + 1));
      temporary = copy[index];
      copy[index] = copy[randomIndex];
      copy[randomIndex] = temporary;
    }

    return copy;
  }

  function escapeText(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function markComplete(activityName) {
    if (!activityName) {
      return;
    }

    completedActivities.add(activityName);
    updateProgress();
  }

  function updateProgress() {
    var percentage = Math.round(
      (completedActivities.size / activityNames.length) * 100
    );

    percentage = Math.max(0, Math.min(100, percentage));

    var fill = root.querySelector("#trn006ProgressFill");
    var text = root.querySelector("#trn006ProgressText");
    var message = root.querySelector("#trn006ProgressMessage");
    var track = root.querySelector("#trn006ProgressTrack");

    fill.style.width = percentage + "%";
    text.textContent = percentage + "% complete";
    track.setAttribute("aria-valuenow", String(percentage));

    if (percentage === 0) {
      message.textContent = "Complete each practice activity";
    } else if (percentage < 50) {
      message.textContent = "Keep working through the course";
    } else if (percentage < 100) {
      message.textContent = "Good progress. Continue the practice activities";
    } else {
      message.textContent =
        "Practice complete. Finish the Microsoft Forms assessment";
    }
  }

  function showFeedback(element, isCorrect, message) {
    if (!element) {
      return;
    }

    element.className =
      "trn006-feedback visible " + (isCorrect ? "correct" : "incorrect");

    element.textContent =
      (isCorrect ? "\u2713 Correct. " : "\u2715 Try Again. ") + message;
  }

  function setupStandardInteractions() {
    var interactions = root.querySelectorAll(
      ".trn006-interaction[data-activity]"
    );

    interactions.forEach(function (interaction) {
      var buttons = interaction.querySelectorAll(
        ".trn006-choice-list button[data-correct], " +
        ".trn006-scenario-grid button[data-correct]"
      );

      if (!buttons.length) {
        return;
      }

      var feedback = interaction.querySelector(".trn006-feedback");
      var correctMessage =
        interaction.getAttribute("data-correct-message") ||
        "That decision follows the required control.";

      buttons.forEach(function (button) {
        button.addEventListener("click", function () {
          var isCorrect = button.getAttribute("data-correct") === "true";

          buttons.forEach(function (otherButton) {
            otherButton.classList.remove(
              "trn006-correct",
              "trn006-incorrect"
            );
          });

          if (isCorrect) {
            button.classList.add("trn006-correct");
            showFeedback(feedback, true, correctMessage);
            markComplete(interaction.getAttribute("data-activity"));
          } else {
            button.classList.add("trn006-incorrect");

            showFeedback(
              feedback,
              false,
              "Choose the response that preserves identity, evidence, and authorized review."
            );
          }
        });
      });
    });
  }

  function setupPath() {
    var buttons = root.querySelectorAll("#trn006PathButtons button");
    var detail = root.querySelector("#trn006PathDetail");

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var stage = pathData[button.getAttribute("data-stage")];

        buttons.forEach(function (otherButton) {
          otherButton.classList.remove("active");
        });

        button.classList.add("active");

        detail.innerHTML =
          '<p class="trn006-section-label">' +
          escapeText(stage.number) +
          "</p>" +
          "<h3>" +
          escapeText(stage.title) +
          "</h3>" +
          "<p>" +
          escapeText(stage.text) +
          "</p>" +
          "<p><strong>Watch for:</strong> " +
          escapeText(stage.risk) +
          "</p>";
      });
    });
  }

  function renderSequence(sequence) {
    var list = root.querySelector("#trn006SequenceList");

    list.innerHTML = "";

    sequence.forEach(function (item, index) {
      var row = document.createElement("li");

      row.className = "trn006-sequence-item";
      row.setAttribute("data-stage-name", item);

      row.innerHTML =
        "<strong>" +
        escapeText(item) +
        "</strong>" +
        '<div class="trn006-sequence-controls">' +
        '<button type="button" class="move-up" aria-label="Move ' +
        escapeText(item) +
        ' up">&#8593;</button>' +
        '<button type="button" class="move-down" aria-label="Move ' +
        escapeText(item) +
        ' down">&#8595;</button>' +
        "</div>";

      row.querySelector(".move-up").disabled = index === 0;
      row.querySelector(".move-down").disabled =
        index === sequence.length - 1;

      list.appendChild(row);
    });
  }

  function getCurrentSequence() {
    return Array.from(
      root.querySelectorAll("#trn006SequenceList .trn006-sequence-item")
    ).map(function (item) {
      return item.getAttribute("data-stage-name");
    });
  }

  function setupSequence() {
    var list = root.querySelector("#trn006SequenceList");
    var feedback = root.querySelector("#trn006SequenceFeedback");

    renderSequence(shuffle(correctSequence));

    list.addEventListener("click", function (event) {
      var button = event.target.closest("button");

      if (!button) {
        return;
      }

      var row = button.closest(".trn006-sequence-item");
      var sequence = getCurrentSequence();
      var index = sequence.indexOf(row.getAttribute("data-stage-name"));
      var temporary;

      if (button.classList.contains("move-up") && index > 0) {
        temporary = sequence[index - 1];
        sequence[index - 1] = sequence[index];
        sequence[index] = temporary;
      }

      if (
        button.classList.contains("move-down") &&
        index < sequence.length - 1
      ) {
        temporary = sequence[index + 1];
        sequence[index + 1] = sequence[index];
        sequence[index] = temporary;
      }

      renderSequence(sequence);
    });

    root
      .querySelector("#trn006CheckSequence")
      .addEventListener("click", function () {
        var current = getCurrentSequence();

        var isCorrect = current.every(function (item, index) {
          return item === correctSequence[index];
        });

        if (isCorrect) {
          showFeedback(
            feedback,
            true,
            "The path now follows the product and its evidence from the supplier through authorized review."
          );

          markComplete("path-sequence");
        } else {
          showFeedback(
            feedback,
            false,
            "Start with the supplier and material, then follow the physical product through receiving, storage, cleaning, testing, the finished lot, and review."
          );
        }
      });

    root
      .querySelector("#trn006ShuffleSequence")
      .addEventListener("click", function () {
        renderSequence(shuffle(correctSequence));
        feedback.className = "trn006-feedback";
        feedback.textContent = "";
      });
  }

  function setupSpotProblems() {
    var buttons = root.querySelectorAll("#trn006SpotGrid button");
    var feedback = root.querySelector("#trn006SpotFeedback");
    var count = root.querySelector("#trn006SpotCount");
    var found = new Set();
    var totalProblems = 8;

    buttons.forEach(function (button) {
      button.addEventListener("click", function () {
        var isProblem = button.getAttribute("data-problem") === "true";
        var message = button.getAttribute("data-message");

        if (isProblem) {
          button.classList.add("problem-found");
          found.add(button);
          showFeedback(feedback, true, message);
        } else {
          button.classList.add("safe-found");

          showFeedback(
            feedback,
            false,
            message + " Keep looking for the uncontrolled conditions."
          );
        }

        count.textContent =
          found.size + " of " + totalProblems + " problems found";

        if (found.size === totalProblems) {
          showFeedback(
            feedback,
            true,
            "You found all eight cross-contact and control problems."
          );

          markComplete("spot-problems");
        }
      });
    });
  }

  function renderResultCase(key) {
    var caseData = resultCases[key];
    var choiceContainer = root.querySelector("#trn006ResultChoices");
    var feedback = root.querySelector("#trn006ResultFeedback");

    root.querySelector("#trn006ResultLabel").textContent = caseData.label;
    root.querySelector("#trn006ResultTitle").textContent = caseData.title;
    root.querySelector("#trn006ResultDescription").textContent =
      caseData.description;

    choiceContainer.innerHTML = "";
    feedback.className = "trn006-feedback";
    feedback.textContent = "";

    caseData.options.forEach(function (option) {
      var button = document.createElement("button");

      button.type = "button";
      button.textContent = option;

      button.addEventListener("click", function () {
        var isCorrect = option === caseData.correct;

        choiceContainer.querySelectorAll("button").forEach(function (other) {
          other.classList.remove("trn006-correct", "trn006-incorrect");
        });

        if (isCorrect) {
          button.classList.add("trn006-correct");
          showFeedback(feedback, true, caseData.explanation);
          markComplete("result-simulator");
        } else {
          button.classList.add("trn006-incorrect");

          showFeedback(
            feedback,
            false,
            "Choose the response that preserves the original evidence and applies the active approved requirement."
          );
        }
      });

      choiceContainer.appendChild(button);
    });
  }

  function setupResultSimulator() {
    var tabs = root.querySelectorAll("#trn006ResultTabs button");

    tabs.forEach(function (tab) {
      tab.addEventListener("click", function () {
        tabs.forEach(function (otherTab) {
          otherTab.classList.remove("active");
        });

        tab.classList.add("active");
        renderResultCase(tab.getAttribute("data-case"));
      });
    });

    renderResultCase("below");
  }

  function selectFinalCases() {
    selectedFinalCases = shuffle(finalCases).slice(0, 3);
    currentFinalCase = 0;
    finalScore = 0;
    finalCaseAnswered = false;
  }

  function renderFinalCase() {
    var caseData = selectedFinalCases[currentFinalCase];
    var choiceContainer = root.querySelector("#trn006CaseChoices");
    var feedback = root.querySelector("#trn006CaseFeedback");
    var nextButton = root.querySelector("#trn006NextCase");

    root.querySelector("#trn006CaseNumber").textContent =
      "Case " + (currentFinalCase + 1) + " of 3";

    root.querySelector("#trn006CaseScore").textContent =
      finalScore + " correct";

    root.querySelector("#trn006CaseType").textContent = caseData.type;
    root.querySelector("#trn006CaseTitle").textContent = caseData.title;
    root.querySelector("#trn006CaseDescription").textContent =
      caseData.description;

    choiceContainer.innerHTML = "";
    feedback.className = "trn006-feedback";
    feedback.textContent = "";
    nextButton.hidden = true;
    finalCaseAnswered = false;

    caseData.choices.forEach(function (choice) {
      var button = document.createElement("button");

      button.type = "button";
      button.textContent = choice;

      button.addEventListener("click", function () {
        if (finalCaseAnswered) {
          return;
        }

        var isCorrect = choice === caseData.correct;

        choiceContainer.querySelectorAll("button").forEach(function (other) {
          other.classList.remove("trn006-correct", "trn006-incorrect");
        });

        if (isCorrect) {
          finalCaseAnswered = true;
          finalScore += 1;
          button.classList.add("trn006-correct");

          showFeedback(feedback, true, caseData.explanation);

          root.querySelector("#trn006CaseScore").textContent =
            finalScore + " correct";

          nextButton.textContent =
            currentFinalCase === selectedFinalCases.length - 1
              ? "Finish Challenge"
              : "Next Case";

          nextButton.hidden = false;
        } else {
          button.classList.add("trn006-incorrect");

          showFeedback(
            feedback,
            false,
            "Look for the response that protects the lot, sample, area, document, or evidence."
          );
        }
      });

      choiceContainer.appendChild(button);
    });
  }

  function setupFinalChallenge() {
    var nextButton = root.querySelector("#trn006NextCase");

    selectFinalCases();
    renderFinalCase();

    nextButton.addEventListener("click", function () {
      if (currentFinalCase < selectedFinalCases.length - 1) {
        currentFinalCase += 1;
        renderFinalCase();
        return;
      }

      root.querySelector("#trn006CaseNumber").textContent =
        "Challenge complete";

      root.querySelector("#trn006CaseType").textContent = "RESULT";

      root.querySelector("#trn006CaseTitle").textContent =
        "You completed all three cases.";

      root.querySelector("#trn006CaseDescription").textContent =
        "You answered " +
        finalScore +
        " of 3 cases correctly. Continue to the knowledge assessment.";

      root.querySelector("#trn006CaseChoices").innerHTML = "";

      showFeedback(
        root.querySelector("#trn006CaseFeedback"),
        true,
        "Practice complete. Practical evaluation and employee authorization are documented separately."
      );

      nextButton.hidden = true;
      markComplete("final-practice");
    });
  }

  function setupSmoothNavigation() {
    var links = root.querySelectorAll('a[href^="#"]');

    links.forEach(function (link) {
      link.addEventListener("click", function (event) {
        var target = root.querySelector(link.getAttribute("href"));

        if (!target) {
          return;
        }

        event.preventDefault();

        target.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });
    });
  }

  function setupNavigationHighlight() {
    var sections = root.querySelectorAll("main section[id]");
    var links = root.querySelectorAll(".trn006-nav a");

    if (!("IntersectionObserver" in window)) {
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          links.forEach(function (link) {
            link.classList.toggle(
              "active",
              link.getAttribute("href") === "#" + entry.target.id
            );
          });
        });
      },
      {
        rootMargin: "-30% 0px -60% 0px",
        threshold: 0
      }
    );

    sections.forEach(function (section) {
      observer.observe(section);
    });
  }

  function setupBackToTop() {
    var button = root.querySelector("#trn006BackToTop");

    window.addEventListener(
      "scroll",
      function () {
        button.classList.toggle("visible", window.scrollY > 700);
      },
      { passive: true }
    );

    button.addEventListener("click", function () {
      root.scrollIntoView({
        behavior: "smooth",
        block: "start"
      });
    });
  }

  setupStandardInteractions();
  setupPath();
  setupSequence();
  setupSpotProblems();
  setupResultSimulator();
  setupFinalChallenge();
  setupSmoothNavigation();
  setupNavigationHighlight();
  setupBackToTop();
  updateProgress();
})();
(function(){"use strict";const root=document.getElementById('trn006Course');if(!root)return;const boxes=[...root.querySelectorAll('[data-trn006-reading]')];function update(){const terms=boxes.filter(b=>b.dataset.trn006Reading.startsWith('term-'));const count=terms.filter(b=>b.checked).length;document.getElementById('trn006ReadingStatus').textContent=count+' of '+terms.length+' terms reviewed; '+boxes.filter(b=>b.checked).length+' of '+boxes.length+' total reading checks';const bar=document.getElementById('trn006ReadingProgress');bar.max=terms.length;bar.value=count}boxes.forEach(b=>{const key='civc-trn006-read-v1-'+b.dataset.trn006Reading;try{b.checked=localStorage.getItem(key)==='yes'}catch(e){}b.addEventListener('change',()=>{try{localStorage.setItem(key,b.checked?'yes':'no')}catch(e){}update()})});update();const form=document.getElementById('trn006QuestionForm');form.addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('trn006LearnerQuestion').value.trim(),status=document.getElementById('trn006QuestionStatus');if(!q){status.textContent='Enter a question or comment.';return}const name=document.getElementById('trn006LearnerName').value.trim(),section=document.getElementById('trn006LearnerSection').value;status.textContent='Your email app should open. Add the training contact and press Send. Nothing has been submitted yet.';location.href='mailto:?subject='+encodeURIComponent('CIVC TRN-006 Training Question: '+section)+'&body='+encodeURIComponent('Name: '+(name||'Not provided')+'\nSection: '+section+'\n\n'+q)})})();
