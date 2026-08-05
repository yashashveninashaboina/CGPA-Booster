/**
 * Controllers for the Academic Calculators Workspace.
 * Manages 6 independent calculator modules with live updates, validation, and dashboard synchronization.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  if (!window.AppDB) {
    console.error('Database module missing!');
    return;
  }

  // ----------------------------------------------------
  // TAB NAVIGATION CONTROLLER
  // ----------------------------------------------------
  const tabs = document.querySelectorAll('.calc-tab');
  const views = document.querySelectorAll('.calc-view');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      views.forEach(v => v.classList.remove('active'));

      tab.classList.add('active');
      const targetId = tab.getAttribute('data-tab-target');
      const targetView = document.getElementById(targetId);
      if (targetView) {
        targetView.classList.add('active');
        // Trigger specific tab focus events if needed
        if (targetId === 'cgpa-view') {
          renderSavedSemestersList();
        } else if (targetId === 'target-view') {
          prefillTargetPredictor();
        } else if (targetId === 'grade-view') {
          initGradePredictorOptions();
        } else if (targetId === 'attendance-view') {
          prefillAttendanceTracker();
        } else if (targetId === 'converter-view') {
          initPercentageConverter();
        }
      }
    });
  });


  // ----------------------------------------------------
  // MODULE 1: SGPA CALCULATOR
  // ----------------------------------------------------
  const sgpaTableBody = document.getElementById('sgpa-table-body');
  const btnAddSubject = document.getElementById('btn-add-subject');
  const btnClearSgpa = document.getElementById('btn-clear-sgpa');
  const btnSaveSgpa = document.getElementById('btn-save-sgpa');
  const sgpaResultDisplay = document.getElementById('sgpa-result-display');
  const sgpaResultCredits = document.getElementById('sgpa-result-credits');

  // Insert standard 4 subject rows on load
  resetSGPATable();

  if (btnAddSubject) {
    btnAddSubject.addEventListener('click', () => {
      addSubjectRow('', 3, '');
    });
  }

  if (btnClearSgpa) {
    btnClearSgpa.addEventListener('click', resetSGPATable);
  }

  if (btnSaveSgpa) {
    btnSaveSgpa.addEventListener('click', saveSGPAData);
  }

  function resetSGPATable() {
    if (!sgpaTableBody) return;
    sgpaTableBody.innerHTML = '';
    // Initial 4 rows for starting setup
    addSubjectRow('Course 1', 4, '');
    addSubjectRow('Course 2', 4, '');
    addSubjectRow('Course 3', 3, '');
    addSubjectRow('Course 4', 3, '');
    calculateSGPAOnFly();
  }

  function addSubjectRow(name = '', credits = 3, grade = '') {
    const settings = window.AppDB.getSettings();
    const grades = window.AppDB.getGradingScaleOptions(settings.gradingScale);
    
    const row = document.createElement('tr');
    
    // Course Title Input
    const tdName = document.createElement('td');
    const inputName = document.createElement('input');
    inputName.type = 'text';
    inputName.className = 'form-control';
    inputName.value = name;
    inputName.placeholder = 'e.g. Mathematics';
    inputName.style.padding = '0.5rem';
    tdName.appendChild(inputName);

    // Course Credits Select
    const tdCredits = document.createElement('td');
    const selectCredits = document.createElement('select');
    selectCredits.className = 'form-control';
    for (let c = 1; c <= 6; c++) {
      const opt = document.createElement('option');
      opt.value = c;
      opt.textContent = c;
      if (c === credits) opt.selected = true;
      selectCredits.appendChild(opt);
    }
    tdCredits.appendChild(selectCredits);

    // Secured Grade Select
    const tdGrade = document.createElement('td');
    const selectGrade = document.createElement('select');
    selectGrade.className = 'form-control';
    
    const optDefault = document.createElement('option');
    optDefault.value = '';
    optDefault.textContent = '- Grade -';
    selectGrade.appendChild(optDefault);

    grades.forEach(g => {
      const opt = document.createElement('option');
      opt.value = g.grade;
      opt.textContent = `${g.grade} (${g.points} pts)`;
      if (g.grade === grade) opt.selected = true;
      selectGrade.appendChild(opt);
    });
    tdGrade.appendChild(selectGrade);

    // Actions Button
    const tdAction = document.createElement('td');
    tdAction.style.textAlign = 'center';
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-row-btn';
    removeBtn.innerHTML = `<svg viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;
    removeBtn.addEventListener('click', () => {
      row.remove();
      calculateSGPAOnFly();
    });
    tdAction.appendChild(removeBtn);

    // Assemble Row
    row.appendChild(tdName);
    row.appendChild(tdCredits);
    row.appendChild(tdGrade);
    row.appendChild(tdAction);
    
    sgpaTableBody.appendChild(row);

    // Bind real-time change triggers
    selectCredits.addEventListener('change', calculateSGPAOnFly);
    selectGrade.addEventListener('change', calculateSGPAOnFly);
    inputName.addEventListener('input', calculateSGPAOnFly);
  }

  function calculateSGPAOnFly() {
    const rows = sgpaTableBody.querySelectorAll('tr');
    const settings = window.AppDB.getSettings();
    
    let totalCredits = 0;
    let weightedPoints = 0;
    let filledCount = 0;

    rows.forEach(row => {
      const credits = parseInt(row.children[1].querySelector('select').value, 10);
      const grade = row.children[2].querySelector('select').value;
      
      if (grade) {
        const points = window.AppDB.getGradePoints(grade, settings.gradingScale);
        totalCredits += credits;
        weightedPoints += points * credits;
        filledCount++;
      }
    });

    if (totalCredits === 0 || filledCount === 0) {
      if (sgpaResultDisplay) sgpaResultDisplay.textContent = '0.00';
      if (sgpaResultCredits) sgpaResultCredits.textContent = 'Total Credits: 0';
      return 0;
    }

    const sgpa = parseFloat((weightedPoints / totalCredits).toFixed(2));
    
    if (sgpaResultDisplay) sgpaResultDisplay.textContent = sgpa.toFixed(2);
    if (sgpaResultCredits) sgpaResultCredits.textContent = `Total Credits: ${totalCredits}`;
    return { sgpa, totalCredits };
  }

  function saveSGPAData() {
    const calc = calculateSGPAOnFly();
    if (!calc || calc.sgpa === 0) {
      if (window.showToast) window.showToast('Please enter grades for at least one course before saving!', 'warning');
      return;
    }

    const semesters = window.AppDB.getSemesters();
    const nextSemNum = semesters.length + 1;
    
    const semName = prompt('Enter a name for this semester:', `Semester ${nextSemNum}`);
    if (semName === null) return; // Cancelled
    const finalName = semName.trim() || `Semester ${nextSemNum}`;

    // Compile subjects list
    const subjects = [];
    const rows = sgpaTableBody.querySelectorAll('tr');
    rows.forEach(row => {
      const name = row.children[0].querySelector('input').value.trim() || 'Unnamed Course';
      const credits = parseInt(row.children[1].querySelector('select').value, 10);
      const grade = row.children[2].querySelector('select').value;
      if (grade) {
        subjects.push({ name, credits, grade });
      }
    });

    const semesterData = {
      id: 'sem-' + Date.now(),
      name: finalName,
      credits: calc.totalCredits,
      sgpa: calc.sgpa,
      subjects: subjects
    };

    window.AppDB.saveSemester(semesterData);
    if (window.showToast) {
      window.showToast(`Saved ${finalName} successfully to profile!`, 'success');
    }
  }


  // ----------------------------------------------------
  // MODULE 2: CGPA CALCULATOR
  // ----------------------------------------------------
  const cgpaSavedList = document.getElementById('cgpa-saved-semesters-list');
  const cgpaManualTableBody = document.getElementById('cgpa-manual-table-body');
  const btnCgpaAddRow = document.getElementById('btn-cgpa-add-row');
  const btnCgpaClearManual = document.getElementById('btn-cgpa-clear-manual');
  const cgpaResultDisplay = document.getElementById('cgpa-result-display');
  const cgpaResultCredits = document.getElementById('cgpa-result-credits');
  const btnCgpaUpdateProfile = document.getElementById('btn-cgpa-update-profile');

  if (btnCgpaAddRow) {
    btnCgpaAddRow.addEventListener('click', () => {
      addCgpaManualRow();
    });
  }

  if (btnCgpaClearManual) {
    btnCgpaClearManual.addEventListener('click', () => {
      if (cgpaManualTableBody) {
        cgpaManualTableBody.innerHTML = '';
        calculateCGPACombined();
      }
    });
  }

  if (btnCgpaUpdateProfile) {
    btnCgpaUpdateProfile.addEventListener('click', () => {
      const finalCGPA = parseFloat(cgpaResultDisplay.textContent);
      if (finalCGPA > 0) {
        window.AppDB.saveProfile({ cgpa: finalCGPA });
        if (window.showToast) window.showToast('Cumulative CGPA synchronized with dashboard!', 'success');
      }
    });
  }

  function renderSavedSemestersList() {
    if (!cgpaSavedList) return;
    cgpaSavedList.innerHTML = '';

    const semesters = window.AppDB.getSemesters();
    if (semesters.length === 0) {
      cgpaSavedList.innerHTML = `<p style="color: var(--text-muted); font-size: 0.9rem; text-align: center; padding: 1rem 0;">No semesters saved. Calculate and save via the SGPA tab first!</p>`;
      calculateCGPACombined();
      return;
    }

    semesters.forEach(sem => {
      const div = document.createElement('div');
      div.className = 'paper-item';
      div.style.padding = '0.75rem 1rem';
      div.style.marginBottom = '0.5rem';
      
      div.innerHTML = `
        <div class="paper-info">
          <span style="font-weight:700;">${sem.name}</span>
          <span style="font-size:0.75rem; color:var(--text-secondary);">${sem.subjects.length} courses completed &bull; ${sem.credits} credits</span>
        </div>
        <div style="display:flex; align-items:center; gap:1.5rem;">
          <span style="font-weight:800; color:var(--color-primary); font-size:1.15rem;">${sem.sgpa.toFixed(2)}</span>
          <button class="remove-row-btn" data-delete-id="${sem.id}">
            <svg viewBox="0 0 24 24" style="width:16px;height:16px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;

      div.querySelector('button').addEventListener('click', () => {
        if (confirm(`Remove ${sem.name} data permanently?`)) {
          window.AppDB.deleteSemester(sem.id);
          renderSavedSemestersList();
          if (window.showToast) window.showToast('Semester deleted.', 'error');
        }
      });

      cgpaSavedList.appendChild(div);
    });

    calculateCGPACombined();
  }

  function addCgpaManualRow() {
    if (!cgpaManualTableBody) return;
    const settings = window.AppDB.getSettings();
    const isUSScale = settings.gradingScale === '4.0-point';
    const row = document.createElement('tr');
    
    // Sem name
    const tdName = document.createElement('td');
    const inputName = document.createElement('input');
    inputName.type = 'text';
    inputName.className = 'form-control';
    inputName.value = `Semester ${cgpaSavedList.children.length + cgpaManualTableBody.children.length + 1}`;
    inputName.style.padding = '0.5rem';
    tdName.appendChild(inputName);

    // Credits
    const tdCredits = document.createElement('td');
    const inputCredits = document.createElement('input');
    inputCredits.type = 'number';
    inputCredits.className = 'form-control';
    inputCredits.value = '20';
    inputCredits.min = '1';
    inputCredits.style.padding = '0.5rem';
    tdCredits.appendChild(inputCredits);

    // SGPA
    const tdSgpa = document.createElement('td');
    const inputSgpa = document.createElement('input');
    inputSgpa.type = 'number';
    inputSgpa.className = 'form-control';
    inputSgpa.value = isUSScale ? '3.50' : '8.50';
    inputSgpa.min = '0';
    inputSgpa.max = isUSScale ? '4.0' : '10.0';
    inputSgpa.step = '0.01';
    inputSgpa.style.padding = '0.5rem';
    tdSgpa.appendChild(inputSgpa);

    // Actions button
    const tdAction = document.createElement('td');
    tdAction.style.textAlign = 'center';
    const removeBtn = document.createElement('button');
    removeBtn.className = 'remove-row-btn';
    removeBtn.innerHTML = `<svg viewBox="0 0 24 24" style="width:16px;height:16px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>`;
    removeBtn.addEventListener('click', () => {
      row.remove();
      calculateCGPACombined();
    });
    tdAction.appendChild(removeBtn);

    row.appendChild(tdName);
    row.appendChild(inputCredits);
    row.appendChild(tdSgpa);
    row.appendChild(tdAction);
    cgpaManualTableBody.appendChild(row);

    // Recalculate on fly
    inputCredits.addEventListener('input', calculateCGPACombined);
    inputSgpa.addEventListener('input', calculateCGPACombined);
    calculateCGPACombined();
  }

  function calculateCGPACombined() {
    // 1. Calculate Saved CGPA portion
    const semesters = window.AppDB.getSemesters();
    let totalWeightedSGPA = 0;
    let totalCredits = 0;

    semesters.forEach(sem => {
      const credits = parseFloat(sem.credits) || 0;
      const sgpa = parseFloat(sem.sgpa) || 0;
      totalWeightedSGPA += sgpa * credits;
      totalCredits += credits;
    });

    // 2. Add manual rows portion
    if (cgpaManualTableBody) {
      const manualRows = cgpaManualTableBody.querySelectorAll('tr');
      manualRows.forEach(row => {
        const credits = parseFloat(row.children[1].querySelector('input').value) || 0;
        const sgpa = parseFloat(row.children[2].querySelector('input').value) || 0;
        totalWeightedSGPA += sgpa * credits;
        totalCredits += credits;
      });
    }

    if (totalCredits === 0) {
      if (cgpaResultDisplay) cgpaResultDisplay.textContent = '0.00';
      if (cgpaResultCredits) cgpaResultCredits.textContent = 'Cumulative Credits: 0';
      return;
    }

    const cgpa = parseFloat((totalWeightedSGPA / totalCredits).toFixed(2));
    
    if (cgpaResultDisplay) cgpaResultDisplay.textContent = cgpa.toFixed(2);
    if (cgpaResultCredits) cgpaResultCredits.textContent = `Cumulative Credits: ${totalCredits}`;
  }


  // ----------------------------------------------------
  // MODULE 3: TARGET CGPA PREDICTOR
  // ----------------------------------------------------
  const targetCurrentCgpa = document.getElementById('target-current-cgpa');
  const targetCurrentCredits = document.getElementById('target-current-credits');
  const targetGoalCgpa = document.getElementById('target-goal-cgpa');
  const targetRemainingCredits = document.getElementById('target-remaining-credits');
  const btnCalculateTarget = document.getElementById('btn-calculate-target');
  const targetResultDisplay = document.getElementById('target-result-display');
  const targetResultSummary = document.getElementById('target-result-summary');
  const targetResultCard = document.getElementById('target-result-card');

  if (btnCalculateTarget) {
    btnCalculateTarget.addEventListener('click', predictTargetSGPA);
  }

  function prefillTargetPredictor() {
    const settings = window.AppDB.getSettings();
    const currentCGPAValue = window.AppDB.calculateCGPA();
    const currentCreditsValue = window.AppDB.getTotalCredits();
    const isUSScale = settings.gradingScale === '4.0-point';

    if (targetCurrentCgpa) {
      targetCurrentCgpa.value = currentCGPAValue > 0 ? currentCGPAValue : '';
      targetCurrentCgpa.max = isUSScale ? '4.0' : '10.0';
    }
    if (targetCurrentCredits) {
      targetCurrentCredits.value = currentCreditsValue > 0 ? currentCreditsValue : '';
    }
    if (targetGoalCgpa) {
      targetGoalCgpa.max = isUSScale ? '4.0' : '10.0';
      targetGoalCgpa.placeholder = isUSScale ? 'e.g. 3.80' : 'e.g. 9.20';
    }
  }

  function predictTargetSGPA() {
    const settings = window.AppDB.getSettings();
    const isUSScale = settings.gradingScale === '4.0-point';
    const scaleMax = isUSScale ? 4.0 : 10.0;

    const currCGPA = parseFloat(targetCurrentCgpa.value) || 0;
    const currCredits = parseFloat(targetCurrentCredits.value) || 0;
    const goalCGPA = parseFloat(targetGoalCgpa.value) || 0;
    const remCredits = parseFloat(targetRemainingCredits.value) || 0;

    // Validation checks
    if (goalCGPA <= 0 || goalCGPA > scaleMax) {
      if (window.showToast) window.showToast(`Please enter a valid target CGPA within the 0 to ${scaleMax} range`, 'warning');
      return;
    }
    if (remCredits <= 0) {
      if (window.showToast) window.showToast('Please enter a valid amount of remaining credits', 'warning');
      return;
    }

    const totalCredits = currCredits + remCredits;
    // Calculation
    const requiredSGPA = ((goalCGPA * totalCredits) - (currCGPA * currCredits)) / remCredits;

    targetResultDisplay.textContent = requiredSGPA.toFixed(2);
    
    // Style coding results
    targetResultCard.style.borderLeft = '6px solid';

    if (requiredSGPA <= 0) {
      targetResultDisplay.textContent = '0.00';
      targetResultSummary.textContent = 'Goal reached! You are already past this threshold cumulative rating.';
      targetResultCard.style.borderLeftColor = 'var(--color-accent)';
    } else if (requiredSGPA <= scaleMax) {
      const requiredSGPAStr = requiredSGPA.toFixed(2);
      targetResultSummary.textContent = `Acheivable. You need an average of ${requiredSGPAStr} SGPA in your remaining courses.`;
      
      // Highlight difficulty level
      if (requiredSGPA > scaleMax - 0.5) {
        targetResultCard.style.borderLeftColor = 'var(--color-warning)'; // Difficult but possible
      } else {
        targetResultCard.style.borderLeftColor = 'var(--color-accent)'; // Safe range
      }
    } else {
      // Impossible
      targetResultSummary.textContent = `Impossible. Needed average is ${requiredSGPA.toFixed(2)}, which exceeds the grading limit.`;
      targetResultCard.style.borderLeftColor = 'var(--color-danger)';
    }
  }


  // ----------------------------------------------------
  // MODULE 4: GRADE PREDICTOR
  // ----------------------------------------------------
  const gradeGoalSelect = document.getElementById('grade-goal-select');
  const gradeInternalWeight = document.getElementById('grade-internal-weight');
  const gradeInternalScored = document.getElementById('grade-internal-scored');
  const gradeInternalTotal = document.getElementById('grade-internal-total');
  const gradeExternalWeight = document.getElementById('grade-external-weight');
  const btnCalculateGrade = document.getElementById('btn-calculate-grade');
  const gradeResultDisplay = document.getElementById('grade-result-display');
  const gradeResultSummary = document.getElementById('grade-result-summary');
  const gradeResultCard = document.getElementById('grade-result-card');

  if (gradeInternalWeight) {
    gradeInternalWeight.addEventListener('input', () => {
      const intWeight = parseFloat(gradeInternalWeight.value) || 0;
      if (intWeight >= 0 && intWeight <= 100) {
        gradeExternalWeight.value = 100 - intWeight;
      }
    });
  }

  if (btnCalculateGrade) {
    btnCalculateGrade.addEventListener('click', predictExamScore);
  }

  function initGradePredictorOptions() {
    if (!gradeGoalSelect) return;
    gradeGoalSelect.innerHTML = '';

    const settings = window.AppDB.getSettings();
    const scale = window.AppDB.getGradingScaleOptions(settings.gradingScale);
    
    // Sort in descending order to render best grade first
    const sorted = [...scale].sort((a,b) => b.points - a.points);
    sorted.forEach(g => {
      // Don't predict failing grades
      if (g.points > 0) {
        const opt = document.createElement('option');
        opt.value = g.grade;
        opt.textContent = `${g.grade} (Requires ${getGradePercentageMin(g.grade, settings.gradingScale)}%+)`;
        gradeGoalSelect.appendChild(opt);
      }
    });
  }

  // Returns standard percentage threshold boundary for a letter grade
  function getGradePercentageMin(grade, scaleType) {
    const systemsMap = {
      '10-point': { 'O': 90, 'A+': 80, 'A': 70, 'B+': 60, 'B': 50, 'C': 45, 'P': 40 },
      '4.0-point': { 'A': 90, 'A-': 85, 'B+': 80, 'B': 75, 'B-': 70, 'C+': 65, 'C': 60, 'D': 50 }
    };
    const currentSystem = systemsMap[scaleType] || systemsMap['10-point'];
    return currentSystem[grade.toUpperCase()] || 40;
  }

  function predictExamScore() {
    const targetGrade = gradeGoalSelect.value;
    const settings = window.AppDB.getSettings();
    
    const intWeight = parseFloat(gradeInternalWeight.value) || 0;
    const extWeight = 100 - intWeight;
    const intScored = parseFloat(gradeInternalScored.value) || 0;
    const intTotal = parseFloat(gradeInternalTotal.value) || 0;

    if (intTotal <= 0 || intScored < 0 || intScored > intTotal) {
      if (window.showToast) window.showToast('Please enter a valid internal marks fraction (scored <= total)', 'warning');
      return;
    }

    if (intWeight < 10 || intWeight > 90) {
      if (window.showToast) window.showToast('Please enter realistic weightages (10-90%)', 'warning');
      return;
    }

    // Required overall percentage for this grade
    const targetPercentage = getGradePercentageMin(targetGrade, settings.gradingScale);
    
    // Fraction of total score accumulated from internal work
    const currentInternalContribution = (intScored / intTotal) * intWeight;
    
    // Goal remaining portion
    const requiredExternalContribution = targetPercentage - currentInternalContribution;

    gradeResultCard.style.borderLeft = '6px solid';

    if (requiredExternalContribution <= 0) {
      gradeResultDisplay.textContent = '0.0%';
      gradeResultSummary.textContent = `Locked-In! You've already secured the points needed for grade ${targetGrade}.`;
      gradeResultCard.style.borderLeftColor = 'var(--color-accent)';
    } else {
      const requiredExamPercentage = (requiredExternalContribution / extWeight) * 100;
      
      if (requiredExamPercentage <= 100) {
        gradeResultDisplay.textContent = `${requiredExamPercentage.toFixed(1)}%`;
        gradeResultSummary.textContent = `Securable: Need to score at least ${requiredExamPercentage.toFixed(1)}% on your end semester exam.`;
        
        if (requiredExamPercentage > 85) {
          gradeResultCard.style.borderLeftColor = 'var(--color-warning)'; // Tough score boundary
        } else {
          gradeResultCard.style.borderLeftColor = 'var(--color-accent)';
        }
      } else {
        // Impossible
        gradeResultDisplay.textContent = 'N/A';
        gradeResultSummary.textContent = `Impossible: Requires scoring ${requiredExamPercentage.toFixed(1)}% in final exam to hit boundary.`;
        gradeResultCard.style.borderLeftColor = 'var(--color-danger)';
      }
    }
  }


  // ----------------------------------------------------
  // MODULE 5: ATTENDANCE TRACKER
  // ----------------------------------------------------
  const attAttended = document.getElementById('attendance-attended');
  const attHeld = document.getElementById('attendance-held');
  const attRequired = document.getElementById('attendance-required');
  const btnCalculateAttendance = document.getElementById('btn-calculate-attendance');
  const attResultDisplay = document.getElementById('attendance-result-display');
  const attResultSummary = document.getElementById('attendance-result-summary');
  const attResultCard = document.getElementById('attendance-result-card');
  const btnAttendanceSync = document.getElementById('btn-attendance-sync');

  if (btnCalculateAttendance) {
    btnCalculateAttendance.addEventListener('click', analyzeAttendanceData);
  }

  if (btnAttendanceSync) {
    btnAttendanceSync.addEventListener('click', () => {
      const attended = parseInt(attAttended.value, 10);
      const held = parseInt(attHeld.value, 10);
      if (held > 0 && attended >= 0 && attended <= held) {
        window.AppDB.saveAttendance({ totalClasses: held, attendedClasses: attended });
        if (window.showToast) window.showToast('Attendance logged to profile metrics!', 'success');
      }
    });
  }

  function prefillAttendanceTracker() {
    const settings = window.AppDB.getSettings();
    const data = window.AppDB.getAttendance();

    if (attRequired) attRequired.value = settings.attendanceThreshold;
    if (attAttended && data) attAttended.value = data.attendedClasses;
    if (attHeld && data) attHeld.value = data.totalClasses;
    
    if (data.totalClasses > 0) {
      analyzeAttendanceData();
    }
  }

  function analyzeAttendanceData() {
    const attended = parseInt(attAttended.value, 10) || 0;
    const held = parseInt(attHeld.value, 10) || 0;
    const requiredPct = parseFloat(attRequired.value) || 75;

    if (held <= 0 || attended < 0 || attended > held) {
      if (window.showToast) window.showToast('Please enter valid classes held & attended metrics (attended <= held)', 'warning');
      return;
    }

    const currentPct = (attended / held) * 100;
    attResultDisplay.textContent = `${currentPct.toFixed(1)}%`;
    
    const requiredRatio = requiredPct / 100;
    attResultCard.style.borderLeft = '6px solid';

    if (currentPct < requiredPct) {
      // Below limit - find classes to attend consecutively
      // Formula: (Attended + X) / (Held + X) >= Ratio
      // => X >= (Ratio * Held - Attended) / (1 - Ratio)
      const x = Math.ceil((requiredRatio * held - attended) / (1 - requiredRatio));
      attResultSummary.textContent = `Short: You need to attend the next ${x} lectures consecutively to reach ${requiredPct}%.`;
      attResultCard.style.borderLeftColor = 'var(--color-danger)';
    } else {
      // Safe - find classes you can miss
      // Formula: Attended / (Held + Y) >= Ratio
      // => Y <= (Attended - Ratio * Held) / Ratio
      const y = Math.floor((attended - requiredRatio * held) / requiredRatio);
      if (y <= 0) {
        attResultSummary.textContent = `Borderline: You are currently satisfying the limit but cannot afford to miss the next lecture.`;
        attResultCard.style.borderLeftColor = 'var(--color-warning)';
      } else {
        attResultSummary.textContent = `Safe: You can afford to miss up to ${y} lectures consecutively without dropping below ${requiredPct}%.`;
        attResultCard.style.borderLeftColor = 'var(--color-accent)';
      }
    }
  }


  // ----------------------------------------------------
  // MODULE 6: PERCENTAGE CONVERTER
  // ----------------------------------------------------
  const convertMode = document.getElementById('convert-mode');
  const convertInputVal = document.getElementById('convert-input-val');
  const convertInputLabel = document.getElementById('convert-input-label');
  const btnConvert = document.getElementById('btn-convert');
  const convertResultLabel = document.getElementById('convert-result-label');
  const convertResultDisplay = document.getElementById('convert-result-display');
  const convertResultFormula = document.getElementById('convert-result-formula');

  if (convertMode) {
    convertMode.addEventListener('change', () => {
      const mode = convertMode.value;
      const settings = window.AppDB.getSettings();
      const isUSScale = settings.gradingScale === '4.0-point';
      const scaleMax = isUSScale ? 4.0 : 10.0;

      if (mode === 'cgpa-to-pct') {
        convertInputLabel.textContent = 'Enter CGPA';
        convertInputVal.placeholder = `e.g. ${(scaleMax * 0.85).toFixed(2)}`;
        convertInputVal.max = scaleMax;
        convertInputVal.value = '';
        convertResultLabel.textContent = 'Percentage Result';
        convertResultDisplay.textContent = '0.00%';
      } else {
        convertInputLabel.textContent = 'Enter Percentage (%)';
        convertInputVal.placeholder = 'e.g. 80.50';
        convertInputVal.max = '100';
        convertInputVal.value = '';
        convertResultLabel.textContent = 'CGPA Result';
        convertResultDisplay.textContent = '0.00';
      }
    });
  }

  if (btnConvert) {
    btnConvert.addEventListener('click', runPercentageConversion);
  }

  function initPercentageConverter() {
    const settings = window.AppDB.getSettings();
    if (convertResultFormula) {
      convertResultFormula.textContent = `Active University Formula: ${settings.cgpaFormula}`;
    }
    runPercentageConversion();
  }

  function runPercentageConversion() {
    const settings = window.AppDB.getSettings();
    const formulaStr = settings.cgpaFormula; // e.g. "CGPA * 9.5" or "(CGPA - 0.75) * 10"
    const val = parseFloat(convertInputVal.value);
    
    if (isNaN(val) || val < 0) {
      return;
    }

    const mode = convertMode.value;

    if (mode === 'cgpa-to-pct') {
      const pct = evaluateFormula(formulaStr, val);
      convertResultDisplay.textContent = `${pct.toFixed(2)}%`;
    } else {
      // Reverse Formula Conversion
      const cgpa = reverseEvaluateFormula(formulaStr, val);
      convertResultDisplay.textContent = cgpa.toFixed(2);
    }
  }

  /**
   * Safely evaluates simple university formulas
   */
  function evaluateFormula(formula, cgpaVal) {
    const clean = formula.replace(/CGPA/g, cgpaVal).replace(/[^0-9.+\-*/() ]/g, '');
    try {
      // Safe dynamic calculation evaluation
      return Function(`'use strict'; return (${clean})`)();
    } catch (e) {
      console.warn('Error evaluating formula parser, falling back to default scale.', e);
      return cgpaVal * 9.5;
    }
  }

  /**
   * Inverts simple university formulas to extract CGPA from percentage.
   * Supports: (CGPA * X) -> Pct / X
   * Supports: ((CGPA - X) * Y) -> (Pct / Y) + X
   */
  function reverseEvaluateFormula(formula, pctVal) {
    const cleanFormula = formula.replace(/\s+/g, '');
    
    // Pattern 1: CGPA * X
    let match = cleanFormula.match(/^CGPA\*([0-9.]+)/);
    if (match) {
      const x = parseFloat(match[1]);
      return x > 0 ? pctVal / x : 0;
    }

    // Pattern 2: (CGPA-X)*Y
    match = cleanFormula.match(/^\(CGPA-([0-9.]+)\)\*([0-9.]+)/);
    if (match) {
      const x = parseFloat(match[1]);
      const y = parseFloat(match[2]);
      return y > 0 ? (pctVal / y) + x : 0;
    }

    // Pattern 3: CGPA/X*100 (e.g. US scale)
    match = cleanFormula.match(/^CGPA\/([0-9.]+)\*100/);
    if (match) {
      const x = parseFloat(match[1]);
      return (pctVal / 100) * x;
    }

    // Fallback default (reversing CGPA * 9.5)
    return pctVal / 9.5;
  }

});
