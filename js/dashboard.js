document.addEventListener('DOMContentLoaded', function() {
  
  // выпадающее меню профиля 
  const profileToggle = document.querySelector('.header__profile-toggle');
  const profileMenu = document.getElementById('profile-menu');
  
  if (profileToggle && profileMenu) {
    profileToggle.addEventListener('click', function(e) {
      e.stopPropagation();
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      this.setAttribute('aria-expanded', !isExpanded);
      profileMenu.hidden = isExpanded;
    });
    
    // закрытие по клику вне меню
    document.addEventListener('click', function(e) {
      if (!profileToggle.contains(e.target) && !profileMenu.contains(e.target)) {
        profileToggle.setAttribute('aria-expanded', 'false');
        profileMenu.hidden = true;
      }
    });
    
    // закрытие по ESC
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && !profileMenu.hidden) {
        profileToggle.setAttribute('aria-expanded', 'false');
        profileMenu.hidden = true;
        profileToggle.focus();
      }
    });
  }
  
  // навигация по секциям
  const sidebarLinks = document.querySelectorAll('.dashboard-nav__link');
  const sections = {
    profile: document.getElementById('profile-section'),
    rents: document.getElementById('rents-section'),
    listings: document.getElementById('listings-section')
  };
  
  function scrollToSection(sectionId) {
    const section = sections[sectionId];
    if (!section) return;
    
    const headerOffset = 64;
    const elementPosition = section.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerOffset;
    
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
    
    // обновляем активный пункт в сайдбаре
    sidebarLinks.forEach(link => {
      link.classList.toggle('dashboard-nav__link--active', link.dataset.section === sectionId);
    });
  }
  
  sidebarLinks.forEach(link => {
    link.addEventListener('click', function(e) {
      e.preventDefault();
      const sectionId = this.dataset.section;
      scrollToSection(sectionId);
    });
  });
  
  //  мобильная навигация 
  const mobileNavBtns = document.querySelectorAll('.dashboard-mobile-nav__btn');
  
  function showSection(sectionId) {
    // скрытие всех секций
    Object.values(sections).forEach(section => {
      if (section) section.classList.add('dashboard-section--hidden');
    });
    
    // показ нужной
    if (sections[sectionId]) {
      sections[sectionId].classList.remove('dashboard-section--hidden');
    }
    
    // обновление активной кнопки
    mobileNavBtns.forEach(btn => {
      btn.classList.toggle('dashboard-mobile-nav__btn--active', btn.dataset.section === sectionId);
    });
    
    // прокрутка к началу секции
    if (sections[sectionId]) {
      const headerOffset = 64 + 52; 
      const elementPosition = sections[sectionId].getBoundingClientRect().top + window.pageYOffset;
      const offsetPosition = elementPosition - headerOffset;
      
      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  }
  
  mobileNavBtns.forEach(btn => {
    btn.addEventListener('click', function() {
      const sectionId = this.dataset.section;
      showSection(sectionId);
    });
  });
  
  // синхронизация активной секции при скролле 
  function updateActiveSectionOnScroll() {
    if (window.innerWidth > 1023) {
      const scrollPosition = window.pageYOffset + 100;
      
      for (const [id, section] of Object.entries(sections)) {
        if (!section) continue;
        
        const sectionTop = section.offsetTop;
        const sectionBottom = sectionTop + section.offsetHeight;
        
        if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
          sidebarLinks.forEach(link => {
            link.classList.toggle('dashboard-nav__link--active', link.dataset.section === id);
          });
          break;
        }
      }
    }
  }
  
  window.addEventListener('scroll', updateActiveSectionOnScroll);
  
  // кнопки действий в карточках объявлений
  document.querySelectorAll('.listing-card__action-btn').forEach(btn => {
    btn.addEventListener('click', function(e) {
      e.stopPropagation();
      const action = this.getAttribute('aria-label');
      const card = this.closest('.listing-card');
      const title = card?.querySelector('.listing-card__title')?.textContent?.trim();
      
      if (action === 'Удалить') {
        if (confirm(`Удалить объявление "${title}"?`)) {
          card?.remove();
        }
      } else if (action === 'Редактировать') {
        alert(`Редактирование: ${title}\n\n(В реальной версии здесь откроется форма редактирования)`);
      }
    });
  });
  
  // инициализация: показать профиль по умолчанию
  if (window.innerWidth <= 1023) {
    // на мобильных скрываем все секции кроме профиля
    Object.entries(sections).forEach(([id, section]) => {
      if (section && id !== 'profile') {
        section.classList.add('dashboard-section--hidden');
      }
    });
  }
  
});