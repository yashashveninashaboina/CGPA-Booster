/**
 * Centralized Data Layer for CGPA Booster Application.
 * Manages Local Storage operations, mock data generation, and state updates.
 * Exposes a global AppDB object for all scripts to query.
 */

(function (window) {
  'use strict';

  const STORAGE_KEY = 'cgpa_booster_db';

  // Standard Grading Scale Definitions
  const GRADING_SCALES = {
    '10-point': [
      { grade: 'O', points: 10, label: 'Outstanding (90-100%)' },
      { grade: 'A+', points: 9, label: 'Excellent (80-89%)' },
      { grade: 'A', points: 8, label: 'Very Good (70-79%)' },
      { grade: 'B+', points: 7, label: 'Good (60-69%)' },
      { grade: 'B', points: 6, label: 'Above Average (50-59%)' },
      { grade: 'C', points: 5, label: 'Average (45-49%)' },
      { grade: 'P', points: 4, label: 'Pass (40-44%)' },
      { grade: 'F', points: 0, label: 'Fail (<40%)' }
    ],
    '4.0-point': [
      { grade: 'A', points: 4.0, label: 'Excellent (90-100%)' },
      { grade: 'A-', points: 3.7, label: 'Very Good (85-89%)' },
      { grade: 'B+', points: 3.3, label: 'Good (80-84%)' },
      { grade: 'B', points: 3.0, label: 'Above Average (75-79%)' },
      { grade: 'B-', points: 2.7, label: 'Average (70-74%)' },
      { grade: 'C+', points: 2.3, label: 'Below Average (65-69%)' },
      { grade: 'C', points: 2.0, label: 'Satisfactory (60-64%)' },
      { grade: 'D', points: 1.0, label: 'Passing (50-59%)' },
      { grade: 'F', points: 0.0, label: 'Fail (<50%)' }
    ]
  };

  // Pre-configured avatar selections (using beautiful SVGs in main.js, referenced by ID here)
  const AVATARS = ['avatar-grad', 'avatar-code', 'avatar-book', 'avatar-rocket'];

  // Default Mock Data
  const DEFAULT_DATA = {
    profile: {
      name: 'Alex Mercer',
      university: 'Apex Institute of Technology',
      major: 'Computer Science & Engineering',
      currentSemester: '3rd Semester',
      avatar: 'avatar-grad'
    },
    settings: {
      gradingScale: '10-point',
      cgpaFormula: 'CGPA * 9.5',
      attendanceThreshold: 75
    },
    semesters: [
      {
        id: 'sem-1',
        name: 'Semester 1',
        credits: 20,
        sgpa: 8.75,
        subjects: [
          { name: 'Mathematics I', credits: 4, grade: 'A+' },
          { name: 'Engineering Physics', credits: 4, grade: 'A' },
          { name: 'Programming in C', credits: 4, grade: 'O' },
          { name: 'Engineering Graphics', credits: 3, grade: 'B+' },
          { name: 'Physics Lab', credits: 2, grade: 'O' },
          { name: 'Programming Lab', credits: 2, grade: 'O' },
          { name: 'Professional English', credits: 1, grade: 'A+' }
        ]
      },
      {
        id: 'sem-2',
        name: 'Semester 2',
        credits: 21,
        sgpa: 9.14,
        subjects: [
          { name: 'Mathematics II', credits: 4, grade: 'A+' },
          { name: 'Engineering Chemistry', credits: 4, grade: 'O' },
          { name: 'Data Structures & Algorithms', credits: 4, grade: 'A+' },
          { name: 'Basic Electronics', credits: 3, grade: 'A' },
          { name: 'Chemistry Lab', credits: 2, grade: 'O' },
          { name: 'Data Structures Lab', credits: 2, grade: 'O' },
          { name: 'Environmental Science', credits: 2, grade: 'A' }
        ]
      }
    ],
    attendance: {
      totalClasses: 180,
      attendedClasses: 151
    },
    notes: [
      {
        id: 'note-1',
        title: 'Algorithms Midterm Cheat-Sheet',
        subject: 'Data Structures',
        content: 'Time Complexities:\n- Binary Search: O(log n)\n- Quick Sort: O(n log n) average, O(n^2) worst case\n- Merge Sort: O(n log n) all cases\n- Hash Table: O(1) average lookup.\n\nRecursion Relation for Merge Sort: T(n) = 2T(n/2) + O(n).',
        date: '2026-08-01'
      },
      {
        id: 'note-2',
        title: 'Web Portfolio Tech Ideas',
        subject: 'Web Technologies',
        content: '- Build an interactive student GPA Tracker.\n- Integrate local storage so recruiters see pre-populated stats.\n- Use Chart.js to make GPA trends look gorgeous.\n- Design with Glassmorphism styles (blur and fine borders).',
        date: '2026-08-03'
      },
      {
        id: 'note-3',
        title: 'Physics Wave Mechanics Equations',
        subject: 'Physics',
        content: 'Schrödinger Time-Independent Equation:\nψ" + (2m/hbar^2)(E - V)ψ = 0.\n\nNormalized Wavefunction condition:\n∫ |ψ|^2 dx = 1 (from -infinity to +infinity).',
        date: '2026-07-28'
      }
    ]
  };

  // State cache variable
  let state = null;

  // Local storage functions
  function loadState() {
    if (state) return state;
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        state = JSON.parse(stored);
        // Sync schema upgrades if database format changes in future
        state.profile = Object.assign({}, DEFAULT_DATA.profile, state.profile);
        state.settings = Object.assign({}, DEFAULT_DATA.settings, state.settings);
        state.attendance = Object.assign({}, DEFAULT_DATA.attendance, state.attendance);
        state.semesters = state.semesters || [];
        state.notes = state.notes || [];
      } else {
        state = JSON.parse(JSON.stringify(DEFAULT_DATA)); // Deep clone
        saveState();
      }
    } catch (e) {
      console.error('Error reading localStorage, initializing fallback state.', e);
      state = JSON.parse(JSON.stringify(DEFAULT_DATA));
    }
    return state;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      // Dispatch database update event for cross-module live updates
      window.dispatchEvent(new CustomEvent('databaseUpdated', { detail: state }));
    } catch (e) {
      console.error('Failed to write database to localStorage.', e);
    }
  }

  // Exposed API Methods
  const AppDB = {
    // Re-expose Grading Scale Definitions
    getGradingScaleOptions: function (scaleType) {
      return GRADING_SCALES[scaleType] || GRADING_SCALES['10-point'];
    },

    getGradePoints: function (grade, scaleType) {
      const scale = GRADING_SCALES[scaleType] || GRADING_SCALES['10-point'];
      const found = scale.find(g => g.grade.toUpperCase() === grade.toUpperCase());
      return found ? found.points : 0;
    },

    // Profile Methods
    getProfile: function () {
      return loadState().profile;
    },

    saveProfile: function (profileData) {
      const s = loadState();
      s.profile = Object.assign(s.profile, profileData);
      saveState();
    },

    // Settings Methods
    getSettings: function () {
      return loadState().settings;
    },

    saveSettings: function (settingsData) {
      const s = loadState();
      
      // If scale system changes, check if we need to adjust grades or notify user
      const scaleChanged = settingsData.gradingScale && settingsData.gradingScale !== s.settings.gradingScale;
      s.settings = Object.assign(s.settings, settingsData);
      
      if (scaleChanged) {
        // Automatically adapt mock semesters if user flips scale to keep dashboard pretty
        if (s.settings.gradingScale === '4.0-point') {
          s.semesters.forEach(sem => {
            sem.sgpa = Math.min(4.0, (sem.sgpa / 10) * 4.0 + 0.5); // Mock translation formula
            sem.subjects.forEach(sub => {
              if (sub.grade === 'O') sub.grade = 'A';
              else if (sub.grade === 'A+') sub.grade = 'A-';
              else if (sub.grade === 'A') sub.grade = 'B+';
              else if (sub.grade === 'B+') sub.grade = 'B';
              else if (sub.grade === 'B') sub.grade = 'B-';
              else if (sub.grade === 'C') sub.grade = 'C+';
              else if (sub.grade === 'P') sub.grade = 'C';
              else sub.grade = 'F';
            });
          });
        } else {
          // Changed back to 10-point
          s.semesters.forEach(sem => {
            sem.sgpa = Math.min(10.0, (sem.sgpa / 4.0) * 10 - 0.5); // Mock translation formula
            sem.subjects.forEach(sub => {
              if (sub.grade === 'A') sub.grade = 'O';
              else if (sub.grade === 'A-') sub.grade = 'A+';
              else if (sub.grade === 'B+') sub.grade = 'A';
              else if (sub.grade === 'B') sub.grade = 'B+';
              else if (sub.grade === 'B-') sub.grade = 'B';
              else if (sub.grade === 'C+') sub.grade = 'C';
              else if (sub.grade === 'C') sub.grade = 'P';
              else sub.grade = 'F';
            });
          });
        }
      }
      saveState();
    },

    // Semester / GPA Methods
    getSemesters: function () {
      return loadState().semesters;
    },

    saveSemester: function (semesterData) {
      const s = loadState();
      const index = s.semesters.findIndex(sem => sem.id === semesterData.id);
      
      if (index !== -1) {
        s.semesters[index] = semesterData;
      } else {
        s.semesters.push(semesterData);
      }
      saveState();
    },

    deleteSemester: function (id) {
      const s = loadState();
      s.semesters = s.semesters.filter(sem => sem.id !== id);
      saveState();
    },

    // CGPA Aggregation Calculator
    calculateCGPA: function () {
      const s = loadState();
      const semesters = s.semesters;
      if (semesters.length === 0) return 0;
      
      let totalWeightedSGPA = 0;
      let totalCredits = 0;
      
      semesters.forEach(sem => {
        const credits = parseFloat(sem.credits) || 0;
        const sgpa = parseFloat(sem.sgpa) || 0;
        totalWeightedSGPA += sgpa * credits;
        totalCredits += credits;
      });
      
      if (totalCredits === 0) return 0;
      return parseFloat((totalWeightedSGPA / totalCredits).toFixed(2));
    },

    getTotalCredits: function () {
      const s = loadState();
      return s.semesters.reduce((acc, sem) => acc + (parseFloat(sem.credits) || 0), 0);
    },

    // Attendance Methods
    getAttendance: function () {
      return loadState().attendance;
    },

    saveAttendance: function (attendanceData) {
      const s = loadState();
      s.attendance = Object.assign(s.attendance, attendanceData);
      saveState();
    },

    // Study Notes Methods
    getNotes: function () {
      return loadState().notes;
    },

    saveNote: function (noteData) {
      const s = loadState();
      const index = s.notes.findIndex(n => n.id === noteData.id);
      if (index !== -1) {
        s.notes[index] = noteData;
      } else {
        noteData.id = 'note-' + Date.now();
        noteData.date = new Date().toISOString().split('T')[0];
        s.notes.push(noteData);
      }
      saveState();
      return noteData;
    },

    deleteNote: function (id) {
      const s = loadState();
      s.notes = s.notes.filter(n => n.id !== id);
      saveState();
    },

    // Global Reset System
    resetAllData: function () {
      state = JSON.parse(JSON.stringify(DEFAULT_DATA));
      saveState();
    }
  };

  // Expose AppDB globally
  window.AppDB = AppDB;

})(window);
