// Harness REAL de DOM: os scripts de produção são carregados e executados em um
// `window` jsdom com `document` real. Não há mock de regra de negócio — apenas
// infraestrutura mínima (URL, localStorage, fetch) para que os scripts possam
// ser avaliados fora do navegador.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM, VirtualConsole } = require('jsdom');

const SCRIPT_DIR = path.join(__dirname, '..', 'public', 'script');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const SCRIPTS = ['api.js', 'sidebar.js', 'praticas.js', 'certificado.js'];
// Carregados somente pelos testes de página que precisam deles, para não alterar
// o harness mínimo dos testes existentes.
const SCRIPTS_EXTRA = ['aula.js', 'dashboard.js', 'pre-teste.js', 'introducao.js'];
const SOURCES = Object.fromEntries(
  [...SCRIPTS, ...SCRIPTS_EXTRA].map((name) => [name, fs.readFileSync(path.join(SCRIPT_DIR, name), 'utf8')])
);

function lerHtml(nome) {
  return fs.readFileSync(path.join(PUBLIC_DIR, nome), 'utf8');
}

// Markup mínimo, mas suficiente para que os listeners de DOMContentLoaded dos
// scripts encontrem os nós que consultam (sidebar, slides, botões e certificado).
const DOCUMENT_HTML = `<!doctype html><html><body>
  <div class="dashboard-wrapper">
    <header class="dash-header">
      <h1 class="dash-greeting-title">Sala de Aula</h1>
      <span class="dash-header-user-name"></span>
      <span class="user-avatar"></span>
    </header>
    <section id="section-certificado"><div class="certificado-card"></div></section>
    <div id="slides-container"></div>
    <div id="dots-container"></div>
    <button id="btn-prev" type="button"></button>
    <button id="btn-next" type="button"></button>
    <div id="practice-feedback" hidden></div>
  </div>
</body></html>`;

// Fixtures locais devolvidas pelo stub de fetch. São dados de teste, não uma
// simulação de funcionalidade concluída: as asserções abaixo chamam diretamente
// as funções reais dos scripts e inspecionam o DOM resultante.
const FETCH_FIXTURES = {
  '/content/modulos': [],
  '/progress/certificado': null,
  '/content/praticas/1': {
    id: 1,
    titulo: 'Prática de fixture',
    modulo_titulo: 'Módulo de fixture',
    etapas: [{ titulo: 'Etapa de fixture', texto_instrucao: 'Instrução de fixture' }]
  }
};

function criarWindow() {
  const dom = new JSDOM(DOCUMENT_HTML, {
    url: 'http://localhost/praticas.html?id=1',
    runScripts: 'outside-only',
    pretendToBeVisual: true
  });
  const { window } = dom;

  // Infraestrutura: qualquer execução acidental de markup hostil deve falhar o teste.
  window.__xss = undefined;
  window.alert = () => { throw new Error('alert() não deveria ser executado'); };
  window.localStorage.setItem('tm_token', 'token-de-fixture');

  // Stub mínimo de fetch (infraestrutura). Nenhuma regra de negócio é reproduzida.
  window.fetch = async (url) => {
    const endpoint = String(url).replace(/^https?:\/\/[^/]+\/api/, '');
    const dados = Object.prototype.hasOwnProperty.call(FETCH_FIXTURES, endpoint)
      ? FETCH_FIXTURES[endpoint]
      : null;
    return { ok: true, status: 200, json: async () => ({ sucesso: true, dados }) };
  };

  // Ordem de carregamento idêntica à das páginas: api.js fornece tmEscapeHtml.
  for (const name of SCRIPTS) window.eval(SOURCES[name]);
  return { dom, window };
}

// Harness de página real: usa o HTML publicado e avalia apenas os scripts indicados.
// Com `runScripts: 'outside-only'` os <script inline> do HTML não são executados,
// então o teste controla explicitamente quais funções de produção são chamadas.
function criarPagina(html, url, scripts) {
  const dom = new JSDOM(html, { url, runScripts: 'outside-only', pretendToBeVisual: true });
  const { window } = dom;

  window.__xss = undefined;
  window.alert = () => { throw new Error('alert() não deveria ser executado'); };
  window.localStorage.setItem('tm_token', 'token-de-fixture');
  window.localStorage.setItem('tm_user', JSON.stringify({ nome: 'Ana Souza' }));

  // Fixtures locais de infraestrutura: listas vazias e uma aula válida evitam
  // que os listeners de DOMContentLoaded chamem alert()/naveguem após o teste.
  window.fetch = async (endpointAbsoluto) => {
    const endpoint = String(endpointAbsoluto).replace(/^https?:\/\/[^/]+\/api/, '');
    let dados = null;
    if (endpoint === '/content/modulos' || endpoint === '/progress/conquistas') dados = [];
    else if (/^\/content\/aulas\//.test(endpoint)) {
      dados = { id: 1, ordem: 1, titulo: 'Aula de fixture', modulo_titulo: 'Módulo de fixture', descricao: 'Descrição de fixture' };
    }
    return { ok: true, status: 200, json: async () => ({ sucesso: true, dados }) };
  };

  for (const name of scripts) window.eval(SOURCES[name]);
  return { dom, window };
}

test('a) tmEscapeHtml produz entidades e não executa markup hostil', () => {
  const { window } = criarWindow();
  const hostil = '<img src=x onerror=alert(1)>';

  const escapado = window.tmEscapeHtml(hostil);
  assert.equal(escapado, '&lt;img src=x onerror=alert(1)&gt;');

  const destino = window.document.createElement('div');
  window.document.body.appendChild(destino);
  destino.innerHTML = escapado;

  assert.equal(destino.querySelector('img'), null);
  assert.equal(destino.textContent, hostil);
});

