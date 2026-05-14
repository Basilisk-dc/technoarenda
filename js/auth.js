document.addEventListener('DOMContentLoaded', function() {
  
  // переключение видимости пароля 
  function initPasswordToggle() {
    document.querySelectorAll('[data-toggle-password]').forEach(btn => {
      btn.addEventListener('click', function() {
        const targetId = this.dataset.target;
        const input = document.getElementById(targetId);
        const icon = this.querySelector('.auth-form__toggle-icon');
        
        if (!input || !icon) return;
        
        const isPassword = input.type === 'password';
        input.type = isPassword ? 'text' : 'password';
        icon.textContent = isPassword ? 'visibility_off' : 'visibility';
        this.setAttribute('aria-label', isPassword ? 'Скрыть пароль' : 'Показать пароль');
      });
    });
  }
  
  // валидация формы регистрации 
  function initRegisterForm() {
    const form = document.querySelector('.auth-form--register');
    if (!form) return;
    
    const nameInput = document.getElementById('register-name');
    const emailInput = document.getElementById('register-email');
    const passwordInput = document.getElementById('register-password');
    const confirmInput = document.getElementById('register-confirm');
    const termsCheckbox = document.getElementById('register-terms');
    
    const nameError = document.getElementById('name-error');
    const emailError = document.getElementById('email-error');
    const matchError = document.getElementById('password-match-error');
    const termsError = document.getElementById('terms-error');
    
    // валидация имени
    function validateName() {
      const value = nameInput?.value.trim() || '';
      const isValid = /^[\u0400-\u04FF\s\-]{3,}$/.test(value);
      if (nameError) nameError.hidden = isValid || !value;
      return isValid || !value;
    }
    
    // валидация email
    function validateEmail() {
      const value = emailInput?.value.trim() || '';
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (emailError) emailError.hidden = isValid || !value;
      return isValid || !value;
    }
    
    // проверка совпадения паролей
    function validatePasswordsMatch() {
      const pwd = passwordInput?.value || '';
      const confirm = confirmInput?.value || '';
      const isValid = !confirm || pwd === confirm;
      if (matchError) matchError.hidden = isValid;
      if (confirmInput) confirmInput.setAttribute('aria-invalid', !isValid);
      return isValid;
    }
    
    // индикатор надёжности пароля
    function updatePasswordStrength() {
      const password = passwordInput?.value || '';
      const bars = document.querySelectorAll('.auth-form__strength-bar');
      const label = document.getElementById('password-strength-text');
      if (!bars.length || !label) return;
      
      let strength = 0;
      if (password.length >= 8) strength++;
      if (/[a-z]/.test(password) && /[A-Z]/.test(password)) strength++;
      if (/[0-9]/.test(password)) strength++;
      if (/[^a-zA-Z0-9]/.test(password)) strength++;
      
      bars.forEach(bar => {
        const level = parseInt(bar.dataset.level);
        bar.classList.toggle('auth-form__strength-bar--active', level <= strength);
      });
      
      const labels = ['', 'Слабый пароль', 'Средний пароль', 'Хороший пароль', 'Надёжный пароль'];
      label.textContent = labels[strength] || 'Введите пароль';
    }
    
    // обработчики ввода
    nameInput?.addEventListener('input', validateName);
    emailInput?.addEventListener('input', validateEmail);
    passwordInput?.addEventListener('input', function() {
      updatePasswordStrength();
      validatePasswordsMatch();
    });
    confirmInput?.addEventListener('input', validatePasswordsMatch);
    
    // отправка формы
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const isNameValid = validateName();
      const isEmailValid = validateEmail();
      const isPasswordValid = passwordInput?.value.length >= 8;
      const isMatchValid = validatePasswordsMatch();
      const isTermsValid = termsCheckbox?.checked;
      
      // показ ошибок
      if (nameError && !isNameValid && nameInput?.value) nameError.hidden = false;
      if (emailError && !isEmailValid && emailInput?.value) emailError.hidden = false;
      if (termsError && !isTermsValid) termsError.hidden = false;
      
      // если всё валидно — можно отправлять
      if (isNameValid && isEmailValid && isPasswordValid && isMatchValid && isTermsValid) {
        // заглушка: в реальности здесь отправка на сервер
        alert('Регистрация успешна! Переход в личный кабинет...');
        window.location.href = 'dashboard.html';
      } else {
        // фокус на первом ошибочном поле
        if (!isNameValid && nameInput) nameInput.focus();
        else if (!isEmailValid && emailInput) emailInput.focus();
        else if (!isPasswordValid && passwordInput) passwordInput.focus();
        else if (!isMatchValid && confirmInput) confirmInput.focus();
        else if (!isTermsValid && termsCheckbox) termsCheckbox.focus();
      }
    });
  }
  
  // валидация формы входа
  function initLoginForm() {
    const form = document.querySelector('.auth-form:not(.auth-form--register)');
    if (!form) return;
    
    const emailInput = document.getElementById('login-email');
    const passwordInput = document.getElementById('login-password');
    const emailError = document.getElementById('login-email-error');
    const passwordError = document.getElementById('login-password-error');
    
    function validateEmail() {
      const value = emailInput?.value.trim() || '';
      const isValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
      if (emailError) emailError.hidden = isValid || !value;
      return isValid || !value;
    }
    
    function validatePassword() {
      const value = passwordInput?.value.trim() || '';
      const isValid = value.length > 0;
      if (passwordError) passwordError.hidden = isValid;
      return isValid;
    }
    
    emailInput?.addEventListener('input', validateEmail);
    passwordInput?.addEventListener('input', validatePassword);
    
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      
      const isEmailValid = validateEmail();
      const isPasswordValid = validatePassword();
      
      if (emailError && !isEmailValid && emailInput?.value) emailError.hidden = false;
      if (passwordError && !isPasswordValid) passwordError.hidden = false;
      
      if (isEmailValid && isPasswordValid) {
        // демо-вход
        const email = emailInput?.value.toLowerCase();
        const password = passwordInput?.value;
        
        if (email === 'user@example.com' && password === 'password') {
          alert('Вход выполнен! Переход в личный кабинет...');
          window.location.href = 'dashboard.html';
        } else {
          alert('Неверный email или пароль. Попробуйте: user@example.com / password');
          if (passwordInput) {
            passwordInput.value = '';
            passwordInput.focus();
          }
        }
      } else {
        if (!isEmailValid && emailInput) emailInput.focus();
        else if (!isPasswordValid && passwordInput) passwordInput.focus();
      }
    });
  }
  
  initPasswordToggle();
  initRegisterForm();
  initLoginForm();
  
});