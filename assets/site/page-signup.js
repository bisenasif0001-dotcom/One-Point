import { apiFetch, mountSiteShell } from './website-core.js';

function getSafeReturnUrl() {
  const params = new URLSearchParams(window.location.search);
  const raw = params.get('returnUrl') || params.get('return_url') || '';
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || /^\/\\/.test(raw) || /^[a-z][a-z0-9+.-]*:/i.test(raw)) {
    return '';
  }
  return raw;
}

(async function initSignup() {
  await mountSiteShell('');
  const form = document.getElementById('signup-form');
  const statusEl = document.getElementById('signup-status');
  const submitBtn = document.getElementById('signup-submit');
  if (!form) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('su-name').value.trim();
    const phone = document.getElementById('su-phone').value.replace(/\D/g, '').slice(-10);
    const email = document.getElementById('su-email').value.trim();
    const password = document.getElementById('su-password').value;
    const address = document.getElementById('su-address').value.trim();

    if (statusEl) statusEl.style.display = 'none';
    if (submitBtn) submitBtn.disabled = true;

    try {
      const data = await apiFetch('/api/auth/signup', {
        method: 'POST',
        body: { name, phone, email, password, address },
      });
      if (data.sessionToken) {
        localStorage.setItem('opds_customer_session', data.sessionToken);
      }
      if (data.user) {
        localStorage.setItem('opds_customer_user', JSON.stringify(data.user));
      }
      const next = getSafeReturnUrl() || '/customer-account-overview.html?welcome=1';
      window.location.href = next;
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message || 'Could not create account.';
        statusEl.style.color = 'var(--danger)';
        statusEl.style.display = 'block';
      }
      if (submitBtn) submitBtn.disabled = false;
    }
  });
})();
