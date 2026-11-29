// Fail-closed: sem api.js, aborta a renderização em vez de cair em escape identidade.
function escapeHtmlObrigatorio(valor) {
  if (typeof window.tmEscapeHtml !== 'function') {
    throw new Error('Utilitário de escape HTML indisponível. Recarregue a página.');
  }
  return window.tmEscapeHtml(valor);
}

document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('diagnostic-form');
  const alertBox = document.getElementById('diagnostic-alert');
  const loading = document.getElementById('diagnostic-loading');
  const questionHeading = document.getElementById('diagnostic-question');
  const options = document.getElementById('diagnostic-options');
  const progress = document.getElementById('diagnostic-progress');
  const back = document.getElementById('diagnostic-back');
  const next = document.getElementById('diagnostic-next');
  const submit = document.getElementById('diagnostic-submit');
  const review = document.getElementById('diagnostic-review');
  const reviewList = document.getElementById('diagnostic-review-list');

  if (!TeacherMakersApi.isAuthenticated()) { window.location.href = 'Login.html'; return; }

  let questions = [];
  let answers = {};
  let index = 0;
  // Só uma tentativa in_progress pode receber respostas parciais. A submissão
  // final desliga esse sinal antes de chamar a API, para que nenhum PUT fique
  // pendente e tente sobrescrever uma tentativa já concluída.
  let tentativaAtiva = false;
  let salvando = false;
  let salvarNovamente = false;
  const showError = (message) => {
    alertBox.textContent = message;
    alertBox.hidden = false;
  };

  // Aviso não bloqueante: role=status/aria-live=polite não interrompe quem está
  // usando o leitor de tela, ao contrário do alerta de validação (assertive).
  const saveStatus = document.createElement('p');
  saveStatus.className = 'diagnostic-save-status';
  saveStatus.setAttribute('role', 'status');
  saveStatus.setAttribute('aria-live', 'polite');
  saveStatus.hidden = true;
  form.appendChild(saveStatus);

  // REM-11 / D-38: ?view=result (gerado no dashboard) abre a consulta de
  // respostas; só quando a seção de revisão existe na página.
  const urlParams = new URLSearchParams(window.location.search);
  const pedirResultado = urlParams.get('view') === 'result' && Boolean(review && reviewList);

  try {
    const attempt = await TeacherMakersApi.getDiagnostic();
    if (attempt.status === 'completed' || pedirResultado) {
      showReview(attempt);
      return;
    }
    questions = attempt.questions || [];
    answers = attempt.answers || {};
    tentativaAtiva = attempt.status === 'in_progress';
    if (questions.length !== 10) throw new Error('O conteúdo aprovado do questionário não está disponível. O onboarding não foi concluído.');
    loading.hidden = true;
    form.hidden = false;
    render();
  } catch (error) {
    loading.hidden = true;
    showError(error.message || 'Não foi possível carregar o pré-teste. Tente novamente mais tarde.');
  }

  function render() {
    const question = questions[index];
    questionHeading.textContent = question.prompt;
    progress.textContent = `Questão ${index + 1} de ${questions.length}`;
    back.disabled = index === 0;
    next.hidden = index === questions.length - 1;
    submit.hidden = index !== questions.length - 1;
    options.replaceChildren();
    question.options.forEach((option, optionIndex) => {
      const label = document.createElement('label');
      label.className = 'diagnostic-option';
      const input = document.createElement('input');
      input.type = 'radio';
      input.name = `question-${question.id}`;
      input.value = option.id;
      input.required = true;
      input.checked = answers[question.id] === option.id;
      label.append(input, document.createTextNode(option.label));
      options.appendChild(label);
    });
    questionHeading.focus?.();
  }

  // Serializa o estado atual (não apenas a última marcação) no formato aceito
  // por PUT /diagnostic/answers: [{ questionId, optionId }, ...].
  function respostasAtuais() {
    return questions
      .filter((question) => Object.prototype.hasOwnProperty.call(answers, question.id) && answers[question.id])
      .map((question) => ({ questionId: question.id, optionId: answers[question.id] }));
  }

  function salvarRespostasParciais() {
    if (!tentativaAtiva) return;
    if (salvando) {
      // Uma nova escolha durante o envio dispara outro PUT com o estado mais
      // recente; a interação nunca espera a rede.
      salvarNovamente = true;
      return;
    }
    const respostas = respostasAtuais();
    if (respostas.length === 0) return;
    salvando = true;
    Promise.resolve()
      .then(() => TeacherMakersApi.saveDiagnosticAnswers(respostas))
      .then(() => {
        saveStatus.textContent = '';
        saveStatus.hidden = true;
      })
      .catch(() => {
        // Falha silenciosa para a interface: nenhum botão é desabilitado e o
        // aluno continua respondendo. O aviso é removido no próximo êxito.
        saveStatus.textContent = 'Não foi possível salvar seu progresso agora. Continue respondendo; tentaremos novamente na próxima escolha.';
        saveStatus.hidden = false;
      })
      .finally(() => {
        salvando = false;
        if (salvarNovamente) {
          salvarNovamente = false;
          salvarRespostasParciais();
        }
      });
  }

  options.addEventListener('change', (event) => {
    if (!event.target.matches('input[type="radio"]')) return;
    const question = questions[index];
    if (!question) return;
    answers[question.id] = event.target.value;
    salvarRespostasParciais();
  });
  back.addEventListener('click', () => { if (index > 0) { index--; render(); } });
  next.addEventListener('click', () => {
    if (!answers[questions[index].id]) { showError('Selecione uma resposta para continuar.'); return; }
    index++;
    alertBox.hidden = true;
    render();
  });
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (questions.some((question) => !answers[question.id])) { showError('Responda às 10 questões antes de concluir.'); return; }
    // A partir daqui o PUT parcial não pode mais correr: a submissão final é a
    // única escrita autorizada. Se ela falhar, a tentativa volta a ficar ativa.
    tentativaAtiva = false;
    salvarNovamente = false;
    submit.disabled = true;
    submit.textContent = 'Salvando…';
    try {
      await TeacherMakersApi.submitDiagnostic(questions.map((question) => ({ questionId: question.id, optionId: answers[question.id] })));
      showReview({ questions, answers });
    } catch (error) {
      tentativaAtiva = true;
      submit.disabled = false;
      submit.textContent = 'Concluir pré-teste';
      showError(error.message || 'Não foi possível registrar suas respostas.');
    }
  });

  function showReview(attempt) {
    form.hidden = true;
    loading.hidden = true;
    alertBox.hidden = true;

    const response = attempt.answers || {};
    const escape = escapeHtmlObrigatorio;
    const items = (attempt.questions || []).map((question, position) => {
      const escolhida = response[question.id];
      const opcao = (question.options || []).find((option) => option.id === escolhida);
      const rotulo = opcao ? `${opcao.id}) ${opcao.label}` : 'Não respondida';
      return `
        <article class="diagnostic-review-item">
          <h3>${position + 1}. ${escape(question.prompt)}</h3>
          <p class="diagnostic-review-answer">Sua resposta: ${escape(rotulo)}</p>
        </article>
      `;
    });

    reviewList.innerHTML = items.join('') || '<p>Suas respostas não estão disponíveis no momento.</p>';
    document.getElementById('diagnostic-review-home').href =
      TeacherMakersApi.getUser().onboarding_concluido ? 'home.html' : 'introducao.html';
    review.hidden = false;
    document.getElementById('diagnostic-review-title').focus?.();
  }
});