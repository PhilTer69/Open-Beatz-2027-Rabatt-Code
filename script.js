(() => {
  const measurementId = 'G-1GSW1FLHVX';
  const analyticsAllowed = () => window['ga-disable-' + measurementId] === false;
  const statusTimers = new WeakMap();
  const english = document.documentElement.lang === 'en';
  const messages = english
    ? { copied: 'Code copied ✓', manual: 'Code selected. Copy it to continue.' }
    : { copied: 'Code kopiert ✓', manual: 'Code markiert. Du kannst ihn jetzt kopieren.' };

  function trackCodeCopy(placement) {
    if (!analyticsAllowed() || typeof window.gtag !== 'function') return;
    try {
      window.gtag('event', 'copy_code', { send_to: measurementId, placement });
    } catch {
      // Analytics must not interrupt copying or navigation.
    }
  }

  function showStatus(status, message) {
    clearTimeout(statusTimers.get(status));
    status.textContent = message;
    statusTimers.set(status, setTimeout(() => { status.textContent = ''; }, 3500));
  }

  function copyWithLegacyClipboard(code) {
    const field = document.createElement('textarea');
    const focused = document.activeElement;
    field.value = code;
    field.readOnly = true;
    Object.assign(field.style, { position: 'fixed', inset: '0 auto auto 0', opacity: '0' });
    document.body.append(field);
    field.select();
    try {
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      field.remove();
      focused?.focus({ preventScroll: true });
    }
  }

  async function copyCode(button) {
    const widget = button.closest('[data-copy-widget]');
    const code = widget.querySelector('[data-code]');
    const status = widget.querySelector('[data-copy-status]');
    const value = code.textContent.trim();
    const allowedAtActivation = analyticsAllowed();
    let copied = false;

    if (navigator.clipboard?.writeText && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(value);
        copied = true;
      } catch {
        copied = copyWithLegacyClipboard(value);
      }
    } else {
      copied = copyWithLegacyClipboard(value);
    }

    if (copied) {
      showStatus(status, messages.copied);
      if (allowedAtActivation) trackCodeCopy(widget.dataset.copyWidget);
      return;
    }

    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(code);
    selection?.removeAllRanges();
    selection?.addRange(range);
    showStatus(status, messages.manual);
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('[data-copy-button]');
    if (button) void copyCode(button);
  });
})();
