/**
 * Settings Page Controller.
 * Handles student profile updates, configuration preferences, and system resets.
 */

document.addEventListener('DOMContentLoaded', () => {
  'use strict';

  if (!window.AppDB) {
    console.error('Database module not loaded!');
    return;
  }

  // State variable to cache profile avatar edits
  let selectedAvatarId = '';

  // DOM Elements - Profile Form
  const profileForm = document.getElementById('profile-form');
  const profileNameInput = document.getElementById('profile-name');
  const profileSemSelect = document.getElementById('profile-sem');
  const profileUnivInput = document.getElementById('profile-univ');
  const profileMajorInput = document.getElementById('profile-major');
  const avatarOptions = document.querySelectorAll('.avatar-option');

  // DOM Elements - System Config
  const settingScaleSelect = document.getElementById('setting-scale');
  const settingThresholdInput = document.getElementById('setting-threshold');
  const settingFormulaInput = document.getElementById('setting-formula');

  // DOM Elements - Modal & Reset
  const btnResetDb = document.getElementById('btn-reset-db');
  const resetModal = document.getElementById('reset-confirm-modal');
  const modalCloseBtn = document.getElementById('modal-close-btn');
  const resetCancelBtn = document.getElementById('reset-cancel-btn');
  const resetConfirmBtn = document.getElementById('reset-confirm-btn');

  // 1. Initialize Inputs with Cached Values
  initSettingsForm();

  // 2. Event Handlers: Avatar Picker Selection
  avatarOptions.forEach(opt => {
    // Inject the raw inline SVGs for preview matching
    const avatarId = opt.getAttribute('data-avatar-id');
    if (window.getAvatarPath) {
      opt.src = window.getAvatarPath(avatarId);
    }

    opt.addEventListener('click', () => {
      avatarOptions.forEach(o => o.classList.remove('selected'));
      opt.classList.add('selected');
      selectedAvatarId = avatarId;
    });
  });

  // 3. Event Handlers: Save Profile Form Submit
  if (profileForm) {
    profileForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const updatedProfile = {
        name: profileNameInput.value.trim(),
        currentSemester: profileSemSelect.value,
        university: profileUnivInput.value.trim(),
        major: profileMajorInput.value.trim(),
        avatar: selectedAvatarId
      };

      window.AppDB.saveProfile(updatedProfile);
      
      // Force refresh on header elements immediately
      if (window.updateGlobalProfileUI) {
        window.updateGlobalProfileUI();
      }

      if (window.showToast) {
        window.showToast('Profile information updated successfully!', 'success');
      }
    });
  }

  // 4. Event Handlers: Real-time System Settings Auto-Save
  const saveSystemConfig = () => {
    const thresholdVal = parseInt(settingThresholdInput.value, 10);
    
    // Bounds check on attendance threshold input
    if (isNaN(thresholdVal) || thresholdVal < 50 || thresholdVal > 100) {
      if (window.showToast) window.showToast('Please enter a valid attendance requirement percentage (50-100%)', 'warning');
      return;
    }

    const updatedSettings = {
      gradingScale: settingScaleSelect.value,
      attendanceThreshold: thresholdVal,
      cgpaFormula: settingFormulaInput.value.trim()
    };

    window.AppDB.saveSettings(updatedSettings);

    if (window.showToast) {
      window.showToast('System configuration preferences saved!', 'success');
    }
  };

  if (settingScaleSelect) settingScaleSelect.addEventListener('change', saveSystemConfig);
  if (settingThresholdInput) settingThresholdInput.addEventListener('change', saveSystemConfig);
  if (settingFormulaInput) settingFormulaInput.addEventListener('change', saveSystemConfig);

  // 5. Database Maintenance / Modal Handlers
  if (btnResetDb && resetModal) {
    btnResetDb.addEventListener('click', () => {
      resetModal.classList.add('active');
    });

    const hideModal = () => {
      resetModal.classList.remove('active');
    };

    modalCloseBtn.addEventListener('click', hideModal);
    resetCancelBtn.addEventListener('click', hideModal);

    // Hide if click background
    resetModal.addEventListener('click', (e) => {
      if (e.target === resetModal) hideModal();
    });

    // Execute Clear Database Action
    resetConfirmBtn.addEventListener('click', () => {
      window.AppDB.resetAllData();
      hideModal();

      if (window.showToast) {
        window.showToast('System memory cleared! Loading baseline profile...', 'error');
      }

      // Reload page to re-initialize defaults
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    });
  }

  /**
   * Reads settings state from LocalStorage and sets current values in inputs
   */
  function initSettingsForm() {
    const profile = window.AppDB.getProfile();
    const settings = window.AppDB.getSettings();

    // Populate profile inputs
    if (profileNameInput) profileNameInput.value = profile.name;
    if (profileSemSelect) profileSemSelect.value = profile.currentSemester;
    if (profileUnivInput) profileUnivInput.value = profile.university;
    if (profileMajorInput) profileMajorInput.value = profile.major;

    // Highlight current avatar selector option
    selectedAvatarId = profile.avatar;
    avatarOptions.forEach(opt => {
      if (opt.getAttribute('data-avatar-id') === selectedAvatarId) {
        opt.classList.add('selected');
      } else {
        opt.classList.remove('selected');
      }
    });

    // Populate system settings inputs
    if (settingScaleSelect) settingScaleSelect.value = settings.gradingScale;
    if (settingThresholdInput) settingThresholdInput.value = settings.attendanceThreshold;
    if (settingFormulaInput) settingFormulaInput.value = settings.cgpaFormula;
  }
});
