const form = document.querySelector('#applicationForm');
const status = document.querySelector('#formStatus');
const API_URL = 'https://perfiles-y-metales-xela-backend.onrender.com/api/recruitment/applications';
const mobileMenuButton = document.querySelector('.mobile-menu-btn');
const mobileDropdown = document.querySelector('#mobileDropdown');
const startApplicationButtons = [...document.querySelectorAll('[data-start-application]')];
const applicationSection = document.querySelector('#application');
const applicationFormWrap = document.querySelector('#applicationFormWrap');
const success = document.querySelector('#applicationSuccess');
const stepPanels = [...form.querySelectorAll('[data-form-step]')];
const stepIndicators = [...form.querySelectorAll('[data-step-indicator]')];
const stepTitle = document.querySelector('#stepTitle');
const nextButton = document.querySelector('#nextStep');
const backButton = document.querySelector('#backStep');
const submitButton = document.querySelector('#submitApplication');
const resumeInput = form.elements.resume;
const resumeHelp = document.querySelector('#resumeHelp');
const consentRow = document.querySelector('#consentRow');
let interviewPanels = [];
let interviewIndex = 0;
let currentStep = 1;

function closeMobileMenu() {
  mobileDropdown?.classList.remove('is-open');
  mobileMenuButton?.setAttribute('aria-expanded', 'false');
  mobileMenuButton?.setAttribute('aria-label', 'Abrir menú');
}
mobileMenuButton?.addEventListener('click', () => {
  const isOpen = mobileDropdown?.classList.toggle('is-open') ?? false;
  mobileMenuButton.setAttribute('aria-expanded', String(isOpen));
  mobileMenuButton.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
});
mobileDropdown?.querySelectorAll('a').forEach((link) => link.addEventListener('click', closeMobileMenu));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') closeMobileMenu();
});

