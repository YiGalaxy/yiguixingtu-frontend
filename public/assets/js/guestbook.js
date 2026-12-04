(() => {
  const assistant = document.querySelector('[data-guestbook-assistant]');
  const trigger = document.querySelector('[data-assistant-trigger]');
  const bubbleMessage = document.querySelector('[data-assistant-message]');
  const dialog = document.querySelector('[data-guestbook-dialog]');
  const form = document.querySelector('[data-guestbook-form]');
  const status = document.querySelector('[data-guestbook-status]');
  const closeButton = document.querySelector('[data-guestbook-close]');
  const submitButton = form?.querySelector('[type="submit"]');
  if (!assistant || !trigger || !dialog || !form || !bubbleMessage || !status || !submitButton) return;

  const copy = {
    idle: '来都来了，还是留下您的足迹吧',
    writing: '正在替你收好这封信……',
    success: '谢谢您的光临，期待下次再见。',
    error: '要不再试试？',
  };
  const characterTitle = trigger.querySelector('#guestbook-character-title');
  let timeoutId;
  let requestController;
  let csrfToken;

  async function getCsrfToken() {
    if (csrfToken) return csrfToken;
    const response = await fetch('/api/admin/auth/csrf', { credentials: 'same-origin' });
    const envelope = await response.json();
    if (!response.ok || !envelope.data?.token) throw new Error(envelope.message || '安全令牌初始化失败');
    csrfToken = envelope.data.token;
    return csrfToken;
  }

  function setState(state) {
    window.clearTimeout(timeoutId);
    assistant.dataset.state = state;
    bubbleMessage.textContent = copy[state];
    characterTitle.textContent = state === 'idle' ? '戴眼镜、拿着羽毛笔的魔法秘书' : `魔法秘书${{ writing: '埋头写信', success: '鞠躬致谢', error: '不好意思地道歉' }[state]}`;
    if (state === 'success' || state === 'error') {
      timeoutId = window.setTimeout(() => setState('idle'), 10000);
    }
  }

  function openForm() {
    window.clearTimeout(timeoutId);
    setState('writing');
    status.textContent = '';
    status.removeAttribute('data-error');
    if (!dialog.open) dialog.showModal();
    form.elements.name.focus({ preventScroll: true });
  }

  trigger.addEventListener('click', openForm);
  closeButton?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (assistant.dataset.state === 'writing') setState('idle');
  });

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = new FormData(form);
    requestController?.abort();
    requestController = new AbortController();
    submitButton.disabled = true;
    status.textContent = '信笺正在送往档案室……';
    status.removeAttribute('data-error');

    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': await getCsrfToken() },
        signal: requestController.signal,
        body: JSON.stringify({
          source: 'guestbook',
          name: values.get('name'),
          email: values.get('email'),
          subject: values.get('subject'),
          body: values.get('body'),
        }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.message || result.error || '留言没有送达，请稍后再试。');
      form.reset();
      dialog.close();
      setState('success');
    } catch (error) {
      if (error.name === 'AbortError') return;
      status.textContent = error.message || '留言没有送达，请稍后再试。';
      status.dataset.error = 'true';
      dialog.close();
      setState('error');
    } finally {
      submitButton.disabled = false;
      requestController = null;
    }
  });
})();