test('b) hydrateHeaderUser preserva o h1 próprio "Sala de Aula"', () => {
  const { window } = criarWindow();
  window.localStorage.setItem('tm_user', JSON.stringify({ nome: 'Matheus' }));

  const titulo = window.document.querySelector('.dash-greeting-title');
  assert.equal(titulo.textContent, 'Sala de Aula');

  window.hydrateHeaderUser();

  assert.equal(titulo.textContent, 'Sala de Aula');
  // Efeito esperado continua ocorrendo nos placeholders vazios.
  assert.equal(window.document.querySelector('.dash-header-user-name').textContent, 'Matheus');
  assert.equal(window.document.querySelector('.user-avatar').textContent, 'M');
});

test('c) certificado.js renderiza código hostil como texto, sem <script> injetado', () => {
  const { window } = criarWindow();
  const hostil = 'TM-</strong><script>window.__xss = true</script>';

  window.renderCertificadoDisponivel({ codigo: hostil, cargaHoraria: 40 });

  const card = window.document.querySelector('#section-certificado .certificado-card');
  assert.equal(card.querySelector('script'), null);
  assert.equal(window.__xss, undefined);

  const resultado = window.document.getElementById('certificado-resultado');
  const destaque = resultado.querySelector('strong');
  assert.ok(destaque, 'o código deve estar em <strong>');
  assert.equal(destaque.textContent, hostil);
  assert.equal(destaque.querySelector('script'), null);
});

test('d) praticas.js com etapa.titulo hostil não cria <img onerror> no DOM', () => {
  const { window } = criarWindow();
  const hostil = '<img src=x onerror="window.__xss = true">';

  window.renderPratica({
    id: 1,
    titulo: 'Prática de fixture',
    modulo_titulo: 'Módulo de fixture',
    etapas: [{ titulo: hostil, texto_instrucao: 'Instrução <b>segura</b>' }]
  });

  const container = window.document.getElementById('slides-container');
  assert.equal(container.querySelector('img'), null);
  assert.equal(window.__xss, undefined);

  const tituloEtapa = container.querySelector('.intro-title');
  assert.equal(tituloEtapa.textContent, hostil);
  assert.equal(tituloEtapa.querySelector('img'), null);
});

test('e) certificado.html não fixa "Matheus"/"M" e hidrata com o usuário da API', () => {
  const { window } = criarPagina(
    lerHtml('certificado.html'),
    'http://localhost/certificado.html',
    ['api.js', 'certificado.js', 'sidebar.js']
  );

  const nome = window.document.querySelector('.dash-header-user-name');
  const avatar = window.document.querySelector('.user-avatar');
  assert.ok(nome, 'a página deve ter o placeholder do nome');
  assert.ok(avatar, 'a página deve ter o placeholder do avatar');

  // REG-01 / A1-N: o HTML não pode trazer valor fixo, senão a hidratação é skipada.
  assert.equal(nome.textContent.trim(), '', 'o nome não pode vir fixo no HTML');
  assert.equal(avatar.textContent.trim(), '', 'o avatar não pode vir fixo no HTML');
  assert.ok(!window.document.body.textContent.includes('Matheus'));

  window.localStorage.setItem('tm_user', JSON.stringify({ nome: 'Ana Souza' }));
  window.hydrateHeaderUser();

  assert.equal(nome.textContent, 'Ana Souza');
  assert.equal(avatar.textContent, 'A');
  assert.ok(!window.document.body.textContent.includes('Matheus'));
});

test('f) hydrateHeaderUser preserva o h1 próprio de aula.html e preenche placeholders vazios', () => {
  const { window } = criarPagina(
    lerHtml('aula.html'),
    'http://localhost/aula.html?id=1',
    ['api.js', 'sidebar.js']
  );

  const titulo = window.document.querySelector('h1.dash-greeting-title');
  const nome = window.document.querySelector('.dash-header-user-name');
  const avatar = window.document.querySelector('.user-avatar');
  assert.ok(titulo, 'aula.html deve ter o h1 próprio');
  assert.ok(nome && avatar, 'aula.html deve ter placeholders vazios de usuário');
  assert.equal(titulo.textContent, 'Sala de Aula');
  assert.equal(nome.textContent.trim(), '');
  assert.equal(avatar.textContent.trim(), '');

  window.localStorage.setItem('tm_user', JSON.stringify({ nome: 'Ana Souza' }));
  window.hydrateHeaderUser();

  assert.equal(titulo.textContent, 'Sala de Aula', 'o h1 da página não pode ser sobrescrito');
  assert.equal(nome.textContent, 'Ana Souza');
  assert.equal(avatar.textContent, 'A');
});

test('g) player de aula: javascript: não cria <video>; URL https permitida cria <video>', () => {
  const html = '<!doctype html><html><body><div class="video-placeholder"></div></body></html>';
  const { window } = criarPagina(html, 'http://localhost/aula.html?id=1', ['api.js', 'aula.js']);
  const fixture = { id: 1, ordem: 1, titulo: 'Aula de fixture', modulo_titulo: 'Módulo de fixture' };

  window.renderAula({ ...fixture, url_video: 'javascript:alert(1)' });
  assert.equal(window.document.querySelector('.video-placeholder video'), null,
    'um esquema não permitido não pode gerar elemento <video>');

  window.renderAula({ ...fixture, url_video: 'https://cdn.exemplo.test/a.mp4' });
  const video = window.document.querySelector('.video-placeholder video');
  assert.ok(video, 'uma URL https permitida deve gerar elemento <video>');
  assert.equal(video.getAttribute('src'), 'https://cdn.exemplo.test/a.mp4');
});

