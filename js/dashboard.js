/**
 * Dashboard Page Controller.
 * Pulls current academic records from the local database, calculates summary indicators,
 * renders the attendance radial progress bar, and initializes interactive analytics via Chart.js.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  if (!window.AppDB) {
    console.error('Database module missing!');
    return;
  }

  // DOM Elements - Text Fields
  const welcomeMessage = document.getElementById('welcome-message');
  const dashValCgpa = document.getElementById('dash-val-cgpa');
  const dashValCredits = document.getElementById('dash-val-credits');
  const dashValAttendance = document.getElementById('dash-val-attendance');
  const dashValNotes = document.getElementById('dash-val-notes');

  // DOM Elements - Lists feeds
  const semestersList = document.getElementById('dashboard-semesters-list');
  const notesList = document.getElementById('dashboard-notes-list');

  // DOM Elements - Attendance progress ring
  const progressRing = document.getElementById('attendance-progress-ring');
  const progressVal = document.getElementById('dash-progress-val');
  const attendanceTip = document.getElementById('dash-attendance-tip');

  // Variables to hold Chart instances (for theme toggling redrawing)
  let trendChartInstance = null;
  let gradeChartInstance = null;

  // Initialize all elements
  initDashboard();

  // Redraw charts if dark/light theme is toggled
  window.addEventListener('click', (e) => {
    // Check if clicked the theme toggle button (or a child element of it)
    const btn = e.target.closest('.theme-toggle');
    if (btn) {
      // Small timeout to allow light-mode class to be applied to html tag
      setTimeout(renderAnalyticsCharts, 100);
    }
  });

  function initDashboard() {
    const profile = window.AppDB.getProfile();
    const settings = window.AppDB.getSettings();
    const semesters = window.AppDB.getSemesters();
    const attendance = window.AppDB.getAttendance();
    const notes = window.AppDB.getNotes();

    // 1. Welcome Message personalization
    if (welcomeMessage) {
      welcomeMessage.textContent = `Welcome back, ${profile.name}! Review your current academic benchmarks.`;
    }

    // 2. Populate stats values
    const currentCGPA = window.AppDB.calculateCGPA();
    const totalCredits = window.AppDB.getTotalCredits();
    
    if (dashValCgpa) {
      const isUS = settings.gradingScale === '4.0-point';
      dashValCgpa.textContent = currentCGPA > 0 ? `${currentCGPA.toFixed(2)} / ${isUS ? '4.0' : '10'}` : '0.00';
    }
    
    if (dashValCredits) {
      dashValCredits.textContent = totalCredits;
    }

    if (dashValNotes) {
      dashValNotes.textContent = notes.length;
    }

    // Calculate & render attendance stats
    let attPercentage = 0;
    if (attendance && attendance.totalClasses > 0) {
      attPercentage = (attendance.attendedClasses / attendance.totalClasses) * 100;
      if (dashValAttendance) {
        dashValAttendance.textContent = `${attPercentage.toFixed(1)}%`;
      }
    } else {
      if (dashValAttendance) {
        dashValAttendance.textContent = 'N/A';
      }
    }

    // 3. Render list panels
    renderSemestersFeed(semesters);
    renderNotesFeed(notes);
    renderAttendanceWheel(attPercentage, settings.attendanceThreshold, attendance);

    // 4. Render Chart.js analytics graphs
    renderAnalyticsCharts();
  }

  /**
   * Renders the recent semesters checklist (max 3)
   */
  function renderSemestersFeed(semesters) {
    if (!semestersList) return;
    semestersList.innerHTML = '';

    if (semesters.length === 0) {
      semestersList.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem; text-align:center; padding: 2rem 0;">No semesters logged yet. Use our SGPA calculator to add semesters.</p>`;
      return;
    }

    // Sort/slice to get latest 3 semesters
    const recent = [...semesters].slice(-3).reverse();
    recent.forEach(sem => {
      const item = document.createElement('div');
      item.className = 'recent-note-item';
      item.style.flexDirection = 'row';
      item.style.justifyContent = 'space-between';
      item.style.alignItems = 'center';
      item.style.padding = '0.75rem 1rem';

      item.innerHTML = `
        <div style="display:flex; flex-direction:column;">
          <span style="font-weight:700;">${sem.name}</span>
          <span style="font-size:0.75rem; color:var(--text-secondary);">${sem.credits} credits &bull; ${sem.subjects.length} courses</span>
        </div>
        <div style="font-weight:800; color:var(--color-primary); font-size:1.1rem;">
          ${sem.sgpa.toFixed(2)}
        </div>
      `;
      semestersList.appendChild(item);
    });
  }

  /**
   * Renders recent note cards list (max 2)
   */
  function renderNotesFeed(notes) {
    if (!notesList) return;
    notesList.innerHTML = '';

    if (notes.length === 0) {
      notesList.innerHTML = `<p style="color:var(--text-muted); font-size:0.9rem; text-align:center; padding: 1.5rem 0;">No study notes saved. Create notes in the Resources area!</p>`;
      return;
    }

    const recent = [...notes].slice(-2).reverse();
    recent.forEach(note => {
      const item = document.createElement('div');
      item.className = 'recent-note-item';
      item.innerHTML = `
        <span class="recent-note-title">${note.title}</span>
        <div class="recent-note-meta">
          <span style="color: var(--color-primary); font-weight:600; text-transform:uppercase; font-size:0.7rem;">${note.subject}</span>
          <span>${note.date}</span>
        </div>
      `;
      notesList.appendChild(item);
    });
  }

  /**
   * Calculates and draws the circular radial progress wheel for class attendance.
   */
  function renderAttendanceWheel(pct, threshold, data) {
    if (!progressRing || !progressVal) return;

    if (data.totalClasses === 0) {
      progressVal.textContent = 'N/A';
      progressRing.style.strokeDashoffset = '408.4';
      if (attendanceTip) attendanceTip.textContent = 'Please log attendance stats in Calculators.';
      return;
    }

    progressVal.textContent = `${pct.toFixed(0)}%`;
    
    // SVG DashOffset calculation (circumference = 2 * PI * r = 2 * 3.14159 * 65 = 408.4)
    const offset = 408.4 - (408.4 * pct) / 100;
    progressRing.style.strokeDashoffset = offset;

    // Apply color grading based on attendance criteria status
    const rootStyles = getComputedStyle(document.documentElement);
    if (pct < threshold) {
      // Below target
      const dangerColor = rootStyles.getPropertyValue('--color-danger').trim() || '#EF4444';
      progressRing.style.stroke = dangerColor;
      if (attendanceTip) {
        attendanceTip.innerHTML = `<span style="color:${dangerColor}; font-weight:700;">Below Limit!</span> Target threshold is ${threshold}%.`;
      }
    } else {
      // Above target
      const successColor = rootStyles.getPropertyValue('--color-accent').trim() || '#10B981';
      progressRing.style.stroke = successColor;
      if (attendanceTip) {
        attendanceTip.innerHTML = `<span style="color:${successColor}; font-weight:700;">On Track!</span> Threshold threshold satisfied.`;
      }
    }
  }

  /**
   * Compiles data and renders Chart.js line and doughnut charts.
   * Pulls styling values dynamically from CSS custom properties to maintain dark/light consistency.
   */
  function renderAnalyticsCharts() {
    const semesters = window.AppDB.getSemesters();
    const settings = window.AppDB.getSettings();

    // Fetch current CSS variables for theme matching
    const style = getComputedStyle(document.documentElement);
    const textPrimary = style.getPropertyValue('--text-primary').trim() || '#FFFFFF';
    const textSecondary = style.getPropertyValue('--text-secondary').trim() || '#9CA3AF';
    const borderColor = style.getPropertyValue('--border-color').trim() || 'rgba(255,255,255,0.08)';
    const primaryColor = style.getPropertyValue('--color-primary').trim() || '#6366F1';
    const secondaryColor = style.getPropertyValue('--color-secondary').trim() || '#8B5CF6';

    const isLightMode = document.documentElement.classList.contains('light-mode');

    // 1. DATA PREPARATION: TREND CHART
    const semLabels = semesters.map(s => s.name);
    const sgpaData = semesters.map(s => s.sgpa);
    
    // Clear previous line instance to avoid rendering overlaps
    if (trendChartInstance) {
      trendChartInstance.destroy();
    }

    const trendCtx = document.getElementById('trend-line-chart');
    if (trendCtx) {
      // Create indigo gradient fill
      const ctx = trendCtx.getContext('2d');
      const gradient = ctx.createLinearGradient(0, 0, 0, 250);
      gradient.addColorStop(0, isLightMode ? 'rgba(99, 102, 241, 0.3)' : 'rgba(99, 102, 241, 0.25)');
      gradient.addColorStop(1, 'rgba(99, 102, 241, 0.00)');

      trendChartInstance = new Chart(trendCtx, {
        type: 'line',
        data: {
          labels: semLabels.length > 0 ? semLabels : ['No Data'],
          datasets: [{
            label: 'Semester SGPA',
            data: sgpaData.length > 0 ? sgpaData : [0],
            borderColor: primaryColor,
            borderWidth: 3,
            backgroundColor: gradient,
            fill: true,
            tension: 0.35,
            pointBackgroundColor: secondaryColor,
            pointBorderColor: '#FFFFFF',
            pointBorderWidth: 2,
            pointRadius: 6,
            pointHoverRadius: 8
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: isLightMode ? '#FFFFFF' : '#1F2937',
              titleColor: textPrimary,
              bodyColor: textPrimary,
              borderColor: primaryColor,
              borderWidth: 1,
              padding: 10,
              displayColors: false
            }
          },
          scales: {
            x: {
              grid: { color: borderColor },
              ticks: { color: textSecondary, font: { family: 'Plus Jakarta Sans', weight: '500' } }
            },
            y: {
              min: settings.gradingScale === '4.0-point' ? 0 : 0,
              max: settings.gradingScale === '4.0-point' ? 4.0 : 10.0,
              grid: { color: borderColor },
              ticks: { color: textSecondary, font: { family: 'Plus Jakarta Sans', weight: '500' } }
            }
          }
        }
      });
    }

    // 2. DATA PREPARATION: GRADE DONUT CHART
    const gradeCounts = {};
    const scaleOptions = window.AppDB.getGradingScaleOptions(settings.gradingScale);
    
    // Preset grade count keys to 0
    scaleOptions.forEach(opt => {
      gradeCounts[opt.grade] = 0;
    });

    // Accumulate total grade count from semesters
    let courseCount = 0;
    semesters.forEach(sem => {
      sem.subjects.forEach(sub => {
        if (gradeCounts[sub.grade] !== undefined) {
          gradeCounts[sub.grade]++;
          courseCount++;
        }
      });
    });

    // Extract positive slices only to avoid legend clutter
    const donutLabels = [];
    const donutData = [];
    
    scaleOptions.forEach(opt => {
      if (gradeCounts[opt.grade] > 0) {
        donutLabels.push(opt.grade);
        donutData.push(gradeCounts[opt.grade]);
      }
    });

    // Fallback if no course data exists
    if (donutLabels.length === 0) {
      donutLabels.push('No Course Grades Saved');
      donutData.push(1);
    }

    // Clear previous donut instance
    if (gradeChartInstance) {
      gradeChartInstance.destroy();
    }

    const donutCtx = document.getElementById('grade-donut-chart');
    if (donutCtx) {
      // Modern Palette Slices
      const sliceColors = [
        '#6366F1', // Indigo
        '#10B981', // Emerald
        '#F59E0B', // Amber
        '#06B6D4', // Cyan
        '#EC4899', // Pink
        '#8B5CF6', // Violet
        '#EF4444', // Red
        '#3B82F6'  // Blue
      ];
      const emptyColor = isLightMode ? '#E2E8F0' : '#1F2937';

      gradeChartInstance = new Chart(donutCtx, {
        type: 'doughnut',
        data: {
          labels: donutLabels,
          datasets: [{
            data: donutData,
            backgroundColor: courseCount > 0 ? sliceColors.slice(0, donutLabels.length) : [emptyColor],
            borderColor: isLightMode ? '#FFFFFF' : '#111827',
            borderWidth: 2,
            hoverOffset: 4
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '70%',
          plugins: {
            legend: {
              position: 'bottom',
              labels: {
                color: textSecondary,
                font: { family: 'Plus Jakarta Sans', size: 11, weight: '500' },
                padding: 15,
                usePointStyle: true
              }
            },
            tooltip: {
              enabled: courseCount > 0, // Disable tooltips for empty placeholder slice
              backgroundColor: isLightMode ? '#FFFFFF' : '#1F2937',
              titleColor: textPrimary,
              bodyColor: textPrimary,
              borderColor: borderColor,
              borderWidth: 1,
              padding: 10
            }
          }
        }
      });
    }
  }

});
