function calculateGlobalCourseProgress(modulos) {
  if (!Array.isArray(modulos) || !modulos.length) return 0;
  
  let totalItens = 0;
  let itensConcluidos = 0;

  modulos.forEach((modulo) => {
    const isIntro = modulo.isIntro;
    const trilha = Array.isArray(modulo.trilha) ? modulo.trilha : [];

    if (trilha.length) {
      totalItens += trilha.length;
      itensConcluidos += trilha.filter(item => item.status === 'concluido').length;
      return;
    }

    if (typeof modulo.totalItens === 'number') {
      totalItens += modulo.totalItens;
      itensConcluidos += Number(modulo.itensConcluidos) || 0;
    }
  });

  return totalItens ? Math.round((itensConcluidos / totalItens) * 100) : 0;
}

function redirectToLogin() {
  window.location.href = 'Login.html';
}

function hydrateHeaderUser() {
  if (typeof TeacherMakersApi === 'undefined') return;

  const user = TeacherMakersApi.getUser();
  if (!user?.nome) return;

  // REG-01: só preenche placeholders vazios. Um valor já presente pertence à
  // própria página (ou a outro usuário) e não deve ser sobrescrito.
  const nameEls = document.querySelectorAll('.dash-header-user-name');
  nameEls.forEach((el) => {
    if (!el.textContent.trim()) el.textContent = user.nome;
  });

  const avatarEls = document.querySelectorAll('.user-avatar');
  avatarEls.forEach((el) => {
    if (!el.textContent.trim()) el.textContent = user.nome.charAt(0).toUpperCase();
  });

  // REG-01: nunca sobrescrever títulos próprios (ex.: "Sala de Aula" da aula).
  // Hidrata apenas saudações marcadas com data-greeting ou que começam com "Olá".
  const greetingTitle = document.querySelector('.dash-greeting-title');
  if (greetingTitle && (greetingTitle.hasAttribute('data-greeting') || /^\s*olá/i.test(greetingTitle.textContent || ''))) {
    greetingTitle.textContent = `Olá, ${user.nome.split(' ')[0]}!`;
  }
}

function injectSidebar(activeId) {
  if (typeof TeacherMakersApi !== 'undefined' && !TeacherMakersApi.isAuthenticated()) {
    redirectToLogin();
    return;
  }

  hydrateHeaderUser();
  injectSidebarMarkup(activeId);
  setupSidebarToggle();

  if (typeof icons !== 'undefined') {
    injectIcon('di-icon-certificado', icons.award);
    injectIcon('sidebar-logo-icon', icons.graduation);
  }

  updateSidebarProgress();

  (async function trySyncProgressFromApi() {
    if (typeof TeacherMakersApi !== 'undefined' && typeof TeacherMakersApi.getModulos === 'function') {
      try {
        const modulos = await TeacherMakersApi.getModulos();
        if (Array.isArray(modulos) && modulos.length) {
          const progressoGlobal = calculateGlobalCourseProgress(modulos);
          if (typeof window.setSidebarProgress === 'function') window.setSidebarProgress(progressoGlobal);
          return;
        }
      } catch (e) {

      }
    }

    try { updateSidebarProgress(); } catch (e) { }
  })();
}

function injectSidebarMarkup(activeId) {
  if (document.querySelector('.sidebar')) return;

  const wrapper = document.querySelector('.dashboard-wrapper');
  if (!wrapper) return;

  const svgFor = (name) => (typeof icons !== 'undefined' && icons[name]) ? icons[name] : '';

  const links = [
    { id: 'home', href: 'home.html', label: 'Jornada', icon: 'map' },
    { id: 'conquistas', href: 'home.html?panel=conquistas', label: 'Conquistas', icon: 'award' },
    { id: 'certificado', href: 'certificado.html', label: 'Certificado', icon: 'graduation' }
  ];

  const navHtml = links.map((link) => {
    const isActive = link.id === activeId;
    return `<a class="sidebar-link${isActive ? ' active' : ''}" href="${link.href}"${isActive ? ' aria-current="page"' : ''}>
      <span class="sidebar-icon" aria-hidden="true">${svgFor(link.icon)}</span>
      <span>${link.label}</span>
    </a>`;
  }).join('');

  const aside = document.createElement('aside');
  aside.className = 'sidebar';
  aside.setAttribute('aria-label', 'Navegação principal');
  aside.innerHTML = `
    <div>
      <a class="sidebar-header" href="home.html" aria-label="TeacherMakers — página inicial">
        <span class="sidebar-logo">
          <span class="sidebar-logo-icon" id="sidebar-logo-icon" aria-hidden="true"></span>
          <span class="sidebar-logo-text">TeacherMakers</span>
        </span>
      </a>
      <nav class="sidebar-nav">${navHtml}</nav>
    </div>
    <div class="sidebar-footer">
      <div class="sidebar-progress-card">
        <div class="sidebar-progress-top">
          <span class="sidebar-progress-label">Progresso</span>
          <span class="sidebar-progress-pct">0%</span>
        </div>
        <div class="sidebar-progress-bar"><div class="sidebar-progress-fill" style="width:0%"></div></div>
        <p class="sidebar-progress-hint">Continue de onde parou</p>
      </div>
    </div>
  `;

  wrapper.insertBefore(aside, wrapper.firstChild);

  const overlay = document.createElement('div');
  overlay.className = 'sidebar-overlay';
  overlay.id = 'sidebar-overlay';
  wrapper.appendChild(overlay);
}