test('h) ?panel=conquistas ativa o painel correto no carrossel do dashboard', () => {
  const html = `<!doctype html><html><body>
    <button id="dashboard-panel-previous" type="button"></button>
    <span id="dashboard-panel-position"></span>
    <button id="dashboard-panel-next" type="button"></button>
    <div class="dashboard-carousel-track" id="dashboard-carousel-track">
      <section class="dashboard-carousel-panel" id="panel-modules"></section>
      <section class="dashboard-carousel-panel" id="panel-achievements" aria-hidden="true" inert></section>
    </div>
  </body></html>`;
  const { window } = criarPagina(html, 'http://localhost/home.html?panel=conquistas', ['api.js', 'dashboard.js']);

  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));

  const paineis = window.document.querySelectorAll('.dashboard-carousel-panel');
  assert.equal(paineis.length, 2, 'o fixture deve conter os dois painéis');
  assert.equal(paineis[0].getAttribute('aria-hidden'), 'true');
  assert.equal(paineis[1].getAttribute('aria-hidden'), 'false', '?panel=conquistas deve ativar o 2º painel');
  assert.match(window.document.getElementById('dashboard-panel-position').textContent, /Conquistas/i);
});

test('h.1) fallback de conquistas do dashboard espelha o catálogo canônico (D-35)', async () => {
  const html = `<!doctype html><html><body>
    <span id="achievement-count-text"></span>
    <div class="achievement-grid" id="achievement-list"></div>
  </body></html>`;
  const { window } = criarPagina(html, 'http://localhost/home.html', ['api.js', 'dashboard.js']);

  // A API de conquistas falha: o dashboard deve exibir o fallback sincronizado,
  // com as mesmas descrições do catálogo validado no backend.
  window.fetch = async (endpointAbsoluto) => {
    const endpoint = String(endpointAbsoluto).replace(/^https?:\/\/[^/]+\/api/, '');
    if (endpoint === '/progress/conquistas') throw new Error('indisponível');
    return { ok: true, status: 200, json: async () => ({ sucesso: true, dados: [] }) };
  };
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await new Promise((resolve) => setTimeout(resolve, 30));

  const { ACHIEVEMENT_CATALOG } = require('../../Back/src/config/achievements');
  const cards = window.document.querySelectorAll('#achievement-list .achievement-card');
  assert.equal(cards.length, ACHIEVEMENT_CATALOG.length);
  for (const [indice, badge] of ACHIEVEMENT_CATALOG.entries()) {
    assert.equal(cards[indice].querySelector('.achievement-title').textContent, badge.nome);
    assert.equal(cards[indice].querySelector('.achievement-desc').textContent, badge.descricao);
  }
  assert.match(window.document.getElementById('achievement-count-text').textContent, /^0 de \d+ desbloqueadas$/);
});

// Harness do quiz de aula.js: markup mínimo e fixtures locais. Nenhuma regra de
// negócio é stubada — apenas a infraestrutura do DOM já usada pelos testes acima.
const HTML_QUIZ = `<!doctype html><html><body>
  <div id="quiz-container"></div>
  <span id="quiz-progress-text"></span>
  <div id="quiz-progress-fill"></div>
  <button id="btn-verificar" type="button"></button>
  <button id="btn-next" type="button"></button>
  <button id="btn-concluir" type="button"></button>
</body></html>`;

function prepararQuizHostil(removerHelper) {
  const { window } = criarPagina(HTML_QUIZ, 'http://localhost/aula.html?id=1', ['api.js']);
  const hostil = '<img src=x onerror="window.__xss = true"><script>window.__xss = true</script>';
  window.__fixture = {
    id: 1,
    quiz: [{ id: 1, pergunta: hostil, opcoes: [{ id: 1, texto: hostil }] }]
  };
  // `dadosAulaAtual` é um `let` do script: a atribuição precisa acontecer no
  // mesmo eval que declara a binding. O código de produção segue intacto.
  window.eval(SOURCES['aula.js'] + '\ndadosAulaAtual = window.__fixture;');
  if (removerHelper) delete window.tmEscapeHtml;
  return { window, hostil };
}

test('i) aula.js sem tmEscapeHtml aborta a renderização do quiz (fail-closed, sem <img>/<script>)', () => {
  const { window } = prepararQuizHostil(true);

  let erro = null;
  try {
    window.eval('showQuestion()');
  } catch (capturado) {
    erro = capturado;
  }

  assert.ok(erro, 'a ausência do helper deve gerar erro controlado');
  assert.match(erro.message, /Helper de escape indisponível/i);
  const container = window.document.getElementById('quiz-container');
  assert.equal(container.querySelector('img'), null);
  assert.equal(container.querySelector('script'), null);
  assert.equal(container.textContent, '', 'nenhum markup hostil pode entrar no DOM');
  assert.equal(window.__xss, undefined);
});

test('j) aula.js com tmEscapeHtml renderiza pergunta/opção hostil como texto', () => {
  const { window, hostil } = prepararQuizHostil(false);

  window.eval('showQuestion()');

  const container = window.document.getElementById('quiz-container');
  assert.equal(container.querySelector('img'), null);
  assert.equal(container.querySelector('script'), null);
  assert.equal(window.__xss, undefined);

  const opcao = container.querySelector('.quiz-opt-text');
  assert.ok(opcao, 'a opção deve ser renderizada');
  assert.equal(opcao.textContent, hostil);
  assert.equal(opcao.querySelector('img'), null);

  const titulo = container.querySelector('#quiz-question-title');
  assert.equal(titulo.textContent, `1. ${hostil}`);
  assert.equal(titulo.querySelector('img'), null);
});

