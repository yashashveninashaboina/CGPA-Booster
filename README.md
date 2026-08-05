# CGPA Booster Workspace

A modern, responsive student academic portal built from scratch using pure client-side web technologies (HTML5, CSS3, ES6 JavaScript). This application helps college students calculate SGPAs and cumulative CGPAs, predict target academic goals, evaluate minimum exam grades, track attendance standing, convert index systems, and manage study locker notes.

---

## 🌟 Project Features

1. **Responsive Interactive Dashboard**:
   - Live calculations for overall CGPA, earned credits, attendance rates, and logged notes.
   - Interactive line graphs charting GPA progress across semesters.
   - Grade distribution doughnut charts demonstrating target letter ratios.
   - Radial progress wheel showing attendance qualifications.
   - Pre-populated portfolio mock data on first load for immediate demonstration.

2. **SGPA Calculator**:
   - Add/Remove courses dynamically.
   - Select credits and letter grades to calculate real-time SGPA scores.
   - Save completed semesters directly to the student profile.

3. **CGPA Calculator**:
   - Displays all logged semesters with deletion actions.
   - Manual sandbox calculation section to test future scenarios without profile updates.
   - Single-click synchronization to save CGPA value to the main dashboard.

4. **Target CGPA Predictor**:
   - Input your graduation goal and remaining credits.
   - The planner solves for the required future SGPA average needed.
   - Adaptive status card styling: green (safe), amber (tough), and red (impossible).

5. **Grade Predictor**:
   - Solves for the minimum exam marks percentage required in final assessments to secure desired course letter grades.
   - Automatically adapts weightage portions (e.g. 40% internal vs 60% external finals).

6. **Attendance Requirement Tracker**:
   - Input attended and total classes held.
   - Returns your current rate and evaluates:
     - If below threshold (e.g. 75%): Number of consecutive classes you must attend to qualify for exams.
     - If above threshold: Number of consecutive classes you can afford to skip without falling below limits.
   - Logs metrics directly back to dashboard analytics.

7. **CGPA & Percentage Translator**:
   - Instantly translates values using custom university equations.
   - Automatically inverts equations (e.g., handles both forward multiplication and backward division).

8. **Study Locker & Notes Manager**:
   - Filter, search, create, edit, and delete notes.
   - Preconfigured previous year university question papers locker.
   - Interactive exam paper previews and simulated TXT question paper downloads generated dynamically using text blobs.

9. **Academic System Settings**:
   - Switch between **10.0 Standard Scale** and **4.0 US Scale** (all logged data automatically converts on system changes).
   - Custom percentage conversion equations (e.g. `CGPA * 9.5` or `(CGPA - 0.75) * 10`).
   - Profile editor: upload name, university, major, semester, and select preconfigured SVG avatars.
   - Global database reset modal with warning prompts.

---

## 🛠️ Technology Stack

- **Structure**: HTML5 (semantic layout structure)
- **Styling**: CSS3 (custom CSS variables, responsive Grid/Flexbox layouts, glassmorphism filters, keyframe transitions, and custom scrollbars)
- **Programming**: JavaScript ES6 (client-side MVC structure, event delegates, dynamic element generators, safe mathematical parsers, and browser Local Storage APIs)
- **Visuals**: Chart.js (responsive Canvas charts configuration)
- **Icons & Graphics**: Pure inline SVGs (custom gradients, logo structures, and scalable avatars; zero network dependency)

---

## 🚀 Getting Started

No installation, build steps, server environment, or database setup are required. All features operate entirely client-side.

### Local Execution:
1. Clone the repository to your local workspace:
   ```bash
   git clone https://github.com/yourusername/cgpa-booster.git
   ```
2. Navigate to the project directory:
   ```bash
   cd cgpa-booster
   ```
3. Open `index.html` directly in any web browser (`Chrome`, `Firefox`, `Safari`, `Edge`):
   - Simply double-click the file, or drag-and-drop it into the browser window.
   - Alternatively, you can run a simple developer server to preview the dashboard:
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Or using Node.js (http-server package)
     npx http-server .
     ```
4. Access the portal workspace at `http://localhost:8000` (if using a local server).

---

## 📂 Project Directory Structure

```text
cgpa-booster/
│
├── index.html            # Landing / Home Page
├── README.md             # Project Documentation
│
├── pages/
│   ├── dashboard.html    # Academic Dashboard & Visualization portal
│   ├── calculators.html  # Calculators (SGPA, CGPA, Predictors, Attendance, Converter)
│   ├── resources.html    # Study Notes & simulated question papers locker
│   ├── settings.html     # Grading scale & profile workspace configuration
│   ├── about.html        # App technical details & Developer Bio
│   └── contact.html      # Message submission feedback portal
│
├── css/
│   └── style.css         # Unified Design System stylesheet
│
└── js/
    ├── db.js             # Central Data Layer & LocalStorage State controller
    ├── main.js           # Shared utilities (themes, hamburger, global profile)
    ├── dashboard.js      # Dashboard charts and stats compiler
    ├── calculators.js    # 6 Calculators core logics
    └── resources.js      # Notes locker & Papers download triggers
```

---

## 🎯 Resume Readiness

Add these high-impact, ATS-friendly bullet points to your resume under your Technical Projects section:

- **Developed a fully responsive Student Academic Portal** from scratch using HTML5, CSS3, and ES6 JavaScript, facilitating GPA tracking and attendance analysis for university students.
- **Implemented a dynamic calculations engine** supporting custom grading scales (10.0/4.0 scales) and predictive algorithms that determine future SGPA requirements and exam-grade goals.
- **Engineered data visualization features** using Chart.js to render real-time interactive performance charts, illustrating GPA trends and category distributions based on state cached via client-side Local Storage.
- **Optimized UI performance and load times** by designing custom inline SVGs and crafting modular, reusable CSS using a glassmorphic design language, ensuring seamless experiences across mobile, tablet, and desktop devices.

---

## 🔮 Future Enhancements

- **PDF Exporter**: Add support for rendering and exporting semester transcripts directly to PDF.
- **Subject Syllabus Locker**: Integrate database categories matching branch syllabus requirements.
- **Study Timer**: Build a Pomodoro focus timer inside the Study locker to track note sessions.

---

## Notes
This project is a client-side academic portal built using HTML5, CSS3, and JavaScript.
All features run entirely in the browser, with no server-side dependencies.