function setupSidebarToggle() {
  const dashHeader = document.querySelector('.dash-header');
  const sidebar = document.querySelector('.sidebar');
  if (!dashHeader || !sidebar) return;

  const wrapper = document.querySelector('.dashboard-wrapper');
  const isMobile = () => {
    try {
      return typeof window.matchMedia === 'function' &&
        window.matchMedia('(max-width: 768px)').matches;
    } catch (_) {
      return false;
    }
  };

  let toggle = dashHeader.querySelector('.sidebar-toggle');
  if (!toggle) {
    toggle = document.createElement('button');
    toggle.className = 'sidebar-toggle';
    toggle.type = 'button';
    toggle.setAttribute('aria-label', 'Abrir menu de navegação');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-controls', 'tm-sidebar');
    // Hambúrguer desenhado em CSS: três barras que viram "X" quando aberto.
    // Não depende de icons.js e não interpola dado externo.
    toggle.innerHTML = '<span class="hamburger" aria-hidden="true"><span></span><span></span><span></span></span>';
    dashHeader.insertBefore(toggle, dashHeader.firstChild);
  }
  sidebar.id = 'tm-sidebar';

  const overlay = document.getElementById('sidebar-overlay');
  const setOpen = (open) => {
    sidebar.classList.toggle('open', open);
    toggle.classList.toggle('open', open);
    overlay?.classList.toggle('open', open);
    // No desktop a sidebar recolhe (colapsa); no mobile ela desliza para fora da tela.
    wrapper?.classList.toggle('sidebar-collapsed', !open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Fechar menu de navegação' : 'Abrir menu de navegação');
  };

  // Estado inicial: sempre fechada; o usuário abre pelo hambúrguer.
  let eraMobile = isMobile();
  setOpen(false);

  toggle.addEventListener('click', () => setOpen(!sidebar.classList.contains('open')));
  overlay?.addEventListener('click', () => setOpen(false));
  sidebar.addEventListener('click', (event) => {
    if (event.target.closest('.sidebar-link') && isMobile()) setOpen(false);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && sidebar.classList.contains('open')) setOpen(false);
  });
  // Ao cruzar o breakpoint, mantém o padrão de começar fechada.
  window.addEventListener('resize', () => {
    const agoraMobile = isMobile();
    if (agoraMobile !== eraMobile) {
      eraMobile = agoraMobile;
      setOpen(false);
    }
  });
}

function updateSidebarProgress() {
    let completed = 0;
    
    const TOTAL_AULAS = 14;
    for (let i = 1; i <= TOTAL_AULAS; i++) {
        if (sessionStorage.getItem(`aula${i}_concluida`) === 'true') {
            completed++;
        }
    }
    const percent = Math.round((completed / TOTAL_AULAS) * 100);
    
    const pctEl = document.querySelector('.sidebar-progress-pct');
    const fillEl = document.querySelector('.sidebar-progress-fill');
    
  
  if (typeof window.setSidebarProgress === 'function') {
    window.setSidebarProgress(percent);
    return;
  }

  if (pctEl) pctEl.textContent = `${percent}%`;
  if (fillEl) fillEl.style.width = `${percent}%`;
}

function setSidebarProgress(percent) {
  const pct = Math.round(Math.min(Math.max(Number(percent) || 0, 0), 100));
  const pctEl = document.querySelector('.sidebar-progress-pct');
  const fillEl = document.querySelector('.sidebar-progress-fill');

  if (pctEl) pctEl.textContent = `${pct}%`;
  if (fillEl) fillEl.style.width = `${pct}%`;
}

window.calculateGlobalCourseProgress = calculateGlobalCourseProgress;
window.setSidebarProgress = setSidebarProgress;

window.updateSidebarProgress = updateSidebarProgress;

window.addEventListener('tm:progress-updated', () => {
  try { updateSidebarProgress(); } catch (e) {  }
});

window.addEventListener('storage', (e) => {
  if (!e.key) return;
  if (e.key.startsWith('aula') || e.key === 'tm_user' || e.key === 'teachermakers_token') {
    try { updateSidebarProgress(); } catch (err) {  }
  }
});

(function initGlobalHeader() {
    
    const avatarWrap = document.getElementById('avatar-wrap');
    const avatarBtn = document.getElementById('avatar-btn');

    if (avatarBtn && avatarWrap) {
        avatarBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            avatarWrap.classList.toggle('open');
            avatarBtn.setAttribute('aria-expanded', avatarWrap.classList.contains('open'));
        });

        document.addEventListener('click', () => {
            avatarWrap.classList.remove('open');
            avatarBtn.setAttribute('aria-expanded', 'false');
        });
    }

    
    const diLogout = document.getElementById('di-logout');
    if (diLogout) {
        diLogout.addEventListener('click', () => {
            if (typeof TeacherMakersApi !== 'undefined') {
                TeacherMakersApi.logout();
            } else {
                localStorage.removeItem('teachermakers_token');
                localStorage.removeItem('teachermakers_user');
            }
            window.location.href = 'Login.html';
        });
    }

    
    const darkToggle = document.getElementById('dark-mode-toggle');
    if (darkToggle) {
        const root = document.documentElement;
        const applyTheme = (dark) => {
            root.classList.toggle('dark', dark);
            darkToggle.checked = dark;
        };

        applyTheme(localStorage.getItem('theme') === 'dark');

        darkToggle.addEventListener('change', () => {
            const isDark = darkToggle.checked;
            root.classList.toggle('dark', isDark);
            localStorage.setItem('theme', isDark ? 'dark' : 'light');
        });
    }
})();
