// Harness REAL de DOM: os scripts de produção são carregados e executados em um
// `window` jsdom com `document` real. Não há mock de regra de negócio — apenas
// infraestrutura mínima (URL, localStorage, fetch) para que os scripts possam
// ser avaliados fora do navegador.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

const SCRIPT_DIR = path.join(__dirname, '..', 'public', 'script');
const PUBLIC_DIR = path.join(__dirname, '..', 'public');
const SCRIPTS = ['api.js', 'sidebar.js', 'praticas.js', 'certificado.js'];
// Carregados somente pelos testes de página que precisam deles, para não alterar
// o harness mínimo dos testes existentes.
const SCRIPTS_EXTRA = ['aula.js', 'dashboard.js'];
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
