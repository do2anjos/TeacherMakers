let dadosAulaAtual = null;
let indiceQuestaoAtual = 0;
let indiceRespostaSelecionada = -1;
let lastFocusedBeforeModal = null;
let estadoEtapaAula = {
    videoConcluido: false,
    resumoConcluido: false,
    quizConcluido: false
};

// Fail-closed: se api.js não tiver carregado, aborta a renderização em vez de
// degradar silenciosamente para identidade (que reintroduziria o XSS).
function escapeHtmlObrigatorio(value) {
    if (typeof window.tmEscapeHtml !== 'function') {
        throw new Error('Helper de escape indisponível; renderização abortada por segurança.');
    }
    return window.tmEscapeHtml(value);
}

function initAulaIcons() {
    if (typeof icons === 'undefined') return;

    injectIcon('chevron-icon', icons.chevronDown);
    injectIcon('di-icon-user', icons.user);
    injectIcon('di-icon-settings', icons.settings);
    injectIcon('di-icon-moon', icons.moon);
    injectIcon('di-icon-logout', icons.logOut);
    injectIcon('icon-back', icons.arrowLeft);
    injectIcon('icon-step-video', icons.video);
    injectIcon('icon-step-resumo', icons.book);
    injectIcon('icon-step-quiz', icons.checkCircle);
    injectIcon('icon-submit-quiz', icons.checkCircle);
    injectIcon('icon-video-play', icons.play);
    injectIcon('icon-complete-video', icons.check);
    injectIcon('icon-complete-resumo', icons.check);
}

document.addEventListener('DOMContentLoaded', async () => {
    initAulaIcons();

    const user = JSON.parse(localStorage.getItem('tm_user'));
    if (!user || !TeacherMakersApi.getToken()) {
        window.location.href = 'Login.html';
        return;
    }

    const urlParams = new URLSearchParams(window.location.search);
    let aulaId = urlParams.get('id');

    if (!aulaId) {
        aulaId = sessionStorage.getItem('tm_current_aula_id');
    }

    if (!aulaId) {
        alert('ID da aula não encontrado. Por favor, tente acessar novamente a partir da página inicial.');
        window.location.href = 'home.html';
        return;
    }

    try {
        dadosAulaAtual = await TeacherMakersApi.getAulaDetalhes(aulaId);

        if (!dadosAulaAtual) {
            throw new Error('API retornou vazio para o ID: ' + aulaId);
        }

        renderAula(dadosAulaAtual);
        loadAulaStepState();
        updateAulaStepSidebar();
        initQuiz();
    } catch (erro) {
        alert('Erro ao carregar a aula. Por favor, tente novamente mais tarde.');
        return;
    }

    setupAulaUI();
});

