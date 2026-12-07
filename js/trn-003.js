(function () {
  "use strict";
  const course = document.getElementById("trn003Course");
  if (!course) return;
  const sectionIds = ["purpose","access","recognize","tampering","respond","report","review","quiz","practical"];
  const completed = new Set();
  const bar = document.getElementById("fdProgressBar");
  const text = document.getElementById("fdProgressText");
  const status = document.getElementById("fdProgressStatus");
  const track = document.getElementById("fdProgressTrack");
  const done = document.getElementById("fdCourseComplete");
  function updateProgress(){
    const pct=Math.round(completed.size/sectionIds.length*100);
    bar.style.width=pct+"%"; text.textContent="Course progress: "+pct+"%"; track.setAttribute("aria-valuenow",String(pct));
    status.textContent=pct===100?"Online lesson reviewed":(sectionIds.length-completed.size)+" section"+((sectionIds.length-completed.size)===1?"":"s")+" remaining";
    done.hidden=pct!==100;
    course.querySelectorAll("[data-menu-section]").forEach(a=>a.classList.toggle("is-complete",completed.has(a.dataset.menuSection)));
  }
  function complete(id,button){ if(!sectionIds.includes(id))return; completed.add(id); button.classList.add("is-complete"); button.textContent="Section Complete ✓"; button.disabled=true; updateProgress(); }
  const good={responsibility:"Correct. Every employee is responsible for recognizing and reporting food-defense concerns.",visitor:"Correct. The current visitor-control process applies even when someone is in a hurry.","access-point":"Correct. Protect the area and report the access-control problem promptly.","unknown-person":"Correct. Keep yourself safe, do not assume authorization, and report the condition.",tampering:"Correct. Preserve the condition, protect affected material, and report the facts.","self-disposition":"Correct. Do not clean up, move, or dispose of suspected tampered product on your own.","report-content":"Correct. A useful report includes who, what, where, when, affected items, and actions taken.","report-time":"Correct. Report promptly as soon as it is safe.",authorization:"Correct. Appearance or behavior does not prove authorization."};
  course.querySelectorAll(".fd-activity[data-correct]").forEach(activity=>{
    const correct=activity.dataset.correct, feedback=activity.querySelector("[data-feedback]");
    activity.querySelectorAll(".fd-answer[data-answer]").forEach(btn=>btn.addEventListener("click",()=>{
      const ok=btn.dataset.answer===correct;
      activity.querySelectorAll(".fd-answer[data-answer]").forEach(b=>b.classList.remove("is-correct","is-incorrect"));
      btn.classList.add(ok?"is-correct":"is-incorrect"); feedback.className="fd-feedback is-visible "+(ok?"is-correct":"is-incorrect");
      feedback.textContent=ok?(good[activity.dataset.activity]||"Correct. Continue when ready."):"That is not the best response. Review the section and try again.";
      if(ok){activity.dataset.completed="true"; activity.querySelectorAll(".fd-answer[data-answer]").forEach(b=>b.disabled=true);}
    }));
  });
  const spr=document.getElementById("fdSprActivity"), sprFeedback=document.getElementById("fdSprFeedback"), reset=document.getElementById("fdResetSpr");
  let step=0; const order=["stop","protect","report"];
  function resetSpr(){step=0;spr.dataset.completed="false";spr.querySelectorAll("[data-spr-answer]").forEach(b=>{b.disabled=false;b.classList.remove("is-correct","is-incorrect")});spr.querySelectorAll("[data-spr-status]").forEach(x=>x.classList.remove("is-complete"));sprFeedback.className="fd-feedback is-visible";sprFeedback.textContent="Begin with STOP, then PROTECT, then REPORT.";}
  spr.querySelectorAll("[data-spr-answer]").forEach(btn=>btn.addEventListener("click",()=>{const choice=btn.dataset.sprAnswer, expected=order[step]; if(choice!==expected){btn.classList.add("is-incorrect");sprFeedback.className="fd-feedback is-visible is-incorrect";sprFeedback.textContent=choice==="move"?"Do not move suspected material just to clear the area. Stop unnecessary handling first.":"That action belongs in the response, but it is not the next step.";return;} btn.classList.add("is-correct");btn.disabled=true; spr.querySelector(`[data-spr-status="${choice}"]`).classList.add("is-complete"); step++; sprFeedback.className="fd-feedback is-visible is-correct"; sprFeedback.textContent=step===3?"Scenario complete. STOP → PROTECT → REPORT.":"Correct. Select the next step."; if(step===3){spr.dataset.completed="true";spr.querySelectorAll("[data-spr-answer]").forEach(b=>b.disabled=true);}}));
  reset.addEventListener("click",resetSpr); resetSpr();
  function activitiesDone(id){const sec=document.getElementById(id); if(id==="respond") return spr.dataset.completed==="true"; const acts=[...sec.querySelectorAll(".fd-activity[data-correct]")]; return acts.every(a=>a.dataset.completed==="true");}
  const quizCheck=document.getElementById("fdQuizConfirmation"), practicalCheck=document.getElementById("fdPracticalConfirmation");
  const quizBtn=course.querySelector('[data-complete-section="quiz"]'), practicalBtn=course.querySelector('[data-complete-section="practical"]');
  quizCheck.addEventListener("change",()=>{quizBtn.disabled=!quizCheck.checked;}); practicalCheck.addEventListener("change",()=>{practicalBtn.disabled=!practicalCheck.checked;});
  course.querySelectorAll("[data-complete-section]").forEach(btn=>btn.addEventListener("click",()=>{const id=btn.dataset.completeSection;if(id==="quiz"&&!quizCheck.checked)return;if(id==="practical"&&!practicalCheck.checked)return;if(!["quiz","practical"].includes(id)&&!activitiesDone(id)){const first=document.getElementById(id).querySelector(".fd-activity");if(first)first.scrollIntoView({behavior:"smooth",block:"center"});return;}complete(id,btn);}));
  if("IntersectionObserver" in window){const obs=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)course.querySelectorAll("[data-menu-section]").forEach(a=>a.classList.toggle("is-active",a.dataset.menuSection===e.target.id));}),{rootMargin:"-25% 0px -60% 0px"});course.querySelectorAll(".fd-course-section").forEach(s=>obs.observe(s));}
  updateProgress();
})();

