const form = document.querySelector('#applicationForm');
const status = document.querySelector('#formStatus');
const API_URL = 'https://perfiles-y-metales-xela-backend.onrender.com/api/recruitment/applications';
const mobileMenuButton = document.querySelector('.mobile-menu-btn');
const mobileDropdown = document.querySelector('#mobileDropdown');
mobileMenuButton?.addEventListener('click', () => mobileDropdown?.classList.toggle('is-open'));
form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const button = form.querySelector('button[type="submit"]');
  button.disabled = true; status.textContent = 'Enviando solicitud…';
  const payload = Object.fromEntries(new FormData(form));
  payload.privacy_accepted = form.elements.privacy_accepted.checked;
  try {
    const response = await fetch(API_URL, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(payload) });
    const data = await response.json();
    if (!response.ok) throw new Error(data.message || 'No fue posible enviar la solicitud.');
    form.reset(); status.textContent = 'Recibimos tu solicitud. Gracias por querer formar parte del equipo.';
  } catch (error) { status.textContent = error.message; }
  finally { button.disabled = false; }
});