test('k) hambúrguer abre/fecha a sidebar e alterna o ícone para X', () => {
  const { window } = criarPagina(
    lerHtml('home.html'),
    'http://localhost/home.html',
    ['api.js', 'sidebar.js']
  );
  window.injectSidebar('home');

  const toggle = window.document.querySelector('.sidebar-toggle');
  const sidebar = window.document.querySelector('.sidebar');
  const wrapper = window.document.querySelector('.dashboard-wrapper');
  assert.ok(toggle, 'o botão hambúrguer deve existir no header');
  assert.ok(sidebar, 'a sidebar deve ter sido injetada');
  assert.equal(toggle.querySelectorAll('.hamburger > span').length, 3, 'são três barras');
  assert.equal(toggle.getAttribute('aria-controls'), 'tm-sidebar');

  // Começa fechada em qualquer breakpoint: três barras e sidebar recolhida.
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.equal(toggle.getAttribute('aria-label'), 'Abrir menu de navegação');
  assert.ok(!toggle.classList.contains('open'), 'ícone começa como hambúrguer');
  assert.ok(!sidebar.classList.contains('open'));
  assert.ok(wrapper.classList.contains('sidebar-collapsed'), 'desktop começa recolhida');

  toggle.click();
  assert.equal(toggle.getAttribute('aria-expanded'), 'true');
  assert.equal(toggle.getAttribute('aria-label'), 'Fechar menu de navegação');
  assert.ok(toggle.classList.contains('open'), 'vira X ao abrir');
  assert.ok(sidebar.classList.contains('open'));
  assert.ok(!wrapper.classList.contains('sidebar-collapsed'));

  // Escape também fecha.
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(toggle.getAttribute('aria-expanded'), 'false');
  assert.ok(!toggle.classList.contains('open'), 'volta às três barras');
  assert.ok(wrapper.classList.contains('sidebar-collapsed'));
});

