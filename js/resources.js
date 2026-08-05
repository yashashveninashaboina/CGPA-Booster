/**
 * Resources Controller.
 * Manages study notes (creating, searching, editing, and deleting)
 * and simulated previous year question paper preview and text-file downloads.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  if (!window.AppDB) {
    console.error('Database module missing!');
    return;
  }

  // ----------------------------------------------------
  // SUB-TAB CONTROLLER
  // ----------------------------------------------------
  const tabs = document.querySelectorAll('.calc-tab');
  const views = document.querySelectorAll('.calc-view');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      // Check if clicking inside resources sub-tabs
      const targetId = tab.getAttribute('data-tab-target');
      if (targetId === 'notes-view' || targetId === 'papers-view') {
        tabs.forEach(t => {
          if (t.getAttribute('data-tab-target') === 'notes-view' || t.getAttribute('data-tab-target') === 'papers-view') {
            t.classList.remove('active');
          }
        });
        views.forEach(v => {
          if (v.id === 'notes-view' || v.id === 'papers-view') {
            v.classList.remove('active');
          }
        });

        tab.classList.add('active');
        const targetView = document.getElementById(targetId);
        if (targetView) targetView.classList.add('active');
      }
    });
  });

  // ----------------------------------------------------
  // STUDY NOTES LOGIC
  // ----------------------------------------------------
  const notesGrid = document.getElementById('notes-grid-container');
  const searchInput = document.getElementById('notes-search-input');
  const categorySelect = document.getElementById('notes-category-select');
  const btnCreateNote = document.getElementById('btn-create-note');
  
  // Note Modal Elements
  const noteModal = document.getElementById('note-modal');
  const noteForm = document.getElementById('note-form');
  const noteModalTitle = document.getElementById('note-modal-title');
  const noteIdHidden = document.getElementById('note-id-hidden');
  const noteTitleInput = document.getElementById('note-title-input');
  const noteSubjectInput = document.getElementById('note-subject-input');
  const noteContentInput = document.getElementById('note-content-input');
  const noteCancelBtn = document.getElementById('note-modal-cancel');
  const noteCloseX = document.getElementById('note-modal-close-x');

  // Initialize notes list
  renderNotesGrid();

  // Search note filters
  if (searchInput) searchInput.addEventListener('input', filterNotes);
  if (categorySelect) categorySelect.addEventListener('change', filterNotes);

  function filterNotes() {
    const keyword = searchInput.value.toLowerCase().trim();
    const category = categorySelect.value;
    renderNotesGrid(keyword, category);
  }

  function renderNotesGrid(keyword = '', category = '') {
    if (!notesGrid) return;
    notesGrid.innerHTML = '';

    const notes = window.AppDB.getNotes();
    
    // Filter matching notes
    const filtered = notes.filter(note => {
      const matchCategory = category === '' || note.subject.toLowerCase() === category.toLowerCase();
      const matchKeyword = keyword === '' || 
                           note.title.toLowerCase().includes(keyword) || 
                           note.content.toLowerCase().includes(keyword) ||
                           note.subject.toLowerCase().includes(keyword);
      return matchCategory && matchKeyword;
    });

    if (filtered.length === 0) {
      notesGrid.innerHTML = `
        <div style="grid-column: 1 / -1; text-align: center; padding: 3rem 0; color: var(--text-secondary);">
          <p style="font-size: 1.1rem; font-weight: 600;">No study notes found.</p>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem;">Try adjusting search terms or write a new note!</p>
        </div>
      `;
      return;
    }

    filtered.forEach(note => {
      const card = document.createElement('div');
      card.className = 'glass-card note-card';
      
      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:0.75rem;">
          <span style="font-size:0.7rem; font-weight:700; color:var(--color-primary); text-transform:uppercase; background-color:var(--color-primary-glow); padding:0.2rem 0.5rem; border-radius:12px; border: 1px solid var(--border-color-active);">
            ${note.subject}
          </span>
          <span class="note-date">${note.date}</span>
        </div>
        <h4 style="font-size:1.15rem; margin-bottom:0.75rem; font-weight:700;">${note.title}</h4>
        <div class="note-body">${note.content}</div>
        <div class="note-footer">
          <span style="font-size:0.7rem; color:var(--text-muted);">ID: ${note.id.substring(5,10)}...</span>
          <div class="note-actions">
            <button class="remove-row-btn" data-edit-id="${note.id}" style="color:var(--color-primary);" title="Edit Note">
              <svg viewBox="0 0 24 24" style="width:16px;height:16px;"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
            </button>
            <button class="remove-row-btn" data-delete-id="${note.id}" style="color:var(--color-danger);" title="Delete Note">
              <svg viewBox="0 0 24 24" style="width:16px;height:16px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
            </button>
          </div>
        </div>
      `;

      // Bind actions listeners
      card.querySelector(`[data-edit-id="${note.id}"]`).addEventListener('click', () => {
        openNoteModal(note);
      });

      card.querySelector(`[data-delete-id="${note.id}"]`).addEventListener('click', () => {
        if (confirm(`Are you sure you want to delete the note "${note.title}"?`)) {
          window.AppDB.deleteNote(note.id);
          renderNotesGrid(searchInput.value.toLowerCase().trim(), categorySelect.value);
          if (window.showToast) window.showToast('Study note deleted.', 'error');
        }
      });

      notesGrid.appendChild(card);
    });
  }

  // Modal event hooks
  if (btnCreateNote) {
    btnCreateNote.addEventListener('click', () => {
      openNoteModal();
    });
  }

  const hideNoteModal = () => {
    noteModal.classList.remove('active');
  };

  if (noteCloseX) noteCloseX.addEventListener('click', hideNoteModal);
  if (noteCancelBtn) noteCancelBtn.addEventListener('click', hideNoteModal);
  
  if (noteModal) {
    noteModal.addEventListener('click', (e) => {
      if (e.target === noteModal) hideNoteModal();
    });
  }

  function openNoteModal(note = null) {
    if (!noteModal) return;
    
    if (note) {
      noteModalTitle.textContent = 'Edit Study Note';
      noteIdHidden.value = note.id;
      noteTitleInput.value = note.title;
      noteSubjectInput.value = note.subject;
      noteContentInput.value = note.content;
    } else {
      noteModalTitle.textContent = 'Create New Study Note';
      noteIdHidden.value = '';
      noteTitleInput.value = '';
      noteSubjectInput.value = categorySelect.value || ''; // Prefill selected filter if any
      noteContentInput.value = '';
    }

    noteModal.classList.add('active');
  }

  // Submit note form handler
  if (noteForm) {
    noteForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const noteData = {
        title: noteTitleInput.value.trim(),
        subject: noteSubjectInput.value.trim(),
        content: noteContentInput.value.trim()
      };

      const hiddenId = noteIdHidden.value;
      if (hiddenId) {
        noteData.id = hiddenId;
      }

      window.AppDB.saveNote(noteData);
      hideNoteModal();
      
      // Refresh list
      filterNotes();

      if (window.showToast) {
        window.showToast(hiddenId ? 'Note changes saved!' : 'Study note logged to locker!', 'success');
      }
    });
  }


  // ----------------------------------------------------
  // PREVIOUS QUESTION PAPERS LOCKER LOGIC
  // ----------------------------------------------------
  const paperBranchSelect = document.getElementById('paper-branch-select');
  const paperSemSelect = document.getElementById('paper-sem-select');
  const papersGrid = document.getElementById('papers-grid-container');

  // Preview Modal Elements
  const previewModal = document.getElementById('paper-preview-modal');
  const previewTitle = document.getElementById('preview-modal-title');
  const previewBody = document.getElementById('preview-modal-body');
  const previewCloseX = document.getElementById('preview-modal-close-x');
  const previewCloseBtn = document.getElementById('preview-modal-close-btn');
  const previewDownloadBtn = document.getElementById('preview-modal-download-btn');

  let activePaperForAction = null;

  // Mock Question Papers Database
  const PAPERS_DB = [
    { id: 'p1', code: 'CS-101', subject: 'Programming in C', branch: 'cse', sem: 1, year: 'Dec 2025' },
    { id: 'p2', code: 'MA-101', subject: 'Mathematics I', branch: 'cse', sem: 1, year: 'Dec 2025' },
    { id: 'p3', code: 'PH-101', subject: 'Engineering Physics', branch: 'cse', sem: 1, year: 'Dec 2025' },
    { id: 'p4', code: 'CS-201', subject: 'Data Structures & Algorithms', branch: 'cse', sem: 2, year: 'May 2026' },
    { id: 'p5', code: 'MA-102', subject: 'Mathematics II', branch: 'cse', sem: 2, year: 'May 2026' },
    { id: 'p6', code: 'CS-301', subject: 'Discrete Structures', branch: 'cse', sem: 3, year: 'Dec 2026' },
    { id: 'p7', code: 'CS-302', subject: 'Object Oriented Programming', branch: 'cse', sem: 3, year: 'Dec 2026' },
    { id: 'p8', code: 'EC-101', subject: 'Basic Electronics', branch: 'ece', sem: 1, year: 'Dec 2025' },
    { id: 'p9', code: 'MA-101-E', subject: 'Mathematics I', branch: 'ece', sem: 1, year: 'Dec 2025' },
    { id: 'p10', code: 'EC-201', subject: 'Network Analysis & Synthesis', branch: 'ece', sem: 2, year: 'May 2026' },
    { id: 'p11', code: 'ME-102', subject: 'Engineering Graphics', branch: 'me', sem: 1, year: 'Dec 2025' },
    { id: 'p12', code: 'ME-201', subject: 'Applied Mechanics', branch: 'me', sem: 2, year: 'May 2026' }
  ];

  // Initialize papers list
  renderPapersList();

  if (paperBranchSelect) paperBranchSelect.addEventListener('change', renderPapersList);
  if (paperSemSelect) paperSemSelect.addEventListener('change', renderPapersList);

  function renderPapersList() {
    if (!papersGrid) return;
    papersGrid.innerHTML = '';

    const branch = paperBranchSelect.value;
    const semFilter = paperSemSelect.value;

    const filtered = PAPERS_DB.filter(p => {
      const matchBranch = p.branch === branch;
      const matchSem = semFilter === 'all' || p.sem === parseInt(semFilter, 10);
      return matchBranch && matchSem;
    });

    if (filtered.length === 0) {
      papersGrid.innerHTML = `
        <div style="text-align: center; padding: 3rem 0; color: var(--text-secondary);">
          <p style="font-size: 1.1rem; font-weight: 600;">No papers cataloged for this selection.</p>
          <p style="font-size: 0.85rem; color: var(--text-muted); margin-top: 0.25rem;">Try choosing another semester or branch filter option.</p>
        </div>
      `;
      return;
    }

    filtered.forEach(p => {
      const item = document.createElement('div');
      item.className = 'paper-item';
      
      item.innerHTML = `
        <div class="paper-info">
          <span class="paper-subject">${p.subject}</span>
          <div class="paper-meta">
            <span style="font-weight:600;">Code: ${p.code}</span>
            <span>Sem ${p.sem} &bull; ${p.year}</span>
          </div>
        </div>
        <div style="display:flex; gap: 0.5rem;">
          <button class="btn btn-secondary btn-sm btn-preview-paper" data-id="${p.id}" title="Preview Exam Paper">
            <svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:currentColor;"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
            Preview
          </button>
          <button class="btn btn-accent btn-sm btn-download-paper" data-id="${p.id}" title="Download PDF Copy">
            <svg viewBox="0 0 24 24" style="width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2.5;"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download
          </button>
        </div>
      `;

      // Bind Preview
      item.querySelector('.btn-preview-paper').addEventListener('click', () => {
        openPaperPreview(p);
      });

      // Bind Download
      item.querySelector('.btn-download-paper').addEventListener('click', () => {
        downloadSimulatedPaper(p);
      });

      papersGrid.appendChild(item);
    });
  }

  // Preview Modal actions binding
  const hidePreviewModal = () => {
    previewModal.classList.remove('active');
    activePaperForAction = null;
  };

  if (previewCloseX) previewCloseX.addEventListener('click', hidePreviewModal);
  if (previewCloseBtn) previewCloseBtn.addEventListener('click', hidePreviewModal);
  if (previewModal) {
    previewModal.addEventListener('click', (e) => {
      if (e.target === previewModal) hidePreviewModal();
    });
  }

  if (previewDownloadBtn) {
    previewDownloadBtn.addEventListener('click', () => {
      if (activePaperForAction) {
        downloadSimulatedPaper(activePaperForAction);
      }
    });
  }

  function openPaperPreview(paper) {
    if (!previewModal || !previewBody) return;
    
    activePaperForAction = paper;
    previewTitle.textContent = `${paper.code}: Exam Paper Preview`;

    // Injected simulated HTML exam paper representation
    previewBody.innerHTML = `
      <div style="text-align: center; border-bottom: 2px double var(--border-color); padding-bottom: 1rem; margin-bottom: 1.5rem;">
        <h4 style="font-family: var(--font-heading); font-size: 1.25rem; font-weight: 800; text-transform: uppercase;">Apex Institute of Technology</h4>
        <p style="font-size: 0.85rem; font-weight:600; text-transform: uppercase; color: var(--text-secondary); margin-top: 0.25rem;">End Semester Evaluation &mdash; ${paper.year}</p>
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted); font-weight: 600; margin-top: 0.75rem;">
          <span>Subject: ${paper.subject}</span>
          <span>Course Code: ${paper.code}</span>
        </div>
        <div style="display: flex; justify-content: space-between; font-size: 0.8rem; color: var(--text-muted); font-weight: 600; margin-top: 0.25rem;">
          <span>Duration: 3 Hours</span>
          <span>Max Marks: 100</span>
        </div>
      </div>
      
      <div>
        <h5 style="font-size: 1rem; border-bottom: 1px dashed var(--border-color); padding-bottom: 0.25rem; margin-bottom: 0.75rem; color: var(--color-primary);">SECTION A &mdash; Short Questions (5 &times; 4 = 20 Marks)</h5>
        <ul style="list-style-type: decimal; padding-left: 1.2rem; font-size: 0.85rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.5rem;">
          <li>Define the term "${paper.subject}" and state its fundamental properties.</li>
          <li>Outline the standard algorithmic components or mathematical systems associated with ${paper.code}.</li>
          <li>Differentiate between the static constraints and dynamic parameters of this evaluation domain.</li>
          <li>Draw a simple conceptual block schematic representation for ${paper.subject}.</li>
          <li>State the prominent industry constraints encountered in ${paper.subject} processes.</li>
        </ul>

        <h5 style="font-size: 1rem; border-bottom: 1px dashed var(--border-color); padding-bottom: 0.25rem; margin-bottom: 0.75rem; color: var(--color-primary);">SECTION B &mdash; Long Questions (4 &times; 20 = 80 Marks)</h5>
        <ul style="list-style-type: decimal; padding-left: 1.2rem; font-size: 0.85rem; color: var(--text-secondary); display: flex; flex-direction: column; gap: 0.75rem;">
          <li>Explain in elaborate detail the underlying design, execution paradigms, and practical applications of ${paper.subject}.</li>
          <li>Develop a mathematically clean solution to evaluate performance optimization parameters of ${paper.code} models.</li>
          <li>Discuss the historical milestones, current best practices, and future technology trends relating to ${paper.subject}.</li>
          <li>Formulate a comprehensive optimization script or schema to improve constraints related to ${paper.code}.</li>
        </ul>
      </div>
    `;

    previewModal.classList.add('active');
  }

  function downloadSimulatedPaper(paper) {
    if (window.showToast) {
      window.showToast(`Generating file download for ${paper.code}...`, 'success');
    }

    const content = `========================================================================
                      APEX INSTITUTE OF TECHNOLOGY
             END SEMESTER EXAMINATION PREVIEW - ${paper.year.toUpperCase()}
                      Course Code: ${paper.code}
                     Subject: ${paper.subject}
             Maximum Marks: 100 | Duration: 3 Hours
========================================================================

INSTRUCTIONS:
1. Ensure all answers are structured cleanly.
2. Read all equations and specifications thoroughly.

------------------------------------------------------------------------
SECTION A: Short Questions (Answer ALL questions. 5 x 4 = 20 Marks)
------------------------------------------------------------------------
1. Define the term "${paper.subject}" and state its fundamental properties.
2. Outline the standard algorithmic components or mathematical systems associated with ${paper.code}.
3. Differentiate between the static constraints and dynamic parameters of this evaluation domain.
4. Draw a simple conceptual block schematic representation for ${paper.subject}.
5. State the prominent industry constraints encountered in ${paper.subject} processes.

------------------------------------------------------------------------
SECTION B: Long Questions (Answer ANY FOUR questions. 4 x 20 = 80 Marks)
------------------------------------------------------------------------
6. Explain in elaborate detail the underlying design, execution paradigms, and practical applications of ${paper.subject}.
7. Develop a mathematically clean solution to evaluate performance optimization parameters of ${paper.code} models.
8. Discuss the historical milestones, current best practices, and future technology trends relating to ${paper.subject}.
9. Formulate a comprehensive optimization script or schema to improve constraints related to ${paper.code}.

========================================================================
                      [END OF EXAMINATION PAPER]
========================================================================`;

    // Create a downloadable text blob
    try {
      const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${paper.code}_${paper.year.replace(/\s+/g, '_')}_ExamPaper.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch(e) {
      console.error('Failed to trigger local file generation.', e);
      if (window.showToast) window.showToast('Download generation failed.', 'error');
    }
  }

});
