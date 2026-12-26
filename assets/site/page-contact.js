import {
  OPDS_SITE,
  apiFetch,
  fetchCurrentUser,
  iconSvg,
  mountSiteShell,
  showToast,
  whatsappLink,
} from './website-core.js';

async function initContactPage() {
  await mountSiteShell('contact');
  const user = await fetchCurrentUser();

  const form = document.getElementById('contact-support-form');
  const noteEl = document.getElementById('contact-auth-note');
  const submitBtn = document.getElementById('contact-submit-btn');

  if (user && noteEl) {
    noteEl.innerHTML = `<span class="badge badge-success">Signed in as ${user.name || user.phone} — sends directly to Desk Support Queue</span>`;
    const nameInput = document.getElementById('ct-name');
    const phoneInput = document.getElementById('ct-phone');
    if (nameInput && user.name) nameInput.value = user.name;
    if (phoneInput && user.phone) phoneInput.value = user.phone;
  }

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('ct-name').value.trim();
      const phone = document.getElementById('ct-phone').value.trim();
      const subject = document.getElementById('ct-subject').value.trim();
      const message = document.getElementById('ct-message').value.trim();

      if (user) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = `${iconSvg('loader', 14, 'spin')} Sending to Desk...`;
        try {
          const res = await apiFetch('/api/customer/tickets', {
            method: 'POST',
            body: { subject, message: `${message}\n\n[Contact: ${name} · ${phone}]` },
          });
          showToast(`Support Ticket ${res.ticketId || ''} logged with our desk!`, 'success');
          form.reset();
        } catch (err) {
          showToast(err.message || 'Unable to submit ticket. Opening WhatsApp Desk...', 'warning');
          window.open(whatsappLink(`Hello ${OPDS_SITE.brandName}, my name is ${name} (${phone}). Subject: ${subject}. ${message}`), '_blank', 'noopener');
        } finally {
          submitBtn.disabled = false;
          submitBtn.innerHTML = 'Send Inquiry';
        }
      } else {
        window.open(whatsappLink(`Hello ${OPDS_SITE.brandName}, my name is ${name} (${phone}). Subject: ${subject}. ${message}`), '_blank', 'noopener');
        showToast('Opened WhatsApp Helpdesk with your message.', 'success');
      }
    });
  }
}

initContactPage();