const stepNames = ['Datos de contacto', 'Puesto y experiencia', 'Entrevista breve'];
function showStep(step, shouldScroll = true) {
  currentStep = step;
  stepPanels.forEach((panel) => { panel.hidden = Number(panel.dataset.formStep) !== step; });
  stepIndicators.forEach((indicator) => {
    const number = Number(indicator.dataset.stepIndicator);
    indicator.classList.toggle('is-active', number === step);
    indicator.classList.toggle('is-complete', number < step);
    if (number === step) indicator.setAttribute('aria-current', 'step');
    else indicator.removeAttribute('aria-current');
  });
  stepTitle.textContent = stepNames[step - 1];
  backButton.textContent = 'Regresar';
  backButton.hidden = step === 1;
  nextButton.hidden = step === 3;
  submitButton.hidden = true;
  status.textContent = '';
  status.classList.remove('is-error');
  if (step === 3) showInterviewQuestion(interviewIndex, false);
  if (shouldScroll) form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

startApplicationButtons.forEach((button) => button.addEventListener('click', () => {
  applicationSection.classList.remove('is-closed');
  applicationFormWrap.hidden = false;
  form.hidden = false;
  showStep(1, false);
  form.scrollIntoView({ behavior: 'smooth', block: 'start' });
}));

const screeningQuestions = [
  ['screening_customer_service', 'Un cliente no sabe qué material necesita. ¿Cómo lo ayudarías?', ['Escucharía sus necesidades y buscaría orientación para ofrecerle una opción adecuada.', 'Le mostraría algunos productos y le pediría que eligiera.', 'Le diría que revise el catálogo por su cuenta.']],
  ['screening_problem_solving', 'Si no conoces la respuesta sobre un producto, ¿qué harías?', ['Lo confirmaría con una persona responsable antes de responder.', 'Daría una respuesta aproximada para avanzar rápido.', 'Evitaría atender la consulta.']],
  ['screening_responsibility', '¿Qué significa para ti dar una buena atención?', ['Cumplir lo prometido, ser claro y tratar a cada persona con respeto.', 'Atender rápido aunque falten algunos detalles.', 'Resolver solo lo estrictamente necesario.']],
  ['screening_learning', 'Cuéntanos cómo reaccionas cuando necesitas aprender algo nuevo.', ['Pregunto, practico y busco mejorar hasta dominarlo.', 'Espero a que alguien me explique todo.', 'Prefiero evitar tareas que todavía no conozco.']],
  ['screening_organization', 'Si recibes varias tareas al mismo tiempo, ¿cómo las organizas?', ['Priorizo, confirmo tiempos y avanzo de forma ordenada.', 'Empiezo por la más fácil sin revisar prioridades.', 'Hago varias a la vez sin un orden definido.']],
  ['screening_teamwork', '¿Qué haces cuando surge una diferencia con un compañero?', ['Converso con respeto y busco una solución que ayude al equipo.', 'Dejo que la situación se resuelva sola.', 'Continúo trabajando sin comunicarlo.']],
];

function mountInterview() {
  const host = document.querySelector('#screeningHost');
  if (host.childElementCount) return;
  const section = document.createElement('section');
  section.className = 'screening-section';
  section.setAttribute('aria-labelledby', 'screening-title');
  section.innerHTML = '<h3 id="screening-title">Una breve entrevista</h3><p class="screening-intro">Elige la respuesta que mejor refleje cómo actuarías.</p><div class="interview-counter" id="interviewCounter" aria-live="polite"></div><div class="interview-progress" role="progressbar" aria-label="Progreso de la entrevista" aria-valuemin="1" aria-valuemax="6" aria-valuenow="1"><span id="interviewProgressBar"></span></div><div class="screening-questions" id="interviewQuestions"></div>';
  const questionsHost = section.querySelector('#interviewQuestions');
  screeningQuestions.forEach(([name, question, options], questionIndex) => {
    const panel = document.createElement('div');
    panel.className = 'interview-question';
    panel.dataset.interviewQuestion = String(questionIndex);
    panel.hidden = questionIndex !== 0;
    const fieldset = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = question;
    fieldset.append(legend);
    options.forEach((option, optionIndex) => {
      const label = document.createElement('label');
      label.className = 'answer-option';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = name;
      radio.value = `${2 - optionIndex}|${option}`;
      radio.required = optionIndex === 0;
      const copy = document.createElement('span');
      copy.textContent = option;
      label.append(radio, copy);
      fieldset.append(label);
    });
    panel.append(fieldset);
    questionsHost.append(panel);
  });
  host.append(section);
  interviewPanels = [...section.querySelectorAll('[data-interview-question]')];
}

function showInterviewQuestion(index, shouldScroll = true) {
  if (!interviewPanels.length) return;
  interviewIndex = Math.max(0, Math.min(index, interviewPanels.length - 1));
  interviewPanels.forEach((panel, panelIndex) => { panel.hidden = panelIndex !== interviewIndex; });
  const current = interviewIndex + 1;
  document.querySelector('#interviewCounter').textContent = `Pregunta ${current} de ${interviewPanels.length}`;
  document.querySelector('.interview-progress').setAttribute('aria-valuenow', String(current));
  document.querySelector('#interviewProgressBar').style.width = `${(current / interviewPanels.length) * 100}%`;
  backButton.textContent = 'Anterior';
  backButton.hidden = false;
  nextButton.hidden = interviewIndex === interviewPanels.length - 1;
  submitButton.hidden = interviewIndex !== interviewPanels.length - 1;
  consentRow.hidden = interviewIndex !== interviewPanels.length - 1;
  status.textContent = '';
  status.classList.remove('is-error');
  if (shouldScroll) document.querySelector('#screeningHost').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

nextButton.addEventListener('click', () => {
  if (currentStep === 3) {
    const invalidAnswer = interviewPanels[interviewIndex].querySelector(':invalid');
    if (invalidAnswer) {
      invalidAnswer.reportValidity();
      return;
    }
    showInterviewQuestion(interviewIndex + 1);
    return;
  }
  const panel = stepPanels.find((item) => Number(item.dataset.formStep) === currentStep);
  const invalidField = panel.querySelector(':invalid');
  if (invalidField) {
    invalidField.reportValidity();
    return;
  }
  if (currentStep === 2) {
    mountInterview();
    interviewIndex = 0;
    showStep(3);
    return;
  }
  showStep(currentStep + 1);
});
backButton.addEventListener('click', () => {
  if (currentStep === 3 && interviewIndex > 0) {
    showInterviewQuestion(interviewIndex - 1);
    return;
  }
  showStep(currentStep - 1);
});

resumeInput.addEventListener('change', () => {
  const file = resumeInput.files[0];
  resumeInput.setCustomValidity(file && (
    file.size > 5 * 1024 * 1024 ||
    !/\.(pdf|doc|docx)$/i.test(file.name)
  ) ? 'Adjunta un archivo PDF, DOC o DOCX de máximo 5 MB.' : '');
  resumeHelp.textContent = file ? `${file.name} · ${(file.size / (1024 * 1024)).toFixed(2)} MB` : 'PDF, DOC o DOCX · máximo 5 MB';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (currentStep !== 3 || !form.reportValidity()) return;
  const controls = [backButton, submitButton];
  controls.forEach((button) => { button.disabled = true; });
  form.setAttribute('aria-busy', 'true');
  status.classList.remove('is-error');
  status.textContent = 'Enviando tu solicitud…';
  const payload = new FormData(form);
  payload.set('privacy_accepted', String(form.elements.privacy_accepted.checked));
  try {
    const response = await fetch(API_URL, { method: 'POST', body: payload });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || 'No fue posible enviar la solicitud. Inténtalo de nuevo.');
    form.reset();
    resumeHelp.textContent = 'PDF, DOC o DOCX · máximo 5 MB';
    form.hidden = true;
    success.hidden = false;
    success.scrollIntoView({ behavior: 'smooth', block: 'center' });
  } catch (error) {
    status.classList.add('is-error');
    status.textContent = error.message;
    controls.forEach((button) => { button.disabled = false; });
  } finally {
    form.removeAttribute('aria-busy');
  }
});
