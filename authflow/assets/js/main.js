/**
 * AuthFlow — main.js
 * ==================
 * Responsabilités :
 *  - Basculement Login ↔ Register
 *  - Validation des formulaires (client-side)
 *  - Retour utilisateur (errors, loading, toast)
 *  - Affichage/masquage mot de passe
 *  - Indicateur de force du mot de passe
 *  - Préparation envoi AJAX (prêt pour backend PHP/autre)
 */

'use strict';

/* ══════════════════════════════════════════════
   SÉLECTEURS
   ══════════════════════════════════════════════ */
const container    = document.getElementById('authContainer');
const registerBtn  = document.querySelector('.register-btn');
const loginBtn     = document.querySelector('.login-btn');
const loginForm    = document.getElementById('loginForm');
const registerForm = document.getElementById('registerForm');

/* ══════════════════════════════════════════════
   1. BASCULEMENT LOGIN ↔ REGISTER
   ══════════════════════════════════════════════ */

/**
 * Active le mode "inscription" (panneau violet à gauche)
 */
function showRegister() {
  container.classList.add('active');
  // Accessibilité : mettre le focus sur le premier champ
  setTimeout(() => {
    const firstInput = registerForm.querySelector('input');
    if (firstInput) firstInput.focus();
  }, 1300); // après la fin de l'animation
}

/**
 * Active le mode "connexion" (panneau violet à droite)
 */
function showLogin() {
  container.classList.remove('active');
  setTimeout(() => {
    const firstInput = loginForm.querySelector('input');
    if (firstInput) firstInput.focus();
  }, 1300);
}

registerBtn?.addEventListener('click', showRegister);
loginBtn?.addEventListener('click', showLogin);

/* ══════════════════════════════════════════════
   2. AFFICHAGE / MASQUAGE MOT DE PASSE
   ══════════════════════════════════════════════ */
document.querySelectorAll('.toggle-pwd').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const input    = document.getElementById(targetId);
    const icon     = btn.querySelector('i');

    if (!input) return;

    if (input.type === 'password') {
      input.type = 'text';
      icon.classList.replace('bxs-hide', 'bxs-show');
      btn.setAttribute('aria-label', 'Masquer le mot de passe');
    } else {
      input.type = 'password';
      icon.classList.replace('bxs-show', 'bxs-hide');
      btn.setAttribute('aria-label', 'Afficher le mot de passe');
    }
  });
});

/* ══════════════════════════════════════════════
   3. INDICATEUR DE FORCE DU MOT DE PASSE
   ══════════════════════════════════════════════ */
const regPassword     = document.getElementById('regPassword');
const passwordStrength = document.getElementById('passwordStrength');
const strengthFill    = document.getElementById('strengthFill');
const strengthLabel   = document.getElementById('strengthLabel');

/** Retourne un score de 0 à 4 selon la complexité */
function getPasswordStrength(pwd) {
  let score = 0;
  if (pwd.length >= 8)                        score++;
  if (pwd.length >= 12)                       score++;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score++;
  if (/\d/.test(pwd))                         score++;
  if (/[^A-Za-z0-9]/.test(pwd))              score++;
  return Math.min(score, 4);
}

const STRENGTH_MAP = {
  0: { cls: '',       label: '' },
  1: { cls: 'weak',   label: 'Faible' },
  2: { cls: 'fair',   label: 'Moyen' },
  3: { cls: 'good',   label: 'Bon' },
  4: { cls: 'strong', label: 'Excellent' },
};

regPassword?.addEventListener('input', () => {
  const pwd   = regPassword.value;
  const score = pwd.length > 0 ? getPasswordStrength(pwd) : 0;
  const info  = STRENGTH_MAP[score];

  passwordStrength.classList.toggle('visible', pwd.length > 0);

  // Supprimer toutes les classes de force puis ajouter la bonne
  strengthFill.className = 'strength-fill';
  if (info.cls) strengthFill.classList.add(info.cls);
  strengthLabel.textContent = info.label;
});

/* ══════════════════════════════════════════════
   4. VALIDATION FORMULAIRES
   ══════════════════════════════════════════════ */

/**
 * Affiche un message d'erreur sous un champ
 * @param {HTMLInputElement} input
 * @param {string} message
 */
function showError(input, message) {
  const group    = input.closest('.input-group') || input.closest('.terms-group');
  const errorEl  = group?.querySelector('.error-msg');
  const inputBox = input.closest('.input-box');

  input.classList.add('is-invalid');
  input.classList.remove('is-valid');

  if (errorEl) errorEl.textContent = message;
  // Micro-animation de shake
  inputBox?.classList.add('shake');
  setTimeout(() => inputBox?.classList.remove('shake'), 400);
}

/**
 * Marque un champ comme valide
 * @param {HTMLInputElement} input
 */
