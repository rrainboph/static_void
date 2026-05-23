document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('portfolio-grid');
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxClose = document.getElementById('lightbox-close');

    // 1. Асинхронная загрузка проектов из JSON (Имитация работы с CMS/API)
    async function loadProjects() {
        try {
            const response = await fetch('projects.json');
            if (!response.ok) throw new Error('Ошибка при загрузке базы данных проектов');
            const data = await response.json();
            renderProjects(data);
        } catch (error) {
            console.error(error);
            grid.innerHTML = `<p style="grid-column: span 2; color: var(--accent-color);">Не удалось загрузить портфолио. Пожалуйста, обновите страницу.</p>`;
        }
    }

    // 2. Динамический рендеринг карточек с поддержкой доступности и lazy-loading
    function renderProjects(projects) {
        grid.innerHTML = projects.map(project => `
            <div class="portfolio-item ${project.size === 'wide' ? 'wide' : ''}" 
                 role="button" 
                 tabindex="0" 
                 data-src="${project.image}"
                 aria-label="Просмотреть проект: ${project.title}">
                <img src="${project.image}" alt="${project.alt}" loading="lazy" width="800" height="600">
                <div class="portfolio-overlay">
                    <span class="item-category">${project.category}</span>
                    <h3 class="item-title">${project.title}</h3>
                </div>
            </div>
        `).join('');

        initLightboxEvents();
    }

    // 3. Логика работы Лайтбокса (Увеличителя картинок)
    function initLightboxEvents() {
        const items = document.querySelectorAll('.portfolio-item');

        items.forEach(item => {
            // Открытие по клику мышкой
            item.addEventListener('click', () => openLightbox(item.dataset.src));
            
            // Открытие по нажатию Enter (для доступности с клавиатуры)
            item.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') openLightbox(item.dataset.src);
            });
        });
    }

    function openLightbox(src) {
        lightboxImg.setAttribute('src', src);
        lightbox.classList.add('active');
        lightbox.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden'; // Запрет скролла фона
        lightboxClose.focus(); // Переносим фокус на крестик для скринридеров
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        lightbox.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = ''; // Возвращаем скролл
        lightboxImg.setAttribute('src', ''); // Очищаем src, чтобы не кэшировалось старое фото
    }

    // Обработчики закрытия модалки
    lightboxClose.addEventListener('click', closeLightbox);
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) closeLightbox();
    });

    // Закрытие по кнопке Escape на клавиатуре
    window.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });

    // 4. Плавный скролл к секциям с учетом высоты фиксированного меню
    document.querySelectorAll('nav a, .btn').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const targetId = this.getAttribute('href');
            if (targetId.startsWith('#')) {
                e.preventDefault();
                const targetSection = document.querySelector(targetId);
                if (!targetSection) return;

                const headerOffset = 90;
                const elementPosition = targetSection.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // Запуск процесса загрузки данных
    loadProjects();
});