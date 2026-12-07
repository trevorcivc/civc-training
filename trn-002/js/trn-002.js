(function () {
  "use strict";

  const course = document.getElementById("trn002Course");

  if (!course) {
    return;
  }

  const sectionIds = [
    "why",
    "ready",
    "hands",
    "health",
    "respond",
    "review",
    "quiz",
    "practical"
  ];

  const completedSections = new Set();

  const progressBar = document.getElementById("trnProgressBar");
  const progressText = document.getElementById("trnProgressText");
  const progressStatus = document.getElementById("trnProgressStatus");
  const progressTrack = course.querySelector(".trn-progress-track");
  const courseCompleteMessage = document.getElementById(
    "courseCompleteMessage"
  );

  const positiveMessages = {
    "gmp-source":
      "Correct. Contamination can travel on hands, clothing, tools, phones, and other personal items.",

    "production-ready":
      "Correct. At CIVC, required hair and beard restraints are applied first. Hands are then washed and dried before production work.",

    "beard-net":
      "Correct. Handling a hair or beard restraint can contaminate the hands. Wash and dry hands before returning to work.",

    "illness":
      "Correct. Report applicable symptoms before entering the food area and wait for direction."
  };

  const incorrectMessages = {
    "gmp-source":
      "Not quite. Contamination is not limited to one object. Consider everything that people touch or carry.",

    "production-ready":
      "Not ready. Gloves do not replace handwashing. Wash and dry hands after applying the required restraints.",

    "beard-net":
      "Not correct. Gloves do not correct contaminated hands. Wash and dry hands before returning to work.",

    "illness":
      "Not correct. Employees must not self-clear for food-production work when applicable symptoms are present."
  };

  function updateProgress() {
    const percentage = Math.round(
      (completedSections.size / sectionIds.length) * 100
    );

    progressBar.style.width = percentage + "%";
    progressText.textContent = "Course progress: " + percentage + "%";
    progressTrack.setAttribute("aria-valuenow", String(percentage));

    if (percentage === 100) {
      progressStatus.textContent = "Online lesson reviewed";
      courseCompleteMessage.hidden = false;
    } else {
      const remaining = sectionIds.length - completedSections.size;

      progressStatus.textContent =
        remaining + (remaining === 1 ? " section remaining" : " sections remaining");

      courseCompleteMessage.hidden = true;
    }

    course.querySelectorAll("[data-menu-section]").forEach(function (link) {
      const sectionId = link.getAttribute("data-menu-section");

      link.classList.toggle(
        "is-complete",
        completedSections.has(sectionId)
      );
    });
  }

  function setSectionComplete(sectionId, button) {
    if (!sectionIds.includes(sectionId)) {
      return;
    }

    completedSections.add(sectionId);

    button.classList.add("is-complete");
    button.textContent = "Section Complete ✓";
    button.disabled = true;

    updateProgress();
  }

  function hasCompletedActivity(sectionId) {
    const section = document.getElementById(sectionId);

    if (!section) {
      return false;
    }

    const requiredActivities = section.querySelectorAll(
      ".trn-activity[data-require-completion='true'], " +
      ".trn-activity:not(.trn-mini-question)"
    );

    if (sectionId === "respond") {
      return (
        document.getElementById("sprActivity").dataset.completed === "true"
      );
    }

    if (requiredActivities.length === 0) {
      return true;
    }

    return Array.from(requiredActivities).every(function (activity) {
      return activity.dataset.completed === "true";
    });
  }

  course
    .querySelectorAll(".trn-activity[data-correct]")
    .forEach(function (activity) {
      const correctAnswer = activity.getAttribute("data-correct");
      const activityName = activity.getAttribute("data-activity");
      const feedback = activity.querySelector("[data-feedback]");

      activity
        .querySelectorAll(".trn-answer[data-answer]")
        .forEach(function (button) {
          button.addEventListener("click", function () {
            const selectedAnswer = button.getAttribute("data-answer");
            const isCorrect = selectedAnswer === correctAnswer;

            activity
              .querySelectorAll(".trn-answer[data-answer]")
              .forEach(function (answerButton) {
                answerButton.classList.remove(
                  "is-correct",
                  "is-incorrect"
                );
              });

            feedback.classList.remove(
              "is-correct",
              "is-incorrect",
              "is-visible"
            );

            if (isCorrect) {
              button.classList.add("is-correct");
              feedback.classList.add("is-correct", "is-visible");

              feedback.textContent =
                positiveMessages[activityName] ||
                "Correct. Continue to the next part of the lesson.";

              activity.dataset.completed = "true";

              activity
                .querySelectorAll(".trn-answer[data-answer]")
                .forEach(function (answerButton) {
                  answerButton.disabled = true;
                });
            } else {
              button.classList.add("is-incorrect");
              feedback.classList.add("is-incorrect", "is-visible");

              feedback.textContent =
                incorrectMessages[activityName] ||
                "That is not the best response. Review the section and try again.";
            }

            updateMiniReview();
          });
        });
    });

  /* STOP -> PROTECT -> REPORT ACTIVITY */

  const sprActivity = document.getElementById("sprActivity");
  const sprFeedback = document.getElementById("sprFeedback");
  const resetSprButton = document.getElementById("resetSprActivity");

  let sprStep = 0;

  const sprSequence = ["stop", "protect", "report"];

  const sprMessages = {
    stop:
      "Correct first step: STOP use of the affected surface and activity.",

    protect:
      "Correct second step: PROTECT potentially affected product, the surface, and available evidence.",

    report:
      "Correct third step: REPORT the facts promptly to the supervisor or Quality.",

    clean:
      "Do not simply wipe the surface and continue. First stop the activity and protect potentially affected product and surfaces."
  };

  function resetSprActivity() {
    sprStep = 0;
    sprActivity.dataset.completed = "false";

    sprActivity
      .querySelectorAll("[data-spr-answer]")
      .forEach(function (button) {
        button.disabled = false;
        button.classList.remove("is-correct", "is-incorrect");
      });

    sprActivity
      .querySelectorAll("[data-spr-status]")
      .forEach(function (item) {
        item.classList.remove("is-complete");
      });

    sprFeedback.textContent =
      "Begin by selecting the action that must happen first.";

    sprFeedback.className = "trn-feedback is-visible";
  }

  sprActivity
    .querySelectorAll("[data-spr-answer]")
    .forEach(function (button) {
      button.addEventListener("click", function () {
        const selected = button.getAttribute("data-spr-answer");
        const expected = sprSequence[sprStep];

        sprActivity
          .querySelectorAll("[data-spr-answer]")
          .forEach(function (answerButton) {
            answerButton.classList.remove(
              "is-correct",
              "is-incorrect"
            );
          });

        if (selected === "clean") {
          button.classList.add("is-incorrect");

          sprFeedback.textContent = sprMessages.clean;
          sprFeedback.className =
            "trn-feedback is-visible is-incorrect";

          return;
        }

        if (selected !== expected) {
          button.classList.add("is-incorrect");

          sprFeedback.textContent =
            "That step belongs in the response, but it is not the next step. " +
            "Complete STOP, then PROTECT, then REPORT.";

          sprFeedback.className =
            "trn-feedback is-visible is-incorrect";

          return;
        }

        button.classList.add("is-correct");
        button.disabled = true;

        const statusItem = sprActivity.querySelector(
          "[data-spr-status='" + selected + "']"
        );

        if (statusItem) {
          statusItem.classList.add("is-complete");
        }

        sprFeedback.textContent = sprMessages[selected];
        sprFeedback.className =
          "trn-feedback is-visible is-correct";

        sprStep += 1;

        if (sprStep === sprSequence.length) {
          sprActivity.dataset.completed = "true";

          sprFeedback.textContent =
            "Scenario complete. STOP → PROTECT → REPORT is the correct CIVC response.";

          sprActivity
            .querySelectorAll("[data-spr-answer]")
            .forEach(function (answerButton) {
              answerButton.disabled = true;
            });
        }
      });
    });

  resetSprButton.addEventListener("click", resetSprActivity);
  resetSprActivity();

  /* MINI REVIEW */

  function updateMiniReview() {
    const miniQuestions = course.querySelectorAll(
      ".trn-mini-question"
    );

    const completedQuestions = Array.from(miniQuestions).filter(
      function (question) {
        return question.dataset.completed === "true";
      }
    );

    const result = document.getElementById("miniReviewResult");
    const reviewCompleteButton = course.querySelector(
      "[data-complete-section='review']"
    );

    if (completedQuestions.length === miniQuestions.length) {
      result.textContent =
        "Practice review complete: 3 of 3 correct. You may continue to the official knowledge check.";

      result.classList.add("is-complete");

      reviewCompleteButton.disabled = false;
      reviewCompleteButton.textContent =
        "Mark Section 6 Complete";
    } else {
      result.textContent =
        completedQuestions.length +
        " of " +
        miniQuestions.length +
        " practice questions complete.";

      result.classList.remove("is-complete");

      reviewCompleteButton.disabled = true;
      reviewCompleteButton.textContent =
        "Complete the Three-Question Review First";
    }
  }

  updateMiniReview();

  /* QUIZ CONFIRMATION */

  const quizConfirmation = document.getElementById("quizConfirmation");
  const quizCompleteButton = course.querySelector(
    "[data-complete-section='quiz']"
  );

  quizConfirmation.addEventListener("change", function () {
    quizCompleteButton.disabled = !quizConfirmation.checked;

    quizCompleteButton.textContent = quizConfirmation.checked
      ? "Mark Section 7 Complete"
      : "Confirm the Quiz Statement Above";
  });

  /* PRACTICAL CONFIRMATION */

  const practicalConfirmation = document.getElementById(
    "practicalConfirmation"
  );

  const practicalCompleteButton = course.querySelector(
    "[data-complete-section='practical']"
  );

  practicalConfirmation.addEventListener("change", function () {
    practicalCompleteButton.disabled =
      !practicalConfirmation.checked;

    practicalCompleteButton.textContent =
      practicalConfirmation.checked
        ? "Mark Section 8 Complete"
        : "Confirm the Practical-Qualification Statement";
  });

  /* SECTION COMPLETION BUTTONS */

  course
    .querySelectorAll("[data-complete-section]")
    .forEach(function (button) {
      button.addEventListener("click", function () {
        const sectionId = button.getAttribute(
          "data-complete-section"
        );

        if (sectionId === "review") {
          setSectionComplete(sectionId, button);
          return;
        }

        if (sectionId === "quiz") {
          if (!quizConfirmation.checked) {
            return;
          }

          setSectionComplete(sectionId, button);
          return;
        }

        if (sectionId === "practical") {
          if (!practicalConfirmation.checked) {
            return;
          }

          setSectionComplete(sectionId, button);
          return;
        }

        if (!hasCompletedActivity(sectionId)) {
          const section = document.getElementById(sectionId);
          const activity = section.querySelector(".trn-activity");

          if (activity) {
            activity.scrollIntoView({
              behavior: "smooth",
              block: "center"
            });

            const feedback = activity.querySelector(
              "[data-feedback]"
            );

            if (feedback && !feedback.classList.contains("is-visible")) {
              feedback.textContent =
                "Complete the interaction before marking this section complete.";

              feedback.className =
                "trn-feedback is-visible is-incorrect";
            }
          }

          return;
        }

        setSectionComplete(sectionId, button);
      });
    });

  /* ACTIVE NAVIGATION */

  const observedSections = course.querySelectorAll(
    ".trn-course-section"
  );

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            return;
          }

          const activeId = entry.target.id;

          course
            .querySelectorAll("[data-menu-section]")
            .forEach(function (link) {
              link.classList.toggle(
                "is-active",
                link.getAttribute("data-menu-section") === activeId
              );
            });
        });
      },
      {
        root: null,
        rootMargin: "-25% 0px -60% 0px",
        threshold: 0
      }
    );

    observedSections.forEach(function (section) {
      observer.observe(section);
    });
  }

  updateProgress();
})();
(function(){"use strict";const root=document.getElementById('trn002Course');if(!root)return;const boxes=[...root.querySelectorAll('[data-reading]')];function update(){const terms=boxes.filter(b=>b.dataset.reading.startsWith('term-'));const count=terms.filter(b=>b.checked).length;document.getElementById('readingStatus').textContent=count+' of '+terms.length+' terms reviewed; '+boxes.filter(b=>b.checked).length+' of '+boxes.length+' total reading checks';const bar=document.getElementById('readingProgress');bar.max=terms.length;bar.value=count}boxes.forEach(b=>{const key='civc-trn002-read-v1-'+b.dataset.reading;try{b.checked=localStorage.getItem(key)==='yes'}catch(e){}b.addEventListener('change',()=>{try{localStorage.setItem(key,b.checked?'yes':'no')}catch(e){}update()})});update();const form=document.getElementById('trainingQuestionForm');form.addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('learnerQuestion').value.trim(),status=document.getElementById('questionStatus');if(!q){status.textContent='Enter a question or comment.';return}const name=document.getElementById('learnerName').value.trim(),section=document.getElementById('learnerSection').value;status.textContent='Your email app should open. Add the training contact and press Send. Nothing has been submitted yet.';location.href='mailto:?subject='+encodeURIComponent('CIVC TRN-002 Training Question: '+section)+'&body='+encodeURIComponent('Name: '+(name||'Not provided')+'\nSection: '+section+'\n\n'+q)})})();