function renderAula(aula) {
    document.title = `Aula ${aula.ordem}: ${aula.titulo} - TeacherMakers`;

    const greetingTitle = document.querySelector('.dash-greeting-title');
    const headerModulo = document.getElementById('header-modulo');

    if (greetingTitle) greetingTitle.textContent = aula.modulo_titulo || 'Módulo';
    if (headerModulo) headerModulo.textContent = aula.titulo || 'Aula';

    const titleEl = document.getElementById('aula-title');
    const subtitleEl = document.getElementById('aula-subtitle');

    if (titleEl) titleEl.textContent = `Aula ${aula.ordem}: ${aula.titulo}`;
    if (subtitleEl) subtitleEl.textContent = aula.subtitulo;

    const videoTitle = document.getElementById('video-title');
    const videoDesc = document.getElementById('video-desc');
    const resumoContent = document.getElementById('resumo-content');

    if (videoTitle) videoTitle.textContent = aula.video_titulo || aula.titulo;
    if (videoDesc) videoDesc.textContent = aula.descricao;

    const videoWrapper = document.querySelector('.video-placeholder');
    if (videoWrapper) {
        // REM-22: só aceitar URLs absolutas http(s); qualquer outro valor cai no
        // estado visível de indisponibilidade (nunca vira src de <video>).
        let videoUrl = null;
        const urlVideoBruta = typeof aula.url_video === 'string' ? aula.url_video.trim() : '';
        if (urlVideoBruta) {
            try {
                const parsed = new URL(urlVideoBruta);
                if (parsed.protocol === 'http:' || parsed.protocol === 'https:') videoUrl = parsed.href;
            } catch (_) { /* URL inválida: mantém o fallback abaixo */ }
        }

        videoWrapper.replaceChildren();
        if (videoUrl) {
            const video = document.createElement('video');
            video.controls = true;
            video.preload = 'metadata';
            video.src = videoUrl;
            video.setAttribute('aria-label', `Vídeo da aula: ${aula.video_titulo || aula.titulo}`);
            video.style.width = '100%';
            video.style.height = '100%';
            video.style.borderRadius = '12px';
            videoWrapper.appendChild(video);
        } else {
            const aviso = document.createElement('p');
            aviso.className = 'video-unavailable';
            aviso.textContent = 'Vídeo ainda não disponível para esta aula.';
            videoWrapper.setAttribute('aria-label', 'Vídeo da aula ainda não disponível');
            videoWrapper.appendChild(aviso);
        }
    }

    if (resumoContent) {
        // Conteúdo tratado como texto: evita injeção de HTML vindo da API.
        resumoContent.replaceChildren();
        const paragraph = document.createElement('p');
        paragraph.textContent = aula.resumo || aula.descricao || 'Resumo em preparação.';
        resumoContent.appendChild(paragraph);
    }
}

function getAulaUserId() {
    try {
        if (typeof TeacherMakersApi !== 'undefined' && typeof TeacherMakersApi.getUser === 'function') {
            const user = TeacherMakersApi.getUser();
            if (user && user.id !== undefined && user.id !== null && user.id !== '') return String(user.id);
        }
    } catch (_) { /* API indisponível: usa a chave legada */ }
    return null;
}

function getLegacyAulaStepKey(etapa) {
    return `tm_aula_${dadosAulaAtual.id}_${etapa}_done`;
}

// REM-38: escrita sempre escopada por usuário. A chave legada é lida como
// migração suave, nunca apagada nem reescrita — estado de outro usuário intacto.
function getAulaStepKey(etapa) {
    const userId = getAulaUserId();
    return userId ? `tm_aula_${userId}_${dadosAulaAtual.id}_${etapa}_done` : getLegacyAulaStepKey(etapa);
}

function loadAulaStepState() {
    if (!dadosAulaAtual) return;
    if (dadosAulaAtual.status === 'concluido') {
        estadoEtapaAula.videoConcluido = true;
        estadoEtapaAula.resumoConcluido = true;
        estadoEtapaAula.quizConcluido = true;
        return;
    }

    const stored = (etapa) => {
        try {
            if (localStorage.getItem(getAulaStepKey(etapa)) === '1') return true;
            return localStorage.getItem(getLegacyAulaStepKey(etapa)) === '1';
        } catch (_) { return false; }
    };
    estadoEtapaAula.videoConcluido = !!dadosAulaAtual.video_assistido || stored('video');
    estadoEtapaAula.resumoConcluido = stored('resumo');
    estadoEtapaAula.quizConcluido = stored('quiz');
}

function saveAulaStepState(etapa) {
    if (etapa === 'video') estadoEtapaAula.videoConcluido = true;
    if (etapa === 'resumo') estadoEtapaAula.resumoConcluido = true;
    if (etapa === 'quiz') estadoEtapaAula.quizConcluido = true;
    if (dadosAulaAtual && ['video', 'resumo', 'quiz'].includes(etapa)) {
        try { localStorage.setItem(getAulaStepKey(etapa), '1'); } catch (_) { /* armazenamento indisponível */ }
    }
    updateAulaStepSidebar();
}