function showSuccess(input) {
  const group   = input.closest('.input-group') || input.closest('.terms-group');
  const errorEl = group?.querySelector('.error-msg');

  input.classList.remove('is-invalid');
  input.classList.add('is-valid');
  if (errorEl) errorEl.textContent = '';
}

/**
 * Réinitialise l'état visuel d'un champ
 * @param {HTMLInputElement} input
 */
function resetField(input) {
  input.classList.remove('is-invalid', 'is-valid');
  const group   = input.closest('.input-group') || input.closest('.terms-group');
  const errorEl = group?.querySelector('.error-msg');
  if (errorEl) errorEl.textContent = '';
}

/* ── Règles de validation ── */
const validators = {
  username(value) {
    if (!value.trim())             return 'Le nom d\'utilisateur est requis.';
    if (value.trim().length < 3)   return 'Minimum 3 caractères.';
    if (value.trim().length > 50)  return 'Maximum 50 caractères.';
    if (!/^[a-zA-Z0-9_.-]+$/.test(value.trim()))
      return 'Caractères autorisés : lettres, chiffres, _ . -';
    return null;
  },
  email(value) {
    if (!value.trim())  return 'L\'adresse e-mail est requise.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))
      return 'Adresse e-mail invalide.';
    return null;
  },
  loginPassword(value) {
    if (!value) return 'Le mot de passe est requis.';
    if (value.length < 6) return 'Minimum 6 caractères.';
    return null;
  },
  registerPassword(value) {
    if (!value)         return 'Le mot de passe est requis.';
    if (value.length < 8) return 'Minimum 8 caractères.';
    return null;
  },
  confirmPassword(value, pwdValue) {
    if (!value)          return 'Veuillez confirmer votre mot de passe.';
    if (value !== pwdValue) return 'Les mots de passe ne correspondent pas.';
    return null;
  },
};

/* ── Validation du formulaire de connexion ── */
function validateLogin() {
  let isValid = true;

  const username = document.getElementById('loginUsername');
  const password = document.getElementById('loginPassword');

  const usernameErr = validators.username(username.value);
  if (usernameErr) { showError(username, usernameErr); isValid = false; }
  else               showSuccess(username);

  const passwordErr = validators.loginPassword(password.value);
  if (passwordErr) { showError(password, passwordErr); isValid = false; }
  else               showSuccess(password);

  return isValid;
}

/* ── Validation du formulaire d'inscription ── */
function validateRegister() {
  let isValid = true;

  const username  = document.getElementById('regUsername');
  const email     = document.getElementById('regEmail');
  const password  = document.getElementById('regPassword');
  const confirm   = document.getElementById('regConfirmPassword');
  const terms     = document.getElementById('acceptTerms');

  // Username
  const unErr = validators.username(username.value);
  if (unErr) { showError(username, unErr); isValid = false; }
  else          showSuccess(username);

  // Email
  const emailErr = validators.email(email.value);
  if (emailErr) { showError(email, emailErr); isValid = false; }
  else             showSuccess(email);

  // Password
  const pwdErr = validators.registerPassword(password.value);
  if (pwdErr) { showError(password, pwdErr); isValid = false; }
  else           showSuccess(password);

  // Confirmation
  const confErr = validators.confirmPassword(confirm.value, password.value);
  if (confErr) { showError(confirm, confErr); isValid = false; }
  else            showSuccess(confirm);

  // CGU
  if (!terms.checked) {
    showError(terms, 'Vous devez accepter les CGU pour continuer.');
    isValid = false;
  } else {
    resetField(terms);
  }

  return isValid;
}

/* ══════════════════════════════════════════════
   5. TOAST (notification utilisateur)
   ══════════════════════════════════════════════ */

/**
 * Affiche une notification toast
 * @param {HTMLElement} toastEl
 * @param {'success'|'error'} type
 * @param {string} message
 * @param {number} [duration=4000]
 */
function showToast(toastEl, type, message, duration = 4000) {
  toastEl.className     = `toast ${type} show`;
  toastEl.textContent   = message;

  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => {
    toastEl.classList.remove('show');
  }, duration);
}

/* ══════════════════════════════════════════════
   6. GESTION DES SOUMISSIONS DE FORMULAIRE
   ══════════════════════════════════════════════ */

/**
 * Simule un appel API — à remplacer par fetch() vers ton backend
 * @param {string} endpoint  URL de l'API
 * @param {Object} data      Données à envoyer
 * @returns {Promise<{success: boolean, message: string}>}
 */
async function callAPI(endpoint, data) {
  // ── SIMULATION (2 secondes) ──
  // Remplace ce bloc par :
  //   const res = await fetch(endpoint, {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
  //     body: JSON.stringify(data)
  //   });
  //   return res.json();
  return new Promise(resolve => {
    setTimeout(() => {
      resolve({ success: true, message: 'Opération réussie !' });
    }, 1800);
  });
}

