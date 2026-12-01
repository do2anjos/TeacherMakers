const icon = (name, size = 14) => {
    const raw = (typeof icons !== 'undefined' && icons[name]) ? icons[name] : '';
    return raw ? raw.replace('<svg ', `<svg width="${size}" height="${size}" `) : '';
};

// Fail-closed: se api.js não carregou, aborta a renderização em vez de degradar
// o escape para identidade (o que reintroduziria XSS nos dados da API).
function escapeHtmlObrigatorio(valor) {
    if (typeof window.tmEscapeHtml !== 'function') {
        throw new Error('Utilitário de escape HTML indisponível. Recarregue a página.');
    }
    return window.tmEscapeHtml(valor);
}

// REM-11: aceita apenas cores "#hex" ou variáveis CSS conhecidas antes de
// interpolá-las em atributo style (o escape HTML não protege contra CSS).
function corSegura(cor) {
    const valor = String(cor ?? '').trim();
    if (/^#[0-9a-f]{3,8}$/i.test(valor)) return valor;
    if (/^var\(--[a-z0-9-]+\)$/i.test(valor)) return valor;
    return 'var(--primary)';
}

// ── PB-04: instrumentação de tempo até o primeiro clique ─────────────────────
// Mede apenas tempo e origem da interação; nenhum dado pessoal é registrado.
// `window.__tmDashboardTiming` é legível pelo facilitador da sessão cronometrada
// e `performance.mark`/`measure` expõem os marcos ao DevTools/Firefox Profiler.
const TM_MARK_PRONTO = 'tm-dashboard-pronto';
const TM_MARK_RENDER = 'tm-modulos-renderizados';
const TM_MARK_CLICK = 'tm-primeiro-clique-modulo';
let tmPrimeiroCliqueRegistrado = false;
let ultimoFocoAntesModal = null;

function tmAgora() {
    return (typeof performance !== 'undefined' && typeof performance.now === 'function')
        ? performance.now()
        : Date.now();
}

function tmMarcar(nome) {
    try {
        if (typeof performance !== 'undefined' && typeof performance.mark === 'function') {
            const jaExiste = typeof performance.getEntriesByName === 'function'
                && performance.getEntriesByName(nome).length > 0;
            if (!jaExiste) performance.mark(nome);
        }
    } catch (_) { /* instrumentação nunca pode quebrar a página */ }
}

function marcarDashboardPronto() {
    const agora = tmAgora();
    window.__tmDashboardReadyAt = agora;
    window.__tmDashboardTiming = Object.assign({}, window.__tmDashboardTiming, {
        prontoEmMs: Math.round(agora),
        renderizadoEmMs: null,
        primeiroCliqueEmMs: null,
        atePrimeiroCliqueMs: null,
        aposRenderizacaoMs: null,
        origem: null
    });
    tmMarcar(TM_MARK_PRONTO);
}

function marcarModulosRenderizados() {
    const agora = tmAgora();
    window.__tmModulosRenderizadosAt = agora;
    if (window.__tmDashboardTiming) {
        window.__tmDashboardTiming.renderizadoEmMs = Math.round(agora);
    }
    tmMarcar(TM_MARK_RENDER);
}

function registrarPrimeiroCliqueModulo(origem) {
    if (tmPrimeiroCliqueRegistrado) return;
    tmPrimeiroCliqueRegistrado = true;

    const agora = tmAgora();
    const inicio = Number.isFinite(window.__tmDashboardReadyAt) ? window.__tmDashboardReadyAt : agora;
    const render = Number.isFinite(window.__tmModulosRenderizadosAt) ? window.__tmModulosRenderizadosAt : null;
    const dados = {
        atePrimeiroCliqueMs: Math.max(0, Math.round(agora - inicio)),
        aposRenderizacaoMs: render === null ? null : Math.max(0, Math.round(agora - render)),
        origem: String(origem || 'modulo')
    };

    window.__tmFirstModuleClickMs = dados.atePrimeiroCliqueMs;
    if (window.__tmDashboardTiming) {
        Object.assign(window.__tmDashboardTiming, dados, { primeiroCliqueEmMs: Math.round(agora) });
    }

    tmMarcar(TM_MARK_CLICK);
    try {
        if (typeof performance !== 'undefined' && typeof performance.measure === 'function'
            && typeof performance.getEntriesByName === 'function'
            && !performance.getEntriesByName('tm-tempo-primeiro-clique').length) {
            performance.measure('tm-tempo-primeiro-clique', TM_MARK_PRONTO, TM_MARK_CLICK);
        }
    } catch (_) { /* measurement é best-effort */ }

    try {
        window.dispatchEvent(new CustomEvent('tm:first-module-click', { detail: dados }));
    } catch (_) { /* CustomEvent pode não existir em ambientes antigos */ }

    console.info('[PB-04] Tempo até o primeiro clique em módulo disponível:', dados.atePrimeiroCliqueMs, 'ms');
}

window.tmGetFirstModuleClickMs = () => (
    Number.isFinite(window.__tmFirstModuleClickMs) ? window.__tmFirstModuleClickMs : null
);

// Erro de carregamento: substitui o alert() bloqueante por estado visível e
// recuperável, sem deixar a trilha vazia com números obsoletos ("0").
function renderDashboardError(erro) {
    const grid = document.getElementById('home-modules-grid');
    if (!grid) return;
    grid.removeAttribute('aria-busy');
    grid.innerHTML = '';

    const caixa = document.createElement('div');
    caixa.className = 'dashboard-error';
    caixa.setAttribute('role', 'alert');

    const mensagem = document.createElement('p');
    mensagem.textContent = 'Não foi possível carregar sua trilha. ' + ((erro && erro.message) || 'Tente novamente em instantes.');

    const tentar = document.createElement('button');
    tentar.type = 'button';
    tentar.className = 'btn btn-primary btn-sm';
    tentar.textContent = 'Tentar novamente';
    tentar.addEventListener('click', () => window.location.reload());

    caixa.appendChild(mensagem);
    caixa.appendChild(tentar);
    grid.appendChild(caixa);
}

function initDashboardIcons() {
  if (typeof icons === 'undefined') return;

  injectIcon('menu-icon', icons.menu);
  injectIcon('chevron-icon', icons.chevronDown);
  injectIcon('di-icon-user', icons.user);
  injectIcon('di-icon-settings', icons.settings);
  injectIcon('di-icon-moon', icons.moon);
  injectIcon('di-icon-logout', icons.logOut);
  injectIcon('icon-play-continue', icons.play);
  injectIcon('icon-book-visual', icons.book);
  
  
  injectIcon('empty-icon-app', icons.clipboard);
  injectIcon('empty-icon-cert', icons.lock);

  
  injectIcon('req-icon-1', icons.check);
  injectIcon('req-icon-2', icons.check);

  
  injectIcon('trail-icon-mod0', icons.check);
  injectIcon('trail-icon-mod1', icons.play);
  for (let i = 2; i <= 28; i++) {
    injectIcon('trail-icon-' + i, icons.lock);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
    marcarDashboardPronto();
    initDashboardIcons();
    const parametrosUrl = new URLSearchParams(window.location.search);
    const showDashboardPanel = initializeDashboardCarousel();

    // REM-11 / B-07: a sidebar aponta para home.html?panel=conquistas.
    // Reutiliza o showPanel do carrossel, sem duplicar a lógica de transição.
    if (parametrosUrl.get('panel') === 'conquistas' && typeof showDashboardPanel === 'function') {
        showDashboardPanel('panel-achievements');
    }

    
    const user = JSON.parse(localStorage.getItem('tm_user'));
    if (!user || !TeacherMakersApi.getToken()) {
        window.location.href = 'Login.html';
        return;
    }

    loadDiagnosticSummary();

    const gridInicial = document.getElementById('home-modules-grid');
    if (gridInicial) gridInicial.setAttribute('aria-busy', 'true');

    
    const greetingTitle = document.querySelector('.dash-greeting-title');
    const avatarName = document.querySelector('.dash-header-user-name');
    const avatarCircle = document.querySelector('.user-avatar');

    const firstName = user.nome.split(' ')[0];
    if (greetingTitle) greetingTitle.textContent = `Olá, ${firstName}!`;
    
    if (avatarName) avatarName.textContent = user.nome;
    if (avatarCircle) avatarCircle.textContent = firstName.charAt(0).toUpperCase();

    
    try {
        const modulos = await TeacherMakersApi.getModulos();
        renderStats(modulos);
        renderHomeModulesGrid(modulos);
        updateContinueLearning(modulos);
        marcarModulosRenderizados();

        try {
            const conquistas = await TeacherMakersApi.getConquistas();
            renderAchievements(conquistas);
        } catch (errConquistas) {
            console.warn("Conquistas não carregadas do backend, exibindo base:", errConquistas);
            renderAchievements([
                // Fallback espelha Back/src/config/achievements.js (D-35): descrições
                // divergentes aqui mostram critérios errados quando a API falha.
                { codigo: 'primeiro-circuito', nome: 'Primeiro Circuito', descricao: 'Concluiu a prática de Eletrônica – O Inseto Vibratório (primeiro circuito).', desbloqueado: false },
                { codigo: 'mestre-decomposicao', nome: 'Mestre da Decomposição', descricao: 'Concluiu a prática de Decomposição.', desbloqueado: false },
                { codigo: 'cacador-padroes', nome: 'Caçador de Padrões', descricao: 'Concluiu a prática de Reconhecimento de Padrões.', desbloqueado: false },
                { codigo: 'pensador-computacional', nome: 'Pensador Computacional', descricao: 'Concluiu práticas dos quatro pilares do pensamento computacional.', desbloqueado: false }
            ]);
        }
    } catch (erro) {
        console.error("Erro no dashboard:", erro);
        renderDashboardError(erro);
    }
});

function initializeDashboardCarousel() {
    const track = document.getElementById('dashboard-carousel-track');
    const panels = track ? Array.from(track.querySelectorAll('.dashboard-carousel-panel')) : [];
    const previous = document.getElementById('dashboard-panel-previous');
    const next = document.getElementById('dashboard-panel-next');
    const position = document.getElementById('dashboard-panel-position');
    if (!track || panels.length < 2 || !previous || !next) return;

    let activePanel = 0;
    const titles = ['Jornada de Aprendizado', 'Conquistas Maker'];

    // Aceita índice ou o id do painel (ex.: 'panel-achievements') para que
    // links profundos usem o mesmo mecanismo dos botões do carrossel.
    const showPanel = (destino) => {
        const index = typeof destino === 'number'
            ? destino
            : panels.findIndex((panel) => panel.id === destino);
        if (index < 0) return;
        activePanel = Math.max(0, Math.min(index, panels.length - 1));
        track.style.transform = `translateX(-${activePanel * 100}%)`;
        panels.forEach((panel, panelIndex) => {
            const isActive = panelIndex === activePanel;
            panel.setAttribute('aria-hidden', String(!isActive));
            panel.inert = !isActive;
        });
        previous.disabled = activePanel === 0;
        next.disabled = activePanel === panels.length - 1;
        if (position) {
            position.textContent = `${titles[activePanel] || 'Painel'} · ${activePanel + 1} de ${panels.length}`;
        }
        previous.setAttribute('aria-label', activePanel === 1 ? 'Voltar para a Jornada de Aprendizado' : 'Mostrar painel anterior');
        next.setAttribute('aria-label', activePanel === 0 ? 'Ver Conquistas Maker' : 'Mostrar próximo painel');
    };

    previous.addEventListener('click', () => showPanel(activePanel - 1));
    next.addEventListener('click', () => showPanel(activePanel + 1));
    showPanel(0);
    return showPanel;
}

async function loadDiagnosticSummary() {
    const urlParams = new URLSearchParams(window.location.search);
    const card = document.getElementById('diagnostic-summary');
    const status = document.getElementById('diagnostic-summary-status');
    const description = document.getElementById('diagnostic-summary-description');
    const link = document.getElementById('diagnostic-summary-link');
    const linkText = document.getElementById('diagnostic-summary-link-text');
    if (!card || !status || !description || !link) return;

    try {
        const attempt = await TeacherMakersApi.getDiagnostic();
        const isCompleted = attempt && attempt.status === 'completed';

        card.dataset.status = isCompleted ? 'completed' : 'pending';
        card.classList.toggle('is-completed', isCompleted);
        card.classList.toggle('is-pending', !isCompleted);
        card.classList.remove('is-unavailable');

        status.textContent = isCompleted ? 'Concluído' : 'Pendente';
        if (isCompleted) {
            description.textContent = 'Sua linha de base diagnóstica já foi registrada. Você pode consultar suas respostas quando quiser. O pré-teste não altera seu progresso nas aulas.';
        } else {
            description.textContent = 'Registre sua linha de base diagnóstica. O pré-teste não altera seu progresso nas aulas.';
        }

        if (linkText) linkText.textContent = isCompleted ? 'Ver resultado' : 'Iniciar pré-teste';
        link.href = isCompleted ? 'pre-teste.html?view=result' : 'pre-teste.html';
        link.setAttribute('aria-label', isCompleted ? 'Consultar resultado do pré-teste' : 'Iniciar pré-teste diagnóstico');

        // REM-11 / D-38: ?view=result (quando o link do resumo existe) abre a
        // consulta de respostas do pré-teste. Só redireciona com resultado pronto.
        if (urlParams.get('view') === 'result' && isCompleted) {
            window.location.href = link.href;
            return;
        }
    } catch (error) {
        if (error.message && (error.message.includes('não foi configurado') || error.message.includes('indisponível'))) {
            card.dataset.status = 'unavailable';
            card.classList.remove('is-pending', 'is-completed');
            card.classList.add('is-unavailable');
            status.textContent = 'Indisponível';
            description.textContent = error.message;
            if (linkText) linkText.textContent = 'Indisponível';
        } else {
            card.dataset.status = 'pending';
            card.classList.add('is-pending');
            card.classList.remove('is-completed', 'is-unavailable');
            status.textContent = 'Pendente';
            description.textContent = 'Registre sua linha de base diagnóstica. O pré-teste não altera seu progresso nas aulas.';
            if (linkText) linkText.textContent = 'Iniciar pré-teste';
            link.href = 'pre-teste.html';
        }
    }
}

function renderAchievements(conquistas) {
    const list = document.getElementById('achievement-list');
    const countEl = document.getElementById('achievement-count-text');
    if (!list || !Array.isArray(conquistas)) return;

    const unlockedCount = conquistas.filter(c => c.desbloqueado).length;
    if (countEl) {
        countEl.textContent = `${unlockedCount} de ${conquistas.length} desbloqueadas`;
    }

    const escape = escapeHtmlObrigatorio;
    list.innerHTML = '';
    conquistas.forEach((badge) => {
        const item = document.createElement('div');
        item.className = `achievement-card ${badge.desbloqueado ? 'is-unlocked' : 'is-locked'}`;
        item.setAttribute('role', 'article');
        item.setAttribute('aria-label', `${badge.nome}: ${badge.desbloqueado ? 'desbloqueada' : 'bloqueada'}. ${badge.descricao}`);

        let iconSvg = '';
        if (badge.codigo === 'primeiro-circuito') {
            iconSvg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>`;
        } else if (badge.codigo === 'pensador-computacional') {
            iconSvg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a4 4 0 0 1 4 4c0 1.5-.8 2.8-2 3.5V11a2 2 0 0 1-2 2H8a2 2 0 0 0-2 2v1"></path><path d="M18 10a2 2 0 0 1 2 2v2a2 2 0 0 1-2 2h-1"></path><circle cx="12" cy="18" r="3"></circle></svg>`;
        } else {
            iconSvg = `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"></circle><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"></polyline></svg>`;
        }

        const chipHtml = badge.desbloqueado
            ? `<span class="achievement-badge-pill unlocked">
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                 Desbloqueada
               </span>`
            : `<span class="achievement-badge-pill locked">
                 <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                 Bloqueada
               </span>`;

        let footerHtml = '';
        if (badge.desbloqueado) {
            let dataFormatada = 'Prática confirmada';
            if (badge.dataConquista) {
                try {
                    const d = new Date(badge.dataConquista);
                    dataFormatada = `Conquistada em ${d.toLocaleDateString('pt-BR')}`;
                } catch (_) {}
            }
            footerHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg> <span>${dataFormatada}</span>`;
        } else {
            footerHtml = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg> <span>Conclua práticas para desbloquear</span>`;
        }

        item.innerHTML = `
            <div>
                <div class="achievement-card-top">
                    <div class="achievement-emblem">
                        ${iconSvg}
                    </div>
                    ${chipHtml}
                </div>
                <h3 class="achievement-title">${escape(badge.nome)}</h3>
                <p class="achievement-desc">${escape(badge.descricao)}</p>
            </div>
            <div class="achievement-card-footer">
                ${footerHtml}
            </div>
        `;

        list.appendChild(item);
    });
}

function renderStats(modulos) {
    const lista = Array.isArray(modulos) ? modulos : [];
    let user = {};
    try { user = JSON.parse(localStorage.getItem('tm_user')) || {}; } catch (_) { }
    const totalModulos = lista.length;
    
    let totalAulas = 0;
    let aulasConcluidas = 0;
    let totalPraticas = 0;
    let praticasConcluidas = 0;

    lista.forEach(m => {
        const ehIntro = m.isIntro;
        
        const aulasNaTrilha = (Array.isArray(m.trilha) ? m.trilha : []).filter(item => item.tipo === 'aula');
        const totalAulasModulo = aulasNaTrilha.length;
        const aulasConcluidasModulo = (ehIntro && user.onboarding_concluido) ? totalAulasModulo : aulasNaTrilha.filter(item => item.status === 'concluido').length;
        
        totalAulas += totalAulasModulo;
        aulasConcluidas += aulasConcluidasModulo;

        const praticasNaTrilha = (Array.isArray(m.trilha) ? m.trilha : []).filter(item => item.tipo === 'pratica');
        totalPraticas += praticasNaTrilha.length;
        praticasConcluidas += praticasNaTrilha.filter(item => item.status === 'concluido').length;
    });

    const modulosConcluidos = lista.filter(m => {
        const ehIntro = m.isIntro;
        return m.status === 'concluido' || (ehIntro && user.onboarding_concluido);
    }).length;
    
    
    const totalItensGlobal = lista.reduce((acc, m) => acc + (m.totalItens || 0), 0);
    const itensConcluidosGlobal = lista.reduce((acc, m) => {
        const ehIntro = m.isIntro;
        return acc + ((ehIntro && user.onboarding_concluido) ? (m.totalItens || 0) : (m.itensConcluidos || 0));
    }, 0);

    const progressoGlobal = totalItensGlobal > 0 ? Math.round((itensConcluidosGlobal / totalItensGlobal) * 100) : 0;

    
    const statAulas = document.getElementById('stat-aulas');
    const statAulasFill = document.getElementById('stat-aulas-fill');
    const statPraticas = document.getElementById('stat-praticas');
    const statPraticasFill = document.getElementById('stat-praticas-fill');
    const statModulos = document.getElementById('stat-modulos');
    const statModulosFill = document.getElementById('stat-modulos-fill');
    const globalProgressPct = document.getElementById('global-progress-pct');
    const globalProgressFill = document.getElementById('global-progress-fill');

    if (statAulas) statAulas.textContent = aulasConcluidas;
    const aulasDeText = document.querySelector('#stat-aulas + .stat-of');
    if (aulasDeText) aulasDeText.textContent = `de ${totalAulas}`;
    if (statAulasFill) statAulasFill.style.width = `${totalAulas > 0 ? (aulasConcluidas / totalAulas) * 100 : 0}%`;

    if (statPraticas) statPraticas.textContent = praticasConcluidas;
    const praticasDeText = document.querySelector('#stat-praticas + .stat-of');
    if (praticasDeText) praticasDeText.textContent = `de ${totalPraticas}`;
    if (statPraticasFill) statPraticasFill.style.width = `${totalPraticas > 0 ? (praticasConcluidas / totalPraticas) * 100 : 0}%`;

    if (statModulos) statModulos.textContent = modulosConcluidos;
    if (statModulosFill) statModulosFill.style.width = `${totalModulos > 0 ? (modulosConcluidos / totalModulos) * 100 : 0}%`;
    
    if (globalProgressPct) globalProgressPct.textContent = `${progressoGlobal}%`;
    if (globalProgressFill) globalProgressFill.style.width = `${progressoGlobal}%`;

    if (typeof window.setSidebarProgress === 'function') {
        window.setSidebarProgress(progressoGlobal);
    }
}

function updateContinueLearning(modulos) {
    const lista = Array.isArray(modulos) ? modulos : [];
    let user = {};
    try { user = JSON.parse(localStorage.getItem('tm_user')) || {}; } catch (_) { }

    const trilhaPlana = [];
    lista.forEach(modulo => {
        const ehIntro = modulo.isIntro;
        (Array.isArray(modulo.trilha) ? modulo.trilha : []).forEach(item => {
            // O onboarding concluído encerra a introdução, mas não autoriza
            // módulos bloqueados pelo pré-teste: o CTA nunca pode apontar para
            // um item que o backend recusaria (403).
            const status = (ehIntro && user.onboarding_concluido) ? 'concluido' : item.status;
            trilhaPlana.push({
                ...item,
                status,
                isIntro: !!ehIntro,
                bloqueado: !!modulo.bloqueado,
                moduloId: modulo.id,
                moduloTitulo: modulo.titulo
            });
        });
    });

    const itemAtual = trilhaPlana.find(i => i.status !== 'concluido' && !i.bloqueado) || null;
    const hero = document.getElementById('continue-learning');
    const titleEl = document.getElementById('continue-mod-title');
    const subEl = document.getElementById('continue-aula-title');
    const btnText = document.getElementById('btn-continue-text');
    const btnContinue = document.getElementById('btn-continue');

    // Tudo concluído (ou só restam módulos bloqueados): não compete com o
    // cartão do pré-teste nem com as conquistas.
    if (!itemAtual) {
        if (hero) hero.style.display = 'none';
        if (btnContinue) btnContinue.onclick = null;
        return;
    }

    if (hero) hero.style.display = '';
    if (titleEl) titleEl.textContent = itemAtual.moduloTitulo;
    if (subEl) subEl.textContent = getContentItemLabel(itemAtual, itemAtual.isIntro) + ' · ' + itemAtual.titulo;
    if (btnText) {
        const jaIniciou = trilhaPlana.some(i => i.status === 'concluido');
        btnText.textContent = jaIniciou ? 'Continuar' : 'Comece por aqui';
    }

    if (btnContinue) {
        btnContinue.onclick = (e) => {
            e.preventDefault();
            registrarPrimeiroCliqueModulo('cta');
            handleItemClick(itemAtual);
        };
    }
}

function ensureModuleContentModal() {
    let overlay = document.getElementById('module-content-modal');
    if (overlay) return overlay;

    overlay = document.createElement('div');
    overlay.id = 'module-content-modal';
    overlay.className = 'modal-overlay content-modal-overlay';
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
        <div class="modal content-modal" role="dialog" aria-modal="true" aria-labelledby="module-content-title">
            <div class="content-modal-header">
                <div>
                    <span class="content-modal-kicker">Conteúdos do módulo</span>
                    <h2 class="content-modal-title" id="module-content-title"></h2>
                    <p class="content-modal-desc" id="module-content-desc"></p>
                </div>
                <button class="content-modal-close" type="button" aria-label="Fechar modal">
                    ${window.icons && icons.x ? icons.x : '&times;'}
                </button>
            </div>
            <div class="content-modal-progress">
                <p><span>Progresso</span> <strong id="module-content-progress-text">0%</strong></p>
                <div class="s-progress-bar">
                    <div class="s-progress-fill" id="module-content-progress-fill" style="width:0%;"></div>
                </div>
            </div>
            <div class="content-modal-list" id="module-content-list"></div>
        </div>
    `;

    const closeModal = () => {
        overlay.classList.remove('open');
        overlay.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        // Teclado: devolve o foco a quem abriu o modal (aria-modal exige isso).
        if (ultimoFocoAntesModal && typeof ultimoFocoAntesModal.focus === 'function'
            && document.contains(ultimoFocoAntesModal)) {
            try { ultimoFocoAntesModal.focus(); } catch (_) { }
        }
        ultimoFocoAntesModal = null;
    };

    overlay.addEventListener('click', (event) => {
        if (event.target === overlay) closeModal();
    });
    overlay.querySelector('.content-modal-close')?.addEventListener('click', closeModal);
    document.addEventListener('keydown', (event) => {
        if (!overlay.classList.contains('open')) return;
        if (event.key === 'Escape') {
            closeModal();
            return;
        }
        if (event.key !== 'Tab') return;
        // Trap de foco sem depender de layout: em jsdom getClientRects() é vazio
        // e o trap simplesmente não atua; no navegador ele circula pelos alvos visíveis.
        const alvos = Array.from(overlay.querySelectorAll(
            'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )).filter((el) => typeof el.getClientRects !== 'function' ? true : el.getClientRects().length > 0);
        if (!alvos.length) return;
        const primeiro = alvos[0];
        const ultimo = alvos[alvos.length - 1];
        if (event.shiftKey && document.activeElement === primeiro) {
            event.preventDefault();
            ultimo.focus();
        } else if (!event.shiftKey && document.activeElement === ultimo) {
            event.preventDefault();
            primeiro.focus();
        }
    });

    document.body.appendChild(overlay);
    return overlay;
}

function openModuleContentModal({ title, description, progress, color, aulasHTML }) {
    const overlay = ensureModuleContentModal();
    const titleEl = overlay.querySelector('#module-content-title');
    const descEl = overlay.querySelector('#module-content-desc');
    const progressText = overlay.querySelector('#module-content-progress-text');
    const progressFill = overlay.querySelector('#module-content-progress-fill');
    const listEl = overlay.querySelector('#module-content-list');

    if (titleEl) titleEl.textContent = title;
    if (descEl) descEl.textContent = description || 'Conteúdos da formação.';
    if (progressText) progressText.textContent = `${progress}%`;
    if (progressFill) {
        progressFill.style.width = `${progress}%`;
        progressFill.style.background = corSegura(color);
    }
    if (listEl) {
        listEl.innerHTML = aulasHTML;
        // Substitui o antigo onclick inline: o id vem de data-* (escapado na
        // construção do HTML) e nunca é interpolado em código executável.
        listEl.querySelectorAll('a[data-item-id][data-storage-key]').forEach((anchor) => {
            anchor.addEventListener('click', () => {
                registrarPrimeiroCliqueModulo('item-modal');
                sessionStorage.setItem(anchor.dataset.storageKey, anchor.dataset.itemId);
            });
        });
    }

    ultimoFocoAntesModal = document.activeElement;
    overlay.classList.add('open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    overlay.querySelector('.content-modal-close')?.focus();
}

function getContentTopicTitle(item) {
    if (item.tipo === 'aula') return item.titulo;
    return item.titulo.replace(/^Prática\s+[^:]+:\s*/i, '');
}

function getContentItemLabel(item, isIntro) {
    if (item.tipo === 'aula') {
        return isIntro ? 'Introdução' : `Aula ${item.ordem}`;
    }

    const match = item.titulo.match(/^(Prática\s+[^:]+)/i);
    return match ? match[1] : 'Prática';
}

function buildContentActionHtml(item, isItemLocked, isItemDone, isIntro) {
    let btnText = 'Iniciar';
    let btnClass = 'btn-primary';
    let btnAttr = '';

    if (isItemDone) {
        btnText = item.tipo === 'pratica' ? 'Fazer novamente' : 'Assistir novamente';
        btnClass = 'btn-outline';
    } else if (isItemLocked) {
        const lockIcon = icon('lock');
        btnText = `Bloqueado <span style="margin-left: 0.35rem; display: inline-flex; align-items: center; vertical-align: middle;">${lockIcon}</span>`;
        btnClass = 'btn-locked';
        btnAttr = 'disabled';
    }

    const isPratica = item.tipo === 'pratica';
    let link;
    if (isPratica) {
        link = `praticas.html?id=${item.id}`;
    } else if (isIntro) {
        link = 'introducao.html';
    } else {
        link = `aula.html?id=${item.id}`;
    }
    const storageKey = isPratica ? 'tm_current_pratica_id' : 'tm_current_aula_id';
    // REM-11 / S-06: sem onclick inline. O id da API viaja em data-* escapado e
    // é lido por listener (ver openModuleContentModal).
    return isItemLocked
        ? `<button class="btn ${btnClass} btn-sm" ${btnAttr} style="opacity: 0.6; background: transparent; border: 1px solid var(--border); color: var(--text-muted); cursor: not-allowed;">${btnText}</button>`
        : `<a href="${escapeHtmlObrigatorio(link)}" class="btn ${btnClass} btn-sm" data-storage-key="${escapeHtmlObrigatorio(storageKey)}" data-item-id="${escapeHtmlObrigatorio(String(item.id ?? ''))}">${btnText}</a>`;
}

function renderHomeModulesGrid(modulos) {
    const gridEl = document.getElementById('home-modules-grid');
    if (!gridEl) return;
    const escape = escapeHtmlObrigatorio;
    gridEl.innerHTML = '';
    gridEl.removeAttribute('aria-busy');
    
    let currentFound = false;
    let startFound = false;
    let pendingReturnModal = null;
    const returnModuleId = sessionStorage.getItem('tm_return_module_id');
    const returnAulaId = sessionStorage.getItem('tm_return_aula_id');

    (Array.isArray(modulos) ? modulos : []).forEach(mod => {
        const ehIntro = mod.isIntro;
        // Cor da API nunca entra direto em `style`: allowlist antes da interpolação.
        const corModulo = corSegura(mod.cor);
        const user = typeof TeacherMakersApi !== 'undefined' ? TeacherMakersApi.getUser() : {};
        const forcarModuloConcluido = ehIntro && user.onboarding_concluido;

        
        const cleanTitle = ehIntro ? 'Introdução' : 'Módulo ' + mod.id + ': ' + mod.titulo.replace(/^Módulo\s+\d+:\s*/i, '');
        
        
        const trilha = mod.trilha || [];
        const totalItens = trilha.length;
        const itensConcluidos = forcarModuloConcluido ? totalItens : trilha.filter(item => item.status === 'concluido').length;
        const progresso = totalItens ? Math.round((itensConcluidos / totalItens) * 100) : (forcarModuloConcluido ? 100 : 0);
        
        const moduloConcluido = forcarModuloConcluido || progresso === 100;
        const moduloAtual = !mod.bloqueado && !moduloConcluido && progresso > 0;
        const moduloBloqueado = !!mod.bloqueado;
        
        
        const el = document.createElement('div');
        el.className = `syllabus-card${moduloBloqueado ? ' locked' : ''}`;
        
        
        let aulasHTML = '<div class="module-modal-drawers">';
        
        for (let i = 0; i < trilha.length; i++) {
            const item = trilha[i];
            const groupItems = [item];

            if (item.tipo === 'aula' && trilha[i + 1]?.tipo === 'pratica') {
                groupItems.push(trilha[i + 1]);
                i++;
            }

            let grupoTemAtual = false;
            let grupoConcluido = true;
            const groupRows = groupItems.map(groupItem => {
                const itemConcluido = forcarModuloConcluido || groupItem.status === 'concluido';
                // Causa-raiz PB-04: sem o guard de bloqueio, o primeiro item de um
                // módulo bloqueado ganhava link "Iniciar" ativo (inclusive no
                // modal aberto pelo retorno da aula) e gerava 403 no backend.
                const itemAtualCheck = !moduloBloqueado && !forcarModuloConcluido
                    && !currentFound && groupItem.status !== 'concluido';
                if (itemAtualCheck) currentFound = true;

                const itemBloqueado = !itemConcluido && !itemAtualCheck;
                const actionHtml = buildContentActionHtml(groupItem, itemBloqueado, itemConcluido, ehIntro);
                grupoTemAtual = grupoTemAtual || itemAtualCheck;
                grupoConcluido = grupoConcluido && itemConcluido;

                return `
                    <div class="module-drawer-row ${itemConcluido ? 'done' : ''} ${itemAtualCheck ? 'current' : ''}">
                        <div class="module-drawer-info">
                            <span class="aula-module-tag">${groupItem.tipo === 'pratica' ? 'Prática' : 'Aula'}</span>
                            <p class="aula-title">${escape(getContentItemLabel(groupItem, ehIntro))}</p>
                        </div>
                        <div class="aula-action">
                            ${actionHtml}
                        </div>
                    </div>
                `;
            }).join('');

            const topicTitle = getContentTopicTitle(item);
            const statusTopico = grupoConcluido ? 'Concluído' : (grupoTemAtual ? 'Em andamento' : '');
            const drawerIcon = icon('chevronDown', 16);
            const shouldOpenOnReturn = returnAulaId && groupItems.some(groupItem => groupItem.tipo === 'aula' && String(groupItem.id) === String(returnAulaId));

            aulasHTML += `
                <details class="module-content-drawer ${grupoConcluido ? 'done' : ''} ${grupoTemAtual ? 'current' : ''}" ${shouldOpenOnReturn ? 'open' : ''}>
                    <summary>
                        <span class="module-drawer-title">${escape(topicTitle)}</span>
                        <span class="module-drawer-status">${statusTopico}</span>
                        <span class="module-drawer-icon">${drawerIcon}</span>
                    </summary>
                    <div class="module-drawer-body">
                        ${groupRows}
                    </div>
                </details>
            `;
        }
        aulasHTML += '</div>';

        
        let statusBadge = '';
        if (moduloConcluido) statusBadge = '<span class="syllabus-badge badge-done">Concluído</span>';
        else if (moduloAtual) statusBadge = '<span class="syllabus-badge badge-current">Em Andamento</span>';
        else if (moduloBloqueado) statusBadge = '<span class="syllabus-badge badge-locked">Bloqueado</span>';
        else if (!startFound) {
            statusBadge = '<span class="syllabus-badge badge-start">Comece por Aqui</span>';
            startFound = true;
        }

        
        let modBtnText = 'Iniciar';
        let modBtnClass = 'btn-primary';
        let modBtnAttr = '';

        if (moduloConcluido) {
            modBtnText = 'Ver conteúdos';
            modBtnClass = 'btn-outline';
        } else if (moduloBloqueado) {
            const lockIcon = icon('lock');
            modBtnText = `Bloqueado <span style="margin-left: 0.35rem; display: inline-flex; align-items: center; vertical-align: middle;">${lockIcon}</span>`;
            modBtnClass = 'btn-locked';
            modBtnAttr = 'disabled';
        }

        if (!moduloBloqueado && !moduloConcluido) {
            modBtnText = moduloAtual ? 'Continuar' : 'Ver conteúdos';
        }

        const openIcon = icon('arrowRight', 16);
        
        el.innerHTML = `
            <div class="syllabus-header" style="align-items:flex-start; flex-direction:column; gap:1.2rem;">
                <div class="syllabus-info" style="width: 100%;">
                    <div class="syllabus-badge-row">
                        ${statusBadge}
                    </div>
                    <h3 class="syllabus-title">${escape(cleanTitle)}</h3>
                    <p class="syllabus-desc" style="color: var(--text-muted); font-size: 0.9rem; margin-top: 0.25rem;">${escape(mod.descricao || 'Conteúdos da formação.')}</p>
                </div>
                
                <div class="syllabus-progress" style="width: 100%;">
                    <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.35rem; display:flex; justify-content:space-between;"><span>Progresso</span> <span>${progresso}%</span></p>
                    <div class="s-progress-bar" style="width: 100%; display: block; height: 8px;">
                        <div class="s-progress-fill" style="width:${progresso}%; background:${corModulo}; height: 100%;"></div>
                    </div>
                </div>

                <div class="aula-action" style="width: 100%;">
                    <button class="btn ${modBtnClass} btn-sm module-action-btn" ${modBtnAttr} style="display:flex; align-items:center; justify-content:center; gap:0.5rem; width:100%; ${moduloBloqueado ? 'opacity:0.6; cursor:not-allowed;' : ''}">${modBtnText} ${!moduloBloqueado ? openIcon : ''}</button>
                </div>
            </div>
        `;

        const header = el.querySelector('.syllabus-header');
        const modBtn = el.querySelector('.module-action-btn');
        
        const openModal = (e) => {
            if (e) e.stopPropagation();
            if (!moduloBloqueado) {
                if (e && typeof e.type === 'string') registrarPrimeiroCliqueModulo('card');
                openModuleContentModal({
                    title: cleanTitle,
                    description: mod.descricao,
                    progress: progresso,
                    color: corModulo,
                    aulasHTML
                });
            }
        };

        header.style.cursor = moduloBloqueado ? 'default' : 'pointer';
        header.addEventListener('click', openModal);
        modBtn?.addEventListener('click', openModal);
        
        gridEl.appendChild(el);

        if (returnModuleId && String(mod.id) === String(returnModuleId) && !moduloBloqueado) {
            pendingReturnModal = {
                title: cleanTitle,
                description: mod.descricao,
                progress: progresso,
                color: corModulo,
                aulasHTML
            };
        }
    });

    if (pendingReturnModal) {
        openModuleContentModal(pendingReturnModal);
        sessionStorage.removeItem('tm_return_module_id');
        sessionStorage.removeItem('tm_return_aula_id');
    }
}

function handleItemClick(item) {
    if (!item) return;

    // Causa-raiz PB-04: o CTA principal e o modal levavam o mesmo item da
    // introdução a destinos diferentes (aula.html x introducao.html), pulando
    // o fluxo de onboarding/pré-teste. Mantém os dois caminhos equivalentes.
    if (item.isIntro) {
        window.location.href = 'introducao.html';
        return;
    }

    if (item.id === undefined || item.id === null) {
        renderDashboardError(new Error('Este item não possui um ID válido no banco de dados.'));
        return;
    }

    if (item.tipo === 'aula') {
        sessionStorage.setItem('tm_current_aula_id', item.id);
        window.location.href = `aula.html?id=${item.id}`;
    } else {
        sessionStorage.setItem('tm_current_pratica_id', item.id);
        window.location.href = `praticas.html?id=${item.id}`;
    }
}