function setActiveAulaStep(etapa) {
    document.querySelectorAll('.tab-pane').forEach(pane => pane.classList.remove('active'));
    document.getElementById(`pane-${etapa}`)?.classList.add('active');

    document.querySelectorAll('.aula-step-link').forEach(btn => btn.classList.remove('active'));
    document.querySelector(`[data-step="${etapa}"]`)?.classList.add('active');
}

function updateAulaStepSidebar() {
    const videoBtn = document.getElementById('step-video-btn');
    const resumoBtn = document.getElementById('step-resumo-btn');
    const quizBtn = document.getElementById('step-quiz-btn');

    videoBtn?.classList.toggle('done', estadoEtapaAula.videoConcluido);

    if (resumoBtn) {
        resumoBtn.disabled = !estadoEtapaAula.videoConcluido;
        resumoBtn.classList.toggle('locked', !estadoEtapaAula.videoConcluido);
        resumoBtn.classList.toggle('done', estadoEtapaAula.resumoConcluido);
    }

    if (quizBtn) {
        quizBtn.disabled = !estadoEtapaAula.resumoConcluido;
        quizBtn.classList.toggle('locked', !estadoEtapaAula.resumoConcluido);
        quizBtn.classList.toggle('done', estadoEtapaAula.quizConcluido);
    }
}