/* ── Formulaire de connexion ── */
loginForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!validateLogin()) return;

  const submitBtn = document.getElementById('loginSubmit');
  const toast     = document.getElementById('loginToast');

  // État loading
  submitBtn.classList.add('loading');
  submitBtn.disabled = true;

  try {
    const result = await callAPI('auth/login.php', {
      username: document.getElementById('loginUsername').value.trim(),
      password: document.getElementById('loginPassword').value,
      remember: document.getElementById('rememberMe').checked,
    });

    if (result.success) {
      showToast(toast, 'success', '✅ Connexion réussie ! Redirection...');
      // Redirection après succès :
      // window.location.href = '/dashboard.php';
    } else {
      showToast(toast, 'error', result.message || 'Identifiants incorrects.');
    }
  } catch {
    showToast(toast, 'error', 'Erreur réseau. Veuillez réessayer.');
  } finally {
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
  }
});

/* ── Formulaire d'inscription ── */
registerForm?.addEventListener('submit', async (e) => {
  e.preventDefault();

  if (!validateRegister()) return;

  const submitBtn = document.getElementById('registerSubmit');
  const toast     = document.getElementById('registerToast');

  submitBtn.classList.add('loading');
  submitBtn.disabled = true;

  try {
    const result = await callAPI('auth/register.php', {
      username: document.getElementById('regUsername').value.trim(),
      email:    document.getElementById('regEmail').value.trim(),
      password: document.getElementById('regPassword').value,
    });

    if (result.success) {
      showToast(toast, 'success', '🎉 Compte créé avec succès ! Bienvenue !');
      registerForm.reset();
      // Réinitialiser les états visuels
      registerForm.querySelectorAll('input').forEach(resetField);
      passwordStrength?.classList.remove('visible');
      // Basculer vers le login après 2s
      setTimeout(showLogin, 2200);
    } else {
      showToast(toast, 'error', result.message || 'Erreur lors de l\'inscription.');
    }
  } catch {
    showToast(toast, 'error', 'Erreur réseau. Veuillez réessayer.');
  } finally {
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
  }
});

/* ══════════════════════════════════════════════
   7. VALIDATION EN TEMPS RÉEL (blur)
   ══════════════════════════════════════════════ */

// Connexion — validation au blur
document.getElementById('loginUsername')?.addEventListener('blur', function () {
  const err = validators.username(this.value);
  err ? showError(this, err) : showSuccess(this);
});
document.getElementById('loginPassword')?.addEventListener('blur', function () {
  const err = validators.loginPassword(this.value);
  err ? showError(this, err) : showSuccess(this);
});

// Inscription — validation au blur
document.getElementById('regUsername')?.addEventListener('blur', function () {
  const err = validators.username(this.value);
  err ? showError(this, err) : showSuccess(this);
});
document.getElementById('regEmail')?.addEventListener('blur', function () {
  const err = validators.email(this.value);
  err ? showError(this, err) : showSuccess(this);
});
document.getElementById('regPassword')?.addEventListener('blur', function () {
  const err = validators.registerPassword(this.value);
  err ? showError(this, err) : showSuccess(this);
});
document.getElementById('regConfirmPassword')?.addEventListener('blur', function () {
  const pwd = document.getElementById('regPassword')?.value || '';
  const err = validators.confirmPassword(this.value, pwd);
  err ? showError(this, err) : showSuccess(this);
});

/* ══════════════════════════════════════════════
   8. NETTOYAGE DES ERREURS À LA FRAPPE
   ══════════════════════════════════════════════ */
document.querySelectorAll('.input-box input').forEach(input => {
  input.addEventListener('input', () => {
    if (input.classList.contains('is-invalid')) resetField(input);
  });
});

/* ══════════════════════════════════════════════
   9. ANIMATION SHAKE (CSS dynamique)
   ══════════════════════════════════════════════ */
// Injection du keyframe shake via JS pour éviter de le mettre en dur dans le CSS
const shakeStyle = document.createElement('style');
shakeStyle.textContent = `
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%      { transform: translateX(-6px); }
    40%      { transform: translateX(6px); }
    60%      { transform: translateX(-4px); }
    80%      { transform: translateX(4px); }
  }
  .input-box.shake { animation: shake 0.4s ease; }
`;
document.head.appendChild(shakeStyle);

/* ══════════════════════════════════════════════
   10. RACCOURCIS CLAVIER
   ══════════════════════════════════════════════ */
document.addEventListener('keydown', (e) => {
  // Touche Echap — réinitialise les erreurs du formulaire actif
  if (e.key === 'Escape') {
    const activeForm = container.classList.contains('active') ? registerForm : loginForm;
    activeForm?.querySelectorAll('input').forEach(resetField);
  }
});