(function(){"use strict";const root=document.getElementById('trn003Course');if(!root)return;const boxes=[...root.querySelectorAll('[data-fd-reading]')];function update(){const terms=boxes.filter(b=>b.dataset.fdReading.startsWith('term-'));const count=terms.filter(b=>b.checked).length;document.getElementById('fdReadingStatus').textContent=count+' of '+terms.length+' terms reviewed; '+boxes.filter(b=>b.checked).length+' of '+boxes.length+' total reading checks';const bar=document.getElementById('fdReadingProgress');bar.max=terms.length;bar.value=count}boxes.forEach(b=>{const key='civc-trn003-read-v1-'+b.dataset.fdReading;try{b.checked=localStorage.getItem(key)==='yes'}catch(e){}b.addEventListener('change',()=>{try{localStorage.setItem(key,b.checked?'yes':'no')}catch(e){}update()})});update();const form=document.getElementById('fdQuestionForm');form.addEventListener('submit',e=>{e.preventDefault();const q=document.getElementById('fdLearnerQuestion').value.trim(),status=document.getElementById('fdQuestionStatus');if(!q){status.textContent='Enter a question or comment.';return}const name=document.getElementById('fdLearnerName').value.trim(),section=document.getElementById('fdLearnerSection').value;status.textContent='Your email app should open. Add the training contact and press Send. Nothing has been submitted yet.';location.href='mailto:?subject='+encodeURIComponent('CIVC TRN-003 Training Question: '+section)+'&body='+encodeURIComponent('Name: '+(name||'Not provided')+'\nSection: '+section+'\n\n'+q)})})();
