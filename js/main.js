document.addEventListener('DOMContentLoaded', function() {
  
  // бургер-меню
  const burger = document.querySelector('.header__burger');
  const mobileMenu = document.getElementById('mobile-menu');
  
  function toggleMobileMenu(expand) {
    if (!burger || !mobileMenu) return;
    
    burger.setAttribute('aria-expanded', expand);
    mobileMenu.hidden = !expand;
    document.body.style.overflow = expand ? 'hidden' : '';
  }
  
  if (burger && mobileMenu) {
    burger.addEventListener('click', function() {
      const isExpanded = this.getAttribute('aria-expanded') === 'true';
      toggleMobileMenu(!isExpanded);
    });
    
    mobileMenu.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', function() {
        toggleMobileMenu(false);
      });
    });
    
    document.addEventListener('click', function(e) {
      if (!burger.contains(e.target) && !mobileMenu.contains(e.target)) {
        toggleMobileMenu(false);
      }
    });
    
    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && !mobileMenu.hidden) {
        toggleMobileMenu(false);
        burger.focus();
      }
    });
  }
  
  function smoothScrollTo(targetId) {
    const target = document.querySelector(targetId);
    if (!target) return;
    
    const headerOffset = 80; 
    const elementPosition = target.getBoundingClientRect().top + window.pageYOffset;
    const offsetPosition = elementPosition - headerOffset;
    
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  }
  
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
      const href = this.getAttribute('href');
      if (href === '#' || href.includes('.html')) return;
      
      e.preventDefault();
      smoothScrollTo(href);
      
      // закрытие мобильного меню если открыто
      if (mobileMenu && !mobileMenu.hidden) {
        toggleMobileMenu(false);
      }
    });
  });
  
  // подсветка активного пункта меню 
  function updateActiveNavLink() {
    const sections = ['categories', 'about', 'benefits'];
    const scrollPosition = window.pageYOffset + 120; 
    
    for (const sectionId of sections) {
      const section = document.getElementById(sectionId);
      if (!section) continue;
      
      const sectionTop = section.offsetTop;
      const sectionBottom = sectionTop + section.offsetHeight;
      
      if (scrollPosition >= sectionTop && scrollPosition < sectionBottom) {
        document.querySelectorAll('.nav__link').forEach(link => {
          link.classList.toggle('nav__link--active', link.getAttribute('href') === `#${sectionId}`);
        });
        
        document.querySelectorAll('.header__mobile-link').forEach(link => {
          link.classList.toggle('header__mobile-link--active', link.getAttribute('href') === `#${sectionId}`);
        });
        break;
      }
    }
  }
  
  let scrollTimeout;
  window.addEventListener('scroll', function() {
    clearTimeout(scrollTimeout);
    scrollTimeout = setTimeout(updateActiveNavLink, 100);
  });
  
  if (window.location.hash) {
    setTimeout(() => {
      smoothScrollTo(window.location.hash);
    }, 100);
  }
  
});