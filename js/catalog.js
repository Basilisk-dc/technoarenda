document.addEventListener('DOMContentLoaded', function() {
  
  // данные товаров 
  const products = Array.from(document.querySelectorAll('.product-card'));
  const resultsCount = document.getElementById('results-count');
  const sortSelect = document.getElementById('sort-select');
  const grid = document.getElementById('catalog-grid');
  
  // состояние
  let filteredProducts = [...products]; 
  let currentPage = 1;
  const itemsPerPage = 3;
  
  // поиск по названию 
  const searchInput = document.getElementById('search-input');
  const searchClear = document.querySelector('.header__search-clear');
  
  // основная функция обновления: фильтры, сортировка, пагинация
  function updateCatalog() {
    
    // 1. применение фильтров
    applyFilters();
    
    // 2. применение сортировки
    applySorting();
    
    // 3. применение счётчика
    updateResultsCount();
    
    // 4. применение пагинации
    applyPagination();
    
    // 5. обновление тегов фильтров
    updateActiveFilterTags();
  }
  
  // фильтрация товаров
  function applyFilters() {
    const searchTerm = searchInput?.value.toLowerCase().trim() || '';
    const selectedCategories = Array.from(document.querySelectorAll('input[name="category"]:checked')).map(cb => cb.value);
    const inStockOnly = document.querySelector('input[name="in_stock"]')?.checked || false;
    const minPrice = parseInt(document.getElementById('price-min')?.value) || 0;
    const maxPrice = parseInt(document.getElementById('price-max')?.value) || Infinity;
    
    filteredProducts = products.filter(product => {
      const name = product.dataset.name || '';
      const category = product.dataset.category;
      const inStock = product.dataset.inStock === 'true';
      const price = parseInt(product.dataset.price) || 0;
      
      const matchesSearch = !searchTerm || name.includes(searchTerm);
      const matchesCategory = selectedCategories.length === 0 || selectedCategories.includes(category);
      const matchesStock = !inStockOnly || inStock;
      const matchesPrice = price >= minPrice && price <= maxPrice;
      
      return matchesSearch && matchesCategory && matchesStock && matchesPrice;
    });
  }
  
  // сортировка товаров
  function applySorting() {
    const sortBy = sortSelect?.value || 'popular';
    
    if (sortBy === 'price-asc') {
      filteredProducts.sort((a, b) => (parseInt(a.dataset.price) || 0) - (parseInt(b.dataset.price) || 0));
    } else if (sortBy === 'price-desc') {
      filteredProducts.sort((a, b) => (parseInt(b.dataset.price) || 0) - (parseInt(a.dataset.price) || 0));
    }
  }
  
  // обновление счётчика результатов
  function updateResultsCount() {
    if (resultsCount) {
      resultsCount.textContent = filteredProducts.length;
    }
  }
  
  // применение пагинации
  function applyPagination() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    
    // если текущая страница больше общего числа, сбрасываем на последнюю
    if (currentPage > totalPages && totalPages > 0) {
      currentPage = totalPages;
    }
    if (currentPage < 1) currentPage = 1;
    
    // обновление кнопки страниц
    const pageButtons = document.querySelectorAll('.pagination__page');
    pageButtons.forEach((btn, index) => {
      const pageNum = index + 1;
      btn.style.display = pageNum <= totalPages ? '' : 'none';
      btn.classList.toggle('pagination__page--active', pageNum === currentPage);
      if (pageNum === currentPage) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });
    
    // обновление кнопки навигации
    const prevBtn = document.querySelector('.pagination__btn--prev');
    const nextBtn = document.querySelector('.pagination__btn--next');
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage >= totalPages;
    
    // скрываем все товары, потом показываем только для текущей страницы
    products.forEach(product => {
      product.style.display = 'none';
    });
    
    const start = (currentPage - 1) * itemsPerPage;
    const end = start + itemsPerPage;
    
    filteredProducts.slice(start, end).forEach(product => {
      product.style.display = '';
    });
  }
  
  // обновление тегов активных фильтров
  function updateActiveFilterTags() {
    const container = document.getElementById('active-filters');
    if (!container) return;
    
    // удаляем старые теги (кроме кнопки сброса)
    container.querySelectorAll('.filter-tag').forEach(tag => tag.remove());
    
    // добавляем теги для выбранных категорий
    document.querySelectorAll('input[name="category"]:checked').forEach(cb => {
      const label = cb.nextElementSibling?.textContent?.trim();
      if (label) {
        const tag = createFilterTag(`category:${cb.value}`, label);
        container.insertBefore(tag, container.querySelector('.catalog__filters-reset'));
      }
    });
    
    // тег для "только в наличии"
    if (document.querySelector('input[name="in_stock"]')?.checked) {
      const tag = createFilterTag('in_stock:true', 'В наличии');
      container.insertBefore(tag, container.querySelector('.catalog__filters-reset'));
    }
    
    // показываем/скрываем контейнер
    container.style.display = container.querySelectorAll('.filter-tag').length > 0 ? 'flex' : 'none';
  }
  
  // вспомогательная: создание тега фильтра
  function createFilterTag(filterValue, labelText) {
    const tag = document.createElement('span');
    tag.className = 'filter-tag';
    tag.dataset.filter = filterValue;
    tag.innerHTML = `
      <span class="filter-tag__text">${labelText}</span>
      <button class="filter-tag__remove" type="button" aria-label="Убрать фильтр">
        <span class="material-symbols-outlined" aria-hidden="true">close</span>
      </button>
    `;
    return tag;
  }
  
  // обработчики событий
  
  // поиск: ввод
  searchInput?.addEventListener('input', function() {
    if (searchClear) {
      searchClear.hidden = !this.value.trim();
    }
    currentPage = 1; // сброс на первую страницу при новом поиске
    updateCatalog();
  });
  
  // поиск: очистка
  searchClear?.addEventListener('click', function() {
    if (searchInput) {
      searchInput.value = '';
      searchInput.focus();
      this.hidden = true;
      currentPage = 1;
      updateCatalog();
    }
  });
  
  // фильтры: категории и наличие
  document.querySelectorAll('input[name="category"], input[name="in_stock"]').forEach(input => {
    input.addEventListener('change', function() {
      currentPage = 1;
      updateCatalog();
    });
  });
  
  // фильтры: цена
  document.querySelector('.filters__price-apply')?.addEventListener('click', function() {
    currentPage = 1;
    updateCatalog();
  });
  
  // сброс всех фильтров
  document.querySelector('.filters__reset-btn')?.addEventListener('click', function() {
    document.querySelectorAll('input[name="category"]').forEach(cb => cb.checked = false);
    const inStockCheckbox = document.querySelector('input[name="in_stock"]');
    if (inStockCheckbox) inStockCheckbox.checked = true;
    const priceMin = document.getElementById('price-min');
    const priceMax = document.getElementById('price-max');
    if (priceMin) priceMin.value = '1000';
    if (priceMax) priceMax.value = '20000';
    currentPage = 1;
    updateCatalog();
  });
  
  // удаление тега фильтра
  document.getElementById('active-filters')?.addEventListener('click', function(e) {
    const removeBtn = e.target.closest('.filter-tag__remove');
    if (removeBtn) {
      const tag = removeBtn.closest('.filter-tag');
      const filter = tag?.dataset.filter;
      
      if (filter?.startsWith('category:')) {
        const category = filter.split(':')[1];
        const checkbox = document.querySelector(`input[name="category"][value="${category}"]`);
        if (checkbox) {
          checkbox.checked = false;
          checkbox.dispatchEvent(new Event('change'));
        }
      }
      
      if (filter === 'in_stock:true') {
        const checkbox = document.querySelector('input[name="in_stock"]');
        if (checkbox) {
          checkbox.checked = false;
          checkbox.dispatchEvent(new Event('change'));
        }
      }
    }
    
    // сброс всех фильтров
    const resetAll = e.target.closest('.catalog__filters-reset');
    if (resetAll) {
      document.querySelectorAll('input[name="category"]').forEach(cb => cb.checked = false);
      const inStockCheckbox = document.querySelector('input[name="in_stock"]');
      if (inStockCheckbox) inStockCheckbox.checked = false;
      currentPage = 1;
      updateCatalog();
    }
  });
  
  // сортировка
  sortSelect?.addEventListener('change', function() {
    currentPage = 1;
    updateCatalog();
  });
  
  // пагинация: кнопки страниц
  document.querySelectorAll('.pagination__page').forEach(btn => {
    btn.addEventListener('click', function() {
      const page = parseInt(this.dataset.page);
      if (page && page !== currentPage) {
        currentPage = page;
        applyPagination();
      }
    });
  });
  
  // пагинация: кнопка "назад"
  document.querySelector('.pagination__btn--prev')?.addEventListener('click', function() {
    if (currentPage > 1) {
      currentPage--;
      applyPagination();
    }
  });
  
  // пагинация: кнопка "вперёд"
  document.querySelector('.pagination__btn--next')?.addEventListener('click', function() {
    const totalPages = Math.ceil(filteredProducts.length / itemsPerPage);
    if (currentPage < totalPages) {
      currentPage++;
      applyPagination();
    }
  });
  
  // модальное окно авторизации 
  const authModal = document.getElementById('auth-modal');
  
  function openAuthModal() {
    if (authModal) {
      authModal.showModal();
      document.body.style.overflow = 'hidden';
    }
  }
  
  function closeAuthModal() {
    if (authModal) {
      authModal.close();
      document.body.style.overflow = '';
    }
  }
  
  // кнопки "Арендовать" / "Запросить"
  document.querySelectorAll('[data-action="rent"], [data-action="request"]').forEach(btn => {
    btn.addEventListener('click', openAuthModal);
  });
  
  // закрытие модального окна
  authModal?.querySelectorAll('[data-modal-close]').forEach(el => {
    el.addEventListener('click', closeAuthModal);
  });
  
  authModal?.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeAuthModal();
  });
  
  updateCatalog();
  
});