function openQuizModal() {
    if (!estadoEtapaAula.resumoConcluido) return;
    const wrapper = document.getElementById('quiz-modal-wrapper');
    const dialog = wrapper?.querySelector('.intro-modal');
    if (!wrapper || !dialog) return;

    lastFocusedBeforeModal = document.activeElement;
    wrapper.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    wrapper.setAttribute('role', 'dialog');
    wrapper.setAttribute('aria-modal', 'true');
    wrapper.setAttribute('aria-label', 'Quiz da aula');

    const focusables = () => Array.from(dialog.querySelectorAll('button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
        .filter((el) => el.offsetParent !== null || el.type === 'radio');
    // PB-02: focar o enunciado da questão dá o contexto ao leitor de tela antes
    // das alternativas; o título tem tabindex="-1" e por isso não entra no trap.
    if (!focarEnunciadoQuiz()) {
        const firstFocusable = focusables()[0];
        if (firstFocusable && typeof firstFocusable.focus === 'function') firstFocusable.focus();
    }

    wrapper.onkeydown = (event) => {
        if (event.key === 'Escape') {
            event.preventDefault();
            closeQuizModal();
            return;
        }
        if (event.key !== 'Tab') return;
        const list = focusables();
        if (!list.length) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
        }
    };
}

// PB-02: o enunciado é atualizado dinamicamente (showQuestion). Focá-lo mantém
// o foco dentro do diálogo quando se avança de questão — sem isso o elemento
// focado é removido do DOM e o foco cai no <body>.
function focarEnunciadoQuiz() {
    const wrapper = document.getElementById('quiz-modal-wrapper');
    if (!wrapper || wrapper.style.display === 'none') return false;
    const titulo = document.getElementById('quiz-question-title');
    if (!titulo || typeof titulo.focus !== 'function') return false;
    titulo.focus({ preventScroll: true });
    return document.activeElement === titulo;
}

function closeQuizModal() {
    const wrapper = document.getElementById('quiz-modal-wrapper');
    if (!wrapper) return;
    wrapper.style.display = 'none';
    wrapper.onkeydown = null;
    document.body.style.overflow = '';
    if (lastFocusedBeforeModal && typeof lastFocusedBeforeModal.focus === 'function') {
        lastFocusedBeforeModal.focus();
    }
}

function initQuiz() {
    if (!dadosAulaAtual.quiz || dadosAulaAtual.quiz.length === 0) return;
    indiceQuestaoAtual = 0;
    showQuestion();
}

function showQuestion() {
    const container = document.getElementById('quiz-container');
    const questions = dadosAulaAtual.quiz;
    const q = questions[indiceQuestaoAtual];
    const total = questions.length;

    const progText = document.getElementById('quiz-progress-text');
    const progFill = document.getElementById('quiz-progress-fill');

    if (progText) progText.textContent = `Questão ${indiceQuestaoAtual + 1} de ${total}`;
    if (progFill) {
        progFill.style.width = `${((indiceQuestaoAtual + 1) / total) * 100}%`;
    }

    document.getElementById('btn-verificar').style.display = 'inline-flex';
    document.getElementById('btn-verificar').disabled = true;
    document.getElementById('btn-next').style.display = 'none';
    document.getElementById('btn-concluir').style.display = 'none';
    indiceRespostaSelecionada = -1;

    const htmlOpcoes = q.opcoes.map((opt) => `
        <label class="quiz-opt">
          <input type="radio" name="quiz_q" value="${escapeHtmlObrigatorio(opt.id)}">
          <span class="quiz-opt-marker" aria-hidden="true"></span>
          <span class="quiz-opt-text">${escapeHtmlObrigatorio(opt.texto)}</span>
        </label>
    `).join('');

    container.innerHTML = `
        <div class="quiz-question animate-fade-in-up">
            <h4 id="quiz-question-title" tabindex="-1">${indiceQuestaoAtual + 1}. ${escapeHtmlObrigatorio(q.pergunta)}</h4>
            <div class="quiz-options" role="radiogroup" aria-labelledby="quiz-question-title">
                ${htmlOpcoes}
            </div>
        </div>
    `;

    container.querySelectorAll('input[name="quiz_q"]').forEach((input) => {
        input.addEventListener('change', () => {
            window.selectOption(Number(input.value), input.closest('.quiz-opt'));
        });
    });

    // Na abertura/showQuestion inicial (modal fechado) não se rouba o foco da
    // página; quando o diálogo está aberto, o foco volta ao novo enunciado.
    focarEnunciadoQuiz();
}

window.selectOption = (opcaoId, el) => {
    if (!el) return;
    const allOpts = document.querySelectorAll('.quiz-opt');
    allOpts.forEach(opt => opt.classList.remove('selected'));
    el.classList.add('selected');
    indiceRespostaSelecionada = opcaoId;
    document.getElementById('btn-verificar').disabled = false;
};

async function handleCheckAnswer() {
    const question = dadosAulaAtual.quiz[indiceQuestaoAtual];
    const btn = document.getElementById('btn-verificar');

    btn.disabled = true;

    try {
        const resultado = await TeacherMakersApi.submeterQuiz(question.id, indiceRespostaSelecionada);
        const sobreposicao = showFeedbackToast(resultado.acertou);
        // PB-02: o botão é desabilitado ao enviar; sem isso o foco cai no body.
        focarEnunciadoQuiz();

        setTimeout(() => {
            dismissToast(sobreposicao);
            if (resultado.acertou) {
                if (indiceQuestaoAtual < dadosAulaAtual.quiz.length - 1) {
                    indiceQuestaoAtual++;
                    showQuestion();
                } else {
                    document.getElementById('btn-verificar').style.display = 'none';
                    const btnConcluir = document.getElementById('btn-concluir');
                    btnConcluir.style.display = 'inline-flex';
                    // PB-02: o botão que tinha o foco acabou de ser ocultado.
                    btnConcluir.focus({ preventScroll: true });
                    saveAulaStepState('quiz');
                }
            } else {
                btn.disabled = false;
            }
        }, 1500);
    } catch (erro) {
        alert(erro.message);
        btn.disabled = false;
    }
}

async function handleFinishAula() {
    try {
        await TeacherMakersApi.concluirAula(dadosAulaAtual.id);

        if (dadosAulaAtual && typeof dadosAulaAtual.ordem !== 'undefined') {
            sessionStorage.setItem(`aula${dadosAulaAtual.ordem}_concluida`, 'true');
        }

        try { window.dispatchEvent(new Event('tm:progress-updated')); } catch (e) {}
        if (typeof window.updateSidebarProgress === 'function') window.updateSidebarProgress();

        sessionStorage.setItem('tm_return_module_id', dadosAulaAtual.modulo_id);
        sessionStorage.setItem('tm_return_aula_id', dadosAulaAtual.id);
        window.location.href = 'home.html';
    } catch (erro) {
        alert('Erro ao salvar progresso: ' + erro.message);
    }
}

function setupAulaUI() {
    // PB-02 (axe label-content-name-mismatch): o aria-label dizia "Marcar vídeo
    // como concluído", mas o texto visível é "Marcar como concluído". Remover o
    // rótulo redundante faz o nome acessível coincidir com o texto visível.
    const btnConcluirVideo = document.getElementById('complete-video-btn');
    if (btnConcluirVideo && btnConcluirVideo.textContent.trim()) {
        btnConcluirVideo.removeAttribute('aria-label');
    }

    document.getElementById('btn-verificar')?.addEventListener('click', handleCheckAnswer);
    document.getElementById('btn-next')?.addEventListener('click', () => {
        indiceQuestaoAtual++;
        showQuestion();
    });
    document.getElementById('btn-concluir')?.addEventListener('click', handleFinishAula);

    document.getElementById('step-video-btn')?.addEventListener('click', () => setActiveAulaStep('video'));
    document.getElementById('step-resumo-btn')?.addEventListener('click', () => {
        if (estadoEtapaAula.videoConcluido) setActiveAulaStep('resumo');
    });
    document.getElementById('step-quiz-btn')?.addEventListener('click', openQuizModal);

    document.getElementById('complete-video-btn')?.addEventListener('click', () => {
        saveAulaStepState('video');
        setActiveAulaStep('resumo');
    });

    document.getElementById('complete-resumo-btn')?.addEventListener('click', () => {
        saveAulaStepState('resumo');
        openQuizModal();
    });

    document.getElementById('back-to-video-btn')?.addEventListener('click', () => setActiveAulaStep('video'));

    document.getElementById('close-quiz-btn')?.addEventListener('click', closeQuizModal);
}

function showFeedbackToast(estaCorreto) {
    const sobreposicao = document.createElement('div');
    sobreposicao.className = 'toast-overlay active';
    // PB-02: o feedback era apenas visual e ficava fora de qualquer landmark.
    // Como região viva dentro de <main>, é anunciado e não gera nó órfão no axe.
    sobreposicao.setAttribute('role', 'status');
    sobreposicao.setAttribute('aria-live', 'polite');
    sobreposicao.setAttribute('aria-atomic', 'true');
    const toast = document.createElement('div');
    toast.className = 'toast-card';

    // REM-11: cores vindas do tema, para o toast acompanhar o modo escuro.
    const bg = estaCorreto ? 'var(--feedback-ok-bg)' : 'var(--feedback-err-bg)';
    const border = estaCorreto ? 'var(--feedback-ok-border)' : 'var(--feedback-err-border)';
    const color = estaCorreto ? 'var(--feedback-ok-text)' : 'var(--feedback-err-text)';

    Object.assign(toast.style, { background: bg, border: `2px solid ${border}`, color: color });

    toast.innerHTML = `
        <h3 style="margin-bottom: 0.5rem;">${estaCorreto ? 'Correto!' : 'Ops, tente novamente'}</h3>
        <p>${estaCorreto ? 'Excelente! Você domina o assunto.' : 'Essa não era a resposta certa. Leia o texto novamente!'}</p>
    `;

    sobreposicao.appendChild(toast);
    (document.querySelector('main') || document.body).appendChild(sobreposicao);
    return sobreposicao;
}

function dismissToast(sobreposicao) {
    sobreposicao.classList.remove('active');
    setTimeout(() => sobreposicao.remove(), 300);
}