test('l) overlay da sidebar não escurece a tela e é desativado no desktop', () => {
  const css = fs.readFileSync(path.join(PUBLIC_DIR, 'style.css'), 'utf8');
  const bloco = css.match(/\.sidebar-overlay\s*\{([^}]*)\}/);
  assert.ok(bloco, 'a regra do overlay deve existir');
  assert.match(bloco[1], /background:\s*transparent/, 'o overlay não pode pintar a tela de cinza');
  assert.doesNotMatch(bloco[1], /rgba\(/, 'sem camada escura');
  // Regra mais específico que a geral, para vencer a ordem do arquivo.
  assert.match(css, /body \.sidebar-overlay\.open\s*\{\s*display:\s*none/);
});

// PB-02: harness de acessibilidade do quiz — markup com <main>, diálogo e os
// controles reais; nenhuma regra de negócio é substituída.
const HTML_QUIZ_A11Y = `<!doctype html><html><body>
  <main id="main-aula">
    <button id="complete-video-btn" aria-label="Marcar vídeo como concluído">Marcar como concluído</button>
    <div id="quiz-modal-wrapper" style="display:none">
      <div class="intro-modal">
        <div id="quiz-container"></div>
        <button id="close-quiz-btn" type="button">Revisar Vídeo</button>
        <button id="btn-verificar" type="button" disabled>Verificar Resposta</button>
        <button id="btn-next" type="button" style="display:none">Próxima Questão</button>
        <button id="btn-concluir" type="button" style="display:none">Concluir Aula</button>
      </div>
    </div>
  </main>
</body></html>`;

function prepararQuizA11y() {
  const { window } = criarPagina(HTML_QUIZ_A11Y, 'http://localhost/aula.html?id=101', ['api.js']);
  // `let` de módulo fica no escopo do eval: estado inicial precisa ser atribuído
  // na mesma avaliação que declara a binding (as funções depois a enxergam).
  window.eval(SOURCES['aula.js'] + `
    dadosAulaAtual = { id: 101, quiz: [
      { id: 1, pergunta: 'Primeira pergunta?', opcoes: [{ id: 1, texto: 'A' }, { id: 2, texto: 'B' }] },
      { id: 2, pergunta: 'Segunda pergunta?', opcoes: [{ id: 3, texto: 'C' }, { id: 4, texto: 'D' }] }
    ] };
    estadoEtapaAula.resumoConcluido = true;
  `);
  return { window };
}

test('l.1) showQuestion não rouba foco com o modal fechado e foca o enunciado ao abrir/avançar', () => {
  const { window } = prepararQuizA11y();
  const doc = window.document;

  window.eval('showQuestion()');
  const titulo1 = doc.getElementById('quiz-question-title');
  assert.ok(titulo1, 'o enunciado deve existir');
  assert.equal(titulo1.getAttribute('tabindex'), '-1', 'o enunciado precisa ser focável por script');
  assert.notEqual(doc.activeElement, titulo1, 'com o modal fechado o foco da página não pode ser roubado');
  assert.equal(doc.querySelectorAll('input[name="quiz_q"]').length, 2, 'as alternativas devem ser radios reais');

  window.eval('openQuizModal()');
  assert.equal(doc.activeElement, titulo1, 'a abertura do diálogo deve focar o enunciado');

  // Clique real no botão "Próxima Questão": dispara o handler que incrementa o
  // índice e chama showQuestion, exatamente como no navegador.
  window.eval('setupAulaUI()');
  doc.getElementById('btn-next').click();
  const titulo2 = doc.getElementById('quiz-question-title');
  assert.notEqual(titulo2, titulo1, 'a questão anterior deve ter sido substituída');
  assert.equal(doc.activeElement, titulo2, 'ao avançar, o foco deve acompanhar o novo enunciado (não cair no body)');
});

test('l.2) feedback do quiz é região viva dentro de <main> (axe region / leitor de tela)', () => {
  const { window } = prepararQuizA11y();
  const sobreposicao = window.showFeedbackToast(true);

  assert.equal(sobreposicao.getAttribute('role'), 'status');
  assert.equal(sobreposicao.getAttribute('aria-live'), 'polite');
  assert.equal(sobreposicao.parentElement.tagName, 'MAIN', 'o toast não pode ficar órfão fora de um landmark');
  assert.match(sobreposicao.textContent, /Correto!/);
});

test('l.3) setupAulaUI remove aria-label divergente do texto visível em complete-video-btn', () => {
  const { window } = prepararQuizA11y();
  const botao = window.document.getElementById('complete-video-btn');
  assert.ok(botao.hasAttribute('aria-label'), 'a fixture reproduz o estado original');

  window.eval('setupAulaUI()');

  assert.equal(botao.hasAttribute('aria-label'), false, 'nome acessível deve vir do próprio texto visível');
  assert.equal(botao.textContent.trim(), 'Marcar como concluído');
});

test('l.4) CSS mantém variáveis de contraste do modo escuro e fundo de footer próprio (PB-02)', () => {
  const css = fs.readFileSync(path.join(PUBLIC_DIR, 'style.css'), 'utf8');
  const raiz = css.match(/:root\s*\{([^}]*)\}/)[1];
  const escuro = css.match(/html\.dark\s*\{([^}]*)\}/)[1];

  for (const variavel of ['--primary-text', '--focus-ring', '--footer-bg']) {
    assert.match(raiz, new RegExp(variavel + '\\s*:'), `${variavel} deve existir em :root`);
    assert.match(escuro, new RegExp(variavel + '\\s*:'), `${variavel} deve ter valor no modo escuro`);
  }
  assert.match(escuro, /--primary-text:\s*#a5b4fc/, 'link/texto --primary clareia no escuro (8,37:1)');
  assert.match(escuro, /--focus-ring:\s*#a5b4fc/, 'anel de foco precisa de 3:1 sobre superfícies escuras');
  assert.match(escuro, /--footer-bg:\s*#0b0d14/, 'footer escuro não pode usar --text (que é claro) como fundo');
  assert.match(css, /\.footer\s*\{[^}]*background:\s*var\(--footer-bg\)/, 'o footer deve consumir a variável própria');
});

test('m) sidebar contém apenas Jornada, Conquistas e Certificado', () => {
  const { window } = criarPagina(
    lerHtml('home.html'),
    'http://localhost/home.html',
    ['api.js', 'sidebar.js']
  );
  window.injectSidebar('home');

  const links = Array.from(window.document.querySelectorAll('.sidebar-link'));
  const rotulos = links.map((link) => link.textContent.trim());

  assert.deepEqual(rotulos, ['Jornada', 'Conquistas', 'Certificado']);
  assert.equal(links[0].getAttribute('href'), 'home.html');
  assert.equal(links[1].getAttribute('href'), 'home.html?panel=conquistas');
  assert.equal(links[2].getAttribute('href'), 'certificado.html');
  assert.equal(window.document.getElementById('sidebar-link-aulas'), null);
});

// ── PB-04: dashboard/fluxo inicial ──────────────────────────────────────────
function moduloFixture({ id, titulo, concluidos = 0, total = 2, bloqueado = false, isIntro = false }) {
  const itens = Array.from({ length: total }, (_, indice) => ({
    id: id * 100 + indice + 1,
    tipo: 'aula',
    titulo: `Aula ${indice + 1} de ${titulo}`,
    status: indice < concluidos ? 'concluido' : 'pendente',
    ordem: indice + 1
  }));
  return {
    id, titulo, descricao: 'Descrição de fixture', cor: '#4f46e5', isIntro, bloqueado,
    status: total > 0 && concluidos === total ? 'concluido' : (concluidos > 0 ? 'em_andamento' : 'pendente'),
    totalItens: total, itensConcluidos: concluidos,
    trilha: itens
  };
}

function paginaDashboardComModulos(modulos, user = { nome: 'Ana Souza' }) {
  const { window } = criarPagina(lerHtml('home.html'), 'http://localhost/home.html', ['api.js', 'dashboard.js']);
  window.localStorage.setItem('tm_user', JSON.stringify(user));
  window.fetch = async (endpointAbsoluto) => {
    const endpoint = String(endpointAbsoluto).replace(/^https?:\/\/[^/]+\/api/, '');
    let dados = null;
    if (endpoint === '/content/modulos') dados = modulos;
    else if (endpoint === '/progress/conquistas') dados = [];
    else if (endpoint === '/diagnostic') dados = { status: 'pending' };
    return { ok: true, status: 200, json: async () => ({ sucesso: true, dados }) };
  };
  return window;
}

test('n) CTA principal existe no HTML e aponta para o próximo item disponível (introdução)', async () => {
  const modulos = [
    moduloFixture({ id: 0, titulo: 'Introdução', isIntro: true }),
    moduloFixture({ id: 1, titulo: 'Módulo 1: Pensamento Computacional', bloqueado: true })
  ];
  const window = paginaDashboardComModulos(modulos);
  const destinos = [];
  // A clausura do onclick chama a binding global, que pode ser observada aqui.
  window.handleItemClick = (item) => destinos.push(item);

  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await new Promise((resolve) => setTimeout(resolve, 40));

  const hero = window.document.getElementById('continue-learning');
  assert.ok(hero, 'o CTA principal precisa existir no HTML publicado');
  assert.notEqual(hero.style.display, 'none', 'com item disponível o CTA deve estar visível');
  assert.equal(window.document.getElementById('continue-mod-title').textContent, 'Introdução');
  assert.match(window.document.getElementById('btn-continue-text').textContent, /Comece por aqui/i);

  window.document.getElementById('btn-continue').click();
  assert.equal(destinos.length, 1);
  assert.equal(destinos[0].isIntro, true, 'o CTA da introdução não pode virar aula.html');
  assert.equal(destinos[0].bloqueado, false);
  assert.match(window.document.getElementById('continue-aula-title').textContent, /Aula 1/);
  assert.equal(window.__tmDashboardTiming.origem, 'cta');
});

test('o) CTA principal é oculto quando só restam módulos bloqueados ou tudo está concluído', async () => {
  const comPretestePendente = [
    moduloFixture({ id: 0, titulo: 'Introdução', concluidos: 2, total: 2, isIntro: true }),
    moduloFixture({ id: 1, titulo: 'Módulo 1: Pensamento Computacional', bloqueado: true })
  ];
  const janelaUm = paginaDashboardComModulos(comPretestePendente, { nome: 'Ana', onboarding_concluido: 1 });
  janelaUm.document.dispatchEvent(new janelaUm.Event('DOMContentLoaded'));
  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.equal(janelaUm.document.getElementById('continue-learning').style.display, 'none');

  const tudoConcluido = [
    moduloFixture({ id: 0, titulo: 'Introdução', concluidos: 2, total: 2, isIntro: true }),
    moduloFixture({ id: 1, titulo: 'Módulo 1: Pensamento Computacional', concluidos: 2, total: 2 })
  ];
  const janelaDois = paginaDashboardComModulos(tudoConcluido, { nome: 'Ana', onboarding_concluido: 1 });
  janelaDois.document.dispatchEvent(new janelaDois.Event('DOMContentLoaded'));
  await new Promise((resolve) => setTimeout(resolve, 40));
  assert.equal(janelaDois.document.getElementById('continue-learning').style.display, 'none');
});

test('p) módulo bloqueado não abre modal de conteúdos (não expõe "Iniciar" fora da trilha)', async () => {
  const { window } = criarPagina(
    '<!doctype html><html><body><div id="home-modules-grid"></div></body></html>',
    'http://localhost/home.html',
    ['api.js', 'dashboard.js']
  );
  const capturas = [];
  window.openModuleContentModal = (args) => capturas.push(args);
  const modulos = [
    moduloFixture({ id: 0, titulo: 'Introdução', concluidos: 2, total: 2, isIntro: true }),
    moduloFixture({ id: 1, titulo: 'Módulo 1: Pensamento Computacional', bloqueado: true })
  ];

  window.renderHomeModulesGrid(modulos);
  const cards = window.document.querySelectorAll('#home-modules-grid .syllabus-card');
  assert.equal(cards.length, 2);
  const botaoBloqueado = cards[1].querySelector('.module-action-btn');
  assert.equal(botaoBloqueado.disabled, true);
  assert.equal(cards[1].querySelector('.syllabus-badge').textContent, 'Bloqueado');

  botaoBloqueado.click();
  cards[1].querySelector('.syllabus-header').click();
  assert.equal(capturas.length, 0, 'card bloqueado não pode abrir o modal');

  // Caminho de retorno da aula: antes da correção, reabria o modal do módulo
  // bloqueado com o primeiro item marcado como "current" e link "Iniciar" ativo.
  window.sessionStorage.setItem('tm_return_module_id', '1');
  window.sessionStorage.setItem('tm_return_aula_id', '101');
  window.renderHomeModulesGrid(modulos);
  assert.equal(capturas.length, 0, 'retorno não pode reabrir modal de módulo bloqueado');
});

test('q) falha na API de módulos mostra erro acionável no DOM, sem alert() bloqueante', async () => {
  const { window } = criarPagina(lerHtml('home.html'), 'http://localhost/home.html', ['api.js', 'dashboard.js']);
  window.fetch = async (endpointAbsoluto) => {
    const endpoint = String(endpointAbsoluto).replace(/^https?:\/\/[^/]+\/api/, '');
    if (endpoint === '/content/modulos') throw new Error('rede indisponível');
    return { ok: true, status: 200, json: async () => ({ sucesso: true, dados: [] }) };
  };

  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await new Promise((resolve) => setTimeout(resolve, 40));

  const caixa = window.document.querySelector('#home-modules-grid [role="alert"]');
  assert.ok(caixa, 'o erro precisa ser visível no DOM');
  assert.match(caixa.textContent, /Não foi possível carregar sua trilha/);
  assert.match(caixa.querySelector('button').textContent, /Tentar novamente/);
  assert.equal(window.document.getElementById('home-modules-grid').getAttribute('aria-busy'), null);
});

test('r) instrumentação de tempo até primeiro clique registra uma vez e devolve o foco ao fechar modal', async () => {
  const window = paginaDashboardComModulos([
    moduloFixture({ id: 0, titulo: 'Introdução', isIntro: true }),
    moduloFixture({ id: 1, titulo: 'Módulo 1: Pensamento Computacional', bloqueado: true })
  ]);
  window.document.dispatchEvent(new window.Event('DOMContentLoaded'));
  await new Promise((resolve) => setTimeout(resolve, 40));

  assert.equal(window.tmGetFirstModuleClickMs(), null, 'nenhum clique antes da interação');
  assert.ok(Number.isFinite(window.__tmDashboardTiming.renderizadoEmMs));

  const botao = window.document.querySelector('#home-modules-grid .module-action-btn');
  botao.focus();
  botao.click();

  const ms = window.tmGetFirstModuleClickMs();
  assert.equal(typeof ms, 'number');
  assert.ok(ms >= 0);
  assert.equal(window.__tmDashboardTiming.origem, 'card');
  assert.equal(window.__tmFirstModuleClickMs, ms);

  window.registrarPrimeiroCliqueModulo('cta');
  assert.equal(window.tmGetFirstModuleClickMs(), ms, 'interações seguintes não sobrescrevem a medição');
  assert.equal(window.__tmDashboardTiming.origem, 'card');

  assert.equal(window.document.activeElement.className, 'content-modal-close');
  window.document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  assert.equal(window.document.getElementById('module-content-modal').classList.contains('open'), false);
  assert.equal(window.document.activeElement, botao, 'o foco volta para quem abriu o modal');
});

// ── PB-08: pré-teste com respostas parciais e gate de onboarding ─────────────
// Os registros abaixo são sintéticos e existem apenas neste arquivo de teste.
// As asserções exercitam os scripts de produção carregados em um DOM real.
const QUESTOES_FIXTURE = Array.from({ length: 10 }, (_, indice) => ({
  id: `q${indice + 1}`,
  prompt: `Enunciado de fixture ${indice + 1}`,
  options: ['A', 'B', 'C', 'D'].map((id) => ({ id, label: `Alternativa ${id}` }))
}));

const aguardar = () => new Promise((resolve) => setTimeout(resolve, 20));

function paginaPreTeste({ status = 'in_progress', answers = {}, falharAnswers = false } = {}) {
  const { window } = criarPagina(
    lerHtml('pre-teste.html'),
    'http://localhost/pre-teste.html',
    ['api.js', 'pre-teste.js']
  );
  const chamadas = [];
  window.fetch = async (url, options = {}) => {
    const endpoint = String(url).replace(/^https?:\/\/[^/]+\/api/, '');
    const body = typeof options.body === 'string' ? JSON.parse(options.body) : null;
    chamadas.push({ endpoint, method: options.method || 'GET', body });
    if (endpoint === '/diagnostic' && !options.method) {
      return { ok: true, status: 200, json: async () => ({ sucesso: true, dados: { status, questions: QUESTOES_FIXTURE, answers } }) };
    }
    if (endpoint === '/diagnostic/answers') {
      if (falharAnswers) throw new Error('rede indisponível');
      return { ok: true, status: 200, json: async () => ({ sucesso: true, dados: { status: 'in_progress' } }) };
    }
    if (endpoint === '/diagnostic/submit') {
      return { ok: true, status: 201, json: async () => ({ sucesso: true, dados: { status: 'completed' } }) };
    }
    return { ok: true, status: 200, json: async () => ({ sucesso: true, dados: null }) };
  };
  // O jsdom dispara DOMContentLoaded sozinho logo após a construção; disparar
  // outro duplicaria os listeners de produção e, com eles, os PUTs.
  return { window, chamadas };
}

function marcarAlternativa(window, indiceOpcao) {
  const radio = window.document.querySelectorAll('#diagnostic-options input[type="radio"]')[indiceOpcao];
  assert.ok(radio, 'a questão atual deve ter alternativas renderizadas');
  radio.checked = true;
  radio.dispatchEvent(new window.Event('change', { bubbles: true }));
}

test('s) PB-08: selecionar alternativa em tentativa in_progress envia PUT /diagnostic/answers', async () => {
  const { window, chamadas } = paginaPreTeste();
  await aguardar();
  assert.equal(window.document.getElementById('diagnostic-form').hidden, false);

  marcarAlternativa(window, 1); // alternativa B da questão q1
  await aguardar();

  const puts = chamadas.filter((chamada) => chamada.endpoint === '/diagnostic/answers');
  assert.equal(puts.length, 1, 'uma escolha deve gerar exatamente um salvamento parcial');
  assert.equal(puts[0].method, 'PUT');
  assert.deepEqual(puts[0].body, { answers: [{ questionId: 'q1', optionId: 'B' }] });
});

test('t) PB-08: cada envio parcial contém todas as respostas já escolhidas', async () => {
  const { window, chamadas } = paginaPreTeste();
  await aguardar();

  marcarAlternativa(window, 1); // q1 = B
  await aguardar();
  window.document.getElementById('diagnostic-next').click();
  marcarAlternativa(window, 2); // q2 = C
  await aguardar();

  const puts = chamadas.filter((chamada) => chamada.endpoint === '/diagnostic/answers');
  assert.equal(puts.length, 2);
  assert.deepEqual(puts[1].body, {
    answers: [
      { questionId: 'q1', optionId: 'B' },
      { questionId: 'q2', optionId: 'C' }
    ]
  });
});

test('u) PB-08: tentativa concluída abre a revisão e não envia respostas parciais', async () => {
  const { window, chamadas } = paginaPreTeste({
    status: 'completed',
    answers: Object.fromEntries(QUESTOES_FIXTURE.map((question) => [question.id, 'A']))
  });
  await aguardar();

  assert.equal(window.document.getElementById('diagnostic-review').hidden, false);
  assert.equal(window.document.getElementById('diagnostic-form').hidden, true);

  // Mesmo que um evento de change seja disparado, não pode haver PUT: a
  // tentativa concluída é somente leitura.
  const radio = window.document.createElement('input');
  radio.type = 'radio';
  window.document.getElementById('diagnostic-options').appendChild(radio);
  radio.checked = true;
  radio.dispatchEvent(new window.Event('change', { bubbles: true }));
  await aguardar();

  assert.equal(chamadas.filter((chamada) => chamada.endpoint === '/diagnostic/answers').length, 0);
});

test('v) PB-08: submissão final não é sobrescrita por salvamento parcial', async () => {
  const { window, chamadas } = paginaPreTeste();
  await aguardar();

  for (let indice = 0; indice < 10; indice++) {
    marcarAlternativa(window, 0);
    if (indice < 9) window.document.getElementById('diagnostic-next').click();
  }
  await aguardar();
  const putsAntes = chamadas.filter((chamada) => chamada.endpoint === '/diagnostic/answers').length;
  assert.ok(putsAntes > 0, 'as escolhas anteriores devem ter sido salvas');

  window.document.getElementById('diagnostic-form').dispatchEvent(
    new window.Event('submit', { bubbles: true, cancelable: true })
  );
  await aguardar();

  const posts = chamadas.filter((chamada) => chamada.endpoint === '/diagnostic/submit');
  assert.equal(posts.length, 1, 'a submissão final deve acontecer uma única vez');
  assert.equal(posts[0].method, 'POST');
  assert.equal(posts[0].body.answers.length, 10);
  assert.equal(window.document.getElementById('diagnostic-review').hidden, false);

  marcarAlternativa(window, 1);
  await aguardar();
  assert.equal(
    chamadas.filter((chamada) => chamada.endpoint === '/diagnostic/answers').length,
    putsAntes,
    'nenhum PUT pode ocorrer depois da conclusão'
  );
});

test('w) PB-08: falha no salvamento parcial avisa sem bloquear a interação', async () => {
  const { window, chamadas } = paginaPreTeste({ falharAnswers: true });
  await aguardar();

  marcarAlternativa(window, 1);
  await aguardar();

  const aviso = window.document.querySelector('.diagnostic-save-status');
  assert.ok(aviso, 'o aviso não bloqueante deve existir no DOM');
  assert.equal(aviso.hidden, false);
  assert.equal(aviso.getAttribute('role'), 'status');
  assert.equal(aviso.getAttribute('aria-live'), 'polite');
  assert.match(aviso.textContent, /salvar seu progresso/i);

  // window.alert() lança neste harness: qualquer diálogo bloqueante falharia.
  const proximo = window.document.getElementById('diagnostic-next');
  proximo.click();
  assert.match(window.document.getElementById('diagnostic-progress').textContent, /Questão 2 de 10/);
  assert.equal(proximo.disabled, false, 'o botão continua utilizável');
  assert.equal(chamadas.filter((chamada) => chamada.endpoint === '/diagnostic/answers').length, 1);
});

test('x) api.js preserva o code DIAGNOSTIC_REQUIRED devolvido pela API', async () => {
  const { window } = criarPagina(
    '<!doctype html><html><body></body></html>',
    'http://localhost/introducao.html',
    ['api.js']
  );
  window.fetch = async () => ({
    ok: false,
    status: 403,
    json: async () => ({ sucesso: false, erro: 'Conclua o pré-teste diagnóstico antes de finalizar a introdução.', code: 'DIAGNOSTIC_REQUIRED' })
  });

  let capturado = null;
  try {
    await window.TeacherMakersApi.completeOnboarding();
  } catch (erro) {
    capturado = erro;
  }

  assert.ok(capturado, 'o erro da API deve ser propagado');
  assert.equal(capturado.status, 403);
  assert.equal(capturado.code, 'DIAGNOSTIC_REQUIRED');
});

function respostaJson(dados, status = 200) {
  return { ok: status < 400, status, json: async () => ({ sucesso: status < 400, dados }) };
}

function respostaErro(mensagem, status, code) {
  return {
    ok: false,
    status,
    json: async () => ({ sucesso: false, erro: mensagem, ...(code ? { code } : {}) })
  };
}

async function paginaIntroducao(responder) {
  // jsdom não implementa navegação; o ruído é descartado para que os testes
  // observem a sessão local e as chamadas à API em vez da URL do navegador.
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', () => {});
  const dom = new JSDOM(lerHtml('introducao.html'), {
    url: 'http://localhost/introducao.html',
    runScripts: 'outside-only',
    pretendToBeVisual: true,
    virtualConsole
  });
  const { window } = dom;
  window.alert = () => { throw new Error('alert() não deveria ser executado'); };
  window.localStorage.setItem('tm_token', 'token-de-fixture');
  window.localStorage.setItem('tm_user', JSON.stringify({ nome: 'Ana Souza' }));

  const chamadas = [];
  window.fetch = async (url, options = {}) => {
    const endpoint = String(url).replace(/^https?:\/\/[^/]+\/api/, '');
    chamadas.push({ endpoint, method: options.method || 'GET' });
    return responder(endpoint);
  };

  window.eval(SOURCES['api.js']);
  window.eval(SOURCES['introducao.js']);
  // Aguarda o DOMContentLoaded automático do jsdom antes de interagir, sem
  // disparar um segundo evento (que duplicaria os listeners do script).
  await aguardar();

  const proximo = window.document.getElementById('btn-next');
  for (let etapa = 0; etapa < 4; etapa++) proximo.click();
  assert.equal(proximo.textContent, 'Concluir', 'o fixture deve estar na última etapa');
  return { window, chamadas, proximo };
}

test('y) PB-08: gate ativo (403 DIAGNOSTIC_REQUIRED) mantém o aluno na introdução', async () => {
  const { window, chamadas, proximo } = await paginaIntroducao((endpoint) => {
    if (endpoint === '/auth/onboarding') {
      return respostaErro('Conclua o pré-teste diagnóstico antes de finalizar a introdução.', 403, 'DIAGNOSTIC_REQUIRED');
    }
    throw new Error(`endpoint inesperado: ${endpoint}`);
  });

  proximo.click();
  await aguardar();

  const aviso = window.document.querySelector('.intro-gate-warning');
  assert.equal(aviso.hidden, false, 'o bloqueio do gate deve ser visível');
  assert.match(aviso.textContent, /pré-teste obrigatório/);
  assert.equal(window.document.activeElement, aviso.previousElementSibling, 'o link do pré-teste recebe o foco');
  assert.equal(JSON.parse(window.localStorage.getItem('tm_user')).onboarding_concluido, undefined);
  assert.equal(proximo.disabled, false, 'o botão volta a ficar disponível');

  const onboarding = chamadas.filter((chamada) => chamada.endpoint === '/auth/onboarding');
  assert.equal(onboarding.length, 1);
  assert.equal(onboarding[0].method, 'PATCH');
  assert.equal(chamadas.some((chamada) => chamada.endpoint === '/diagnostic'), false,
    'a decisão do gate vem do code da API, não de um GET /diagnostic contornável');
});

test('z) PB-08: sem gate a API conclui o onboarding e atualiza a sessão local', async () => {
  const { window, chamadas } = await paginaIntroducao((endpoint) => {
    if (endpoint === '/auth/onboarding') return respostaJson(null, 200);
    throw new Error(`endpoint inesperado: ${endpoint}`);
  });

  window.document.getElementById('btn-next').click();
  await aguardar();

  const onboarding = chamadas.find((chamada) => chamada.endpoint === '/auth/onboarding');
  assert.ok(onboarding, 'a conclusão deve ser decidida pela API');
  assert.equal(onboarding.method, 'PATCH');
  assert.equal(JSON.parse(window.localStorage.getItem('tm_user')).onboarding_concluido, 1);
  assert.equal(window.document.querySelector('.intro-gate-warning').hidden, true);
});

test('aa) PB-08: falha de rede no onboarding não libera o acesso e mostra aviso', async () => {
  const { window } = await paginaIntroducao((endpoint) => {
    if (endpoint === '/auth/onboarding') throw new Error('rede indisponível');
    throw new Error(`endpoint inesperado: ${endpoint}`);
  });

  const proximo = window.document.getElementById('btn-next');
  proximo.click();
  await aguardar();

  const aviso = window.document.querySelector('.intro-gate-warning');
  assert.equal(aviso.hidden, false);
  assert.match(aviso.textContent, /Tente novamente/);
  assert.equal(JSON.parse(window.localStorage.getItem('tm_user')).onboarding_concluido, undefined);
  assert.equal(proximo.disabled, false);
});
