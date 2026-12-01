// Fail-closed: nunca degrade para identidade se api.js não tiver carregado.
function escapeHtmlObrigatorio(valor) {
  if (typeof window.tmEscapeHtml !== 'function') {
    throw new Error('Utilitário de escape HTML indisponível. Recarregue a página.');
  }
  return window.tmEscapeHtml(valor);
}

function initCertificadoIcons() {
  if (typeof icons === 'undefined') return;

  injectIcon('chevron-icon', icons.chevronDown);
  injectIcon('di-icon-user', icons.user);
  injectIcon('di-icon-settings', icons.settings);
  injectIcon('di-icon-moon', icons.moon);
  injectIcon('di-icon-logout', icons.logOut);
  injectIcon('logo-icon', icons.graduation);
  injectIcon('icon-play-continue', icons.play);
  injectIcon('icon-book-visual', icons.book);

  injectIcon('stat-icon-1', icons.check);
  injectIcon('stat-icon-2', icons.book);
  injectIcon('stat-icon-3', icons.hammer);

  injectIcon('empty-icon-app', icons.clipboard);
  injectIcon('empty-icon-cert', icons.lock);

  injectIcon('req-icon-1', icons.check);
  injectIcon('req-icon-2', icons.check);
}

function renderCertificadoCard(html) {
  const card = document.querySelector('#section-certificado .certificado-card');
  if (card) card.innerHTML = html;
  if (typeof icons !== 'undefined') {
    injectIcon('empty-icon-cert', icons.lock);
    injectIcon('cert-icon-award', icons.award);
  }
}

function renderCertificadoBloqueado(concluidos, total) {
  renderCertificadoCard(`
    <div class="empty-state">
      <span class="empty-icon" id="empty-icon-cert"></span>
      <h3>Certificado bloqueado</h3>
      <p>Complete todos os módulos da formação para desbloquear seu certificado.</p>
      <div class="cert-requirements">
        <div class="cert-req">
          <span class="cert-req-icon pending" id="req-icon-1"></span>
          Módulos concluídos: ${escapeHtmlObrigatorio(concluidos)} de ${escapeHtmlObrigatorio(total)}
        </div>
      </div>
    </div>
  `);
}

// textContent nos dados do servidor: elimina o sink de innerHTML por construção.
function preencherCodigoCertificado(elemento, codigo, cargaHoraria) {
  elemento.replaceChildren();
  elemento.appendChild(document.createTextNode('Código de validação: '));

  const destaque = document.createElement('strong');
  destaque.textContent = String(codigo ?? '');
  elemento.appendChild(destaque);

  elemento.appendChild(document.createTextNode(` · Carga horária: ${String(cargaHoraria ?? '')}h`));
}

function renderCertificadoDisponivel(certificado) {
  const codigo = certificado?.codigo || '';
  renderCertificadoCard(`
    <div class="empty-state">
      <span class="empty-icon" id="cert-icon-award"></span>
      <h3>Certificado disponível</h3>
      <p>Você concluiu todos os módulos da formação.</p>
      <p id="certificado-resultado" role="status" aria-live="polite"></p>
      <button class="btn btn-primary" id="emitir-certificado-btn" type="button"></button>
    </div>
  `);

  const botao = document.getElementById('emitir-certificado-btn');
  const resultado = document.getElementById('certificado-resultado');
  if (!botao || !resultado) return;

  botao.textContent = codigo ? 'Reemitir certificado' : 'Emitir certificado';
  if (codigo) preencherCodigoCertificado(resultado, codigo, certificado?.cargaHoraria);

  botao.addEventListener('click', async () => {
    botao.disabled = true;
    const textoOriginal = botao.textContent;
    botao.textContent = 'Emitindo…';
    try {
      const emitido = await TeacherMakersApi.emitirCertificado();
      preencherCodigoCertificado(resultado, emitido?.codigo, emitido?.cargaHoraria);
      botao.textContent = 'Certificado emitido';
    } catch (erro) {
      botao.disabled = false;
      botao.textContent = textoOriginal;
      resultado.textContent = erro.message || 'Não foi possível emitir o certificado.';
    }
  });
}

async function loadCertificado() {
  const card = document.querySelector('#section-certificado .certificado-card');
  if (!card || typeof TeacherMakersApi === 'undefined') return;

  try {
    const [modulos, certificado] = await Promise.all([
      TeacherMakersApi.getModulos(),
      TeacherMakersApi.getCertificado().catch((erro) => {
        // 401/404 significam "sem certificado"; 500/503 e falha de rede seguem para o estado de falha.
        if (erro.status === 401 || erro.status === 404) return null;
        throw erro;
      })
    ]);

    const user = TeacherMakersApi.getUser();
    const total = Array.isArray(modulos) ? modulos.length : 0;
    const concluidos = (modulos || []).filter((modulo) => {
      const introConcluida = modulo.isIntro && user.onboarding_concluido;
      return modulo.status === 'concluido' || introConcluida;
    }).length;

    if (total > 0 && concluidos === total) {
      renderCertificadoDisponivel(certificado);
      return;
    }

    renderCertificadoBloqueado(concluidos, total);
  } catch (erro) {
    renderCertificadoCard(`
      <div class="empty-state">
        <span class="empty-icon" id="empty-icon-cert"></span>
        <h3>Não foi possível carregar o certificado</h3>
        <p id="certificado-erro" role="status" aria-live="polite"></p>
      </div>
    `);
    const destinoErro = document.getElementById('certificado-erro');
    if (destinoErro) destinoErro.textContent = erro.message || 'Tente novamente mais tarde.';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  initCertificadoIcons();
  loadCertificado();
});
