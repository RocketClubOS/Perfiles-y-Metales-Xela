const form = document.querySelector('#applicationForm');
const status = document.querySelector('#formStatus');
const API_URL = 'https://perfiles-y-metales-xela-backend.onrender.com/api/recruitment/applications';
const mobileMenuButton = document.querySelector('.mobile-menu-btn');
const mobileDropdown = document.querySelector('#mobileDropdown');
mobileMenuButton?.addEventListener('click', () => mobileDropdown?.classList.toggle('is-open'));
const screeningQuestions = [
  ['screening_customer_service', 'Un cliente no sabe qué material necesita. ¿Cómo lo ayudarías?', ['Escucharía sus necesidades y buscaría orientación para ofrecerle una opción adecuada.', 'Le mostraría algunos productos y le pediría que eligiera.', 'Le diría que revise el catálogo por su cuenta.']],
  ['screening_problem_solving', 'Si no conoces la respuesta sobre un producto, ¿qué harías?', ['Lo confirmaría con una persona responsable antes de responder.', 'Daría una respuesta aproximada para avanzar rápido.', 'Evitaría atender la consulta.']],
  ['screening_responsibility', '¿Qué significa para ti dar una buena atención?', ['Cumplir lo prometido, ser claro y tratar a cada persona con respeto.', 'Atender rápido aunque falten algunos detalles.', 'Resolver solo lo estrictamente necesario.']],
  ['screening_learning', 'Cuéntanos cómo reaccionas cuando necesitas aprender algo nuevo.', ['Pregunto, practico y busco mejorar hasta dominarlo.', 'Espero a que alguien me explique todo.', 'Prefiero evitar tareas que todavía no conozco.']],
  ['screening_organization', 'Si recibes varias tareas al mismo tiempo, ¿cómo las organizas?', ['Priorizo, confirmo tiempos y avanzo de forma ordenada.', 'Empiezo por la más fácil sin revisar prioridades.', 'Hago varias a la vez sin un orden definido.']],
  ['screening_teamwork', '¿Qué haces cuando surge una diferencia con un compañero?', ['Converso con respeto y busco una solución que ayude al equipo.', 'Dejo que la situación se resuelva sola.', 'Continúo trabajando sin comunicarlo.']],
];
const screening = document.createElement('section');
screening.className = 'screening-section';
screening.innerHTML = '<p class="eyebrow">Conócenos mejor</p><h3>Una breve entrevista</h3><p>Estas situaciones nos ayudan a entender cómo trabajas. No hay respuestas perfectas: responde con honestidad.</p>';
screeningQuestions.forEach(([name, question, options]) => {
  const label = document.createElement('label');
  label.textContent = question;
  const select = document.createElement('select');
  select.name = name; select.required = true;
  select.innerHTML = '<option value="">Selecciona una respuesta</option>' + options.map((option, index) => `<option value="${2 - index}|${option}">${option}</option>`).join('');
  label.append(select); screening.append(label);
});
form.querySelector('.consent').before(screening);
const resumeInput = form.elements.resume;
resumeInput.addEventListener('change', () => {
  const file = resumeInput.files[0];
  resumeInput.setCustomValidity(file && (
    file.size > 5 * 1024 * 1024 ||
    !/\.(pdf|doc|docx)$/i.test(file.name)
  ) ? 'Adjunta un archivo PDF, DOC o DOCX de máximo 5 MB.' : '');
});
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true; status.textContent = 'Enviando solicitud…';
  const payload = new FormData(form);
  payload.set('privacy_accepted', String(form.elements.privacy_accepted.checked));
  try {
    const response = await fetch(API_URL, { method: 'POST', body: payload });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'No fue posible enviar la solicitud.');
    form.reset(); status.textContent = 'Recibimos tu solicitud. Gracias por querer formar parte del equipo.';
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});
