// ─── Reusable Service-Specific Document Upload Manager ────────────────────
// Handles required/optional document slots, MIME & size validation, live image
// thumbnails, PDF badges, replace/remove actions, and secure backend upload.

import { escapeHtml, iconSvg, showToast } from '../website-core.js';

function formatFileSize(bytes) {
  const n = Number(bytes || 0);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const str = String(reader.result || '');
      const comma = str.indexOf(',');
      resolve(comma >= 0 ? str.slice(comma + 1) : str);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

function isFileTypeAllowed(file, acceptStr) {
  if (!acceptStr || acceptStr === '*/*') return true;
  const rules = acceptStr.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const name = String(file.name || '').toLowerCase();
  const type = String(file.type || '').toLowerCase();
  return rules.some((rule) => {
    if (rule.startsWith('.')) return name.endsWith(rule);
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1));
    return type === rule;
  });
}

function statusBadgeHtml(status) {
  if (status === 'uploaded') return '<span class="badge badge-success">Uploaded</span>';
  if (status === 'uploading') return '<span class="badge badge-brand">Uploading...</span>';
  if (status === 'error') return '<span class="badge badge-danger">Upload Failed</span>';
  return '<span class="badge badge-brand">Ready</span>';
}

export function createDocumentManager({ slots = [], accept = '.pdf,image/*', maxMb = 5, onChange = null } = {}) {
  const normalizedSlots = slots.map((s, idx) => ({
    id: s.id || `doc-${idx}`,
    label: s.label || `Document ${idx + 1}`,
    hint: s.hint || `PDF, JPG or PNG up to ${maxMb} MB`,
    required: Boolean(s.required),
    accept: s.accept || accept,
  }));

  const staged = new Map(); // slotId -> { slotId, slotLabel, fileName, base64, previewUrl, isImage, sizeText, status }

  function renderHtml() {
    if (!normalizedSlots.length) {
      return `
        <div class="ap-info-box">
          <strong>No document upload required for this service.</strong> You can proceed directly to the next step.
        </div>
      `;
    }
    return `
      <div class="ap-upload-grid">
        ${normalizedSlots.map((slot, idx) => {
          const fileObj = staged.get(slot.id);
          const hasFile = Boolean(fileObj);
          return `
            <div class="ap-upload-card ${hasFile ? 'has-file' : ''}" data-dm-slot="${escapeHtml(slot.id)}">
              <div class="ap-upload-main">
                <div class="ap-upload-thumb">
                  ${hasFile && fileObj.isImage && fileObj.previewUrl
                    ? `<img src="${escapeHtml(fileObj.previewUrl)}" alt="${escapeHtml(fileObj.fileName)}">`
                    : iconSvg(hasFile ? 'fileText' : 'upload', 22)}
                </div>
                <div class="ap-upload-meta">
                  <div class="ap-upload-title-row">
                    <strong>${escapeHtml(slot.label)}</strong>
                    ${slot.required
                      ? '<span class="badge badge-warning">Required</span>'
                      : '<span class="badge badge-neutral">Optional</span>'}
                    ${hasFile ? statusBadgeHtml(fileObj.status) : ''}
                  </div>
                  <span>${hasFile
                    ? `${escapeHtml(fileObj.fileName)} · ${escapeHtml(fileObj.sizeText)}`
                    : escapeHtml(slot.hint)}</span>
                </div>
              </div>
              <div class="ap-upload-actions">
                <label class="ap-upload-pick" for="dm-input-${idx}">
                  ${iconSvg('upload', 13)}
                  <span>${hasFile ? 'Replace' : 'Choose File'}</span>
                  <input type="file" id="dm-input-${idx}" data-dm-input="${escapeHtml(slot.id)}" accept="${escapeHtml(slot.accept)}" hidden>
                </label>
                ${hasFile ? `<button type="button" class="ap-upload-remove" data-dm-remove="${escapeHtml(slot.id)}" title="Remove file" aria-label="Remove ${escapeHtml(slot.label)}">×</button>` : ''}
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;
  }

  function rerender(container) {
    if (!container) return;
    container.innerHTML = renderHtml();
    bind(container);
  }

  function bind(container) {
    if (!container) return;
    container.querySelectorAll('[data-dm-input]').forEach((input) => {
      input.addEventListener('change', async () => {
        const slotId = input.getAttribute('data-dm-input');
        const slot = normalizedSlots.find((s) => s.id === slotId);
        const file = input.files?.[0];
        if (!slot || !file) return;

        if (!isFileTypeAllowed(file, slot.accept)) {
          showToast(`Unsupported file type for ${slot.label}. Allowed: ${slot.accept}`, 'danger');
          input.value = '';
          return;
        }
        if (file.size > maxMb * 1024 * 1024) {
          showToast(`${file.name} exceeds ${maxMb} MB limit.`, 'danger');
          input.value = '';
          return;
        }

        try {
          const prev = staged.get(slotId);
          if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
          const isImage = String(file.type || '').startsWith('image/');
          const previewUrl = isImage ? URL.createObjectURL(file) : '';
          const base64 = await fileToBase64(file);
          staged.set(slotId, {
            slotId,
            slotLabel: slot.label,
            fileName: file.name,
            base64,
            previewUrl,
            isImage,
            sizeText: formatFileSize(file.size),
            status: 'ready',
          });
          rerender(container);
          showToast(`${slot.label} attached.`, 'success');
          if (typeof onChange === 'function') onChange();
        } catch {
          showToast('Could not read the selected file. Please try again.', 'danger');
        }
      });
    });

    container.querySelectorAll('[data-dm-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const slotId = btn.getAttribute('data-dm-remove');
        const prev = staged.get(slotId);
        if (prev?.previewUrl) URL.revokeObjectURL(prev.previewUrl);
        staged.delete(slotId);
        rerender(container);
        if (typeof onChange === 'function') onChange();
      });
    });
  }

  function validateRequired() {
    const missing = normalizedSlots
      .filter((slot) => slot.required && !staged.has(slot.id))
      .map((slot) => slot.label);
    return { valid: missing.length === 0, missing };
  }

  function getStagedEntries() {
    return Array.from(staged.values());
  }

  function getSummaryNames() {
    return Array.from(staged.values()).map((f) => `${f.slotLabel}: ${f.fileName}`);
  }

  async function uploadAll(orderId, apiFetchFn) {
    const uploaded = [];
    for (const entry of staged.values()) {
      entry.status = 'uploading';
      try {
        const res = await apiFetchFn('/api/orders/document-files', {
          method: 'POST',
          body: {
            orderId,
            docType: entry.slotLabel,
            fileName: entry.fileName,
            fileData: entry.base64,
          },
        });
        entry.status = 'uploaded';
        if (Array.isArray(res?.documents)) {
          uploaded.splice(0, uploaded.length, ...res.documents);
        } else {
          uploaded.push({ doc_type: entry.slotLabel, file_name: entry.fileName });
        }
      } catch {
        entry.status = 'error';
      }
    }
    return uploaded;
  }

  return {
    slots: normalizedSlots,
    renderHtml,
    bind,
    rerender,
    validateRequired,
    getStagedEntries,
    getSummaryNames,
    uploadAll,
  };
}
