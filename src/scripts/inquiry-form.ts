declare global { interface Window { profenceAttribution?: () => unknown; } }
type Kind = 'contact' | 'calculator';
const MAX_BYTES = 500 * 1024;
export function bindInquiryForm(form: HTMLFormElement, kind: Kind, status: HTMLElement, beforeSend?: () => void) {
  let busy = false;
  let lastBody = '';
  let requestId = '';
  let accepted = false;
  let attribution: unknown = null;
  form.addEventListener('input', () => { if (accepted) { accepted = false; form.querySelector<HTMLButtonElement>('[type=submit]')!.disabled = false; } });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || accepted || !form.reportValidity()) return;
    busy = true;
    const button = form.querySelector<HTMLButtonElement>('[type=submit]')!;
    const label = button.textContent;
    button.disabled = true;
    button.textContent = 'Wysyłanie…';
    status.hidden = false;
    status.textContent = 'Przesyłamy zapytanie…';
    try {
      beforeSend?.();
      const data = new FormData(form);
      const fields: Record<string, string> = {};
      for (const [key, value] of data) if (typeof value === 'string') fields[key] = value;
      const files = Array.from(form.querySelector<HTMLInputElement>('#calc-files')?.files || []);
      if (files.length > 3 || files.reduce((sum, file) => sum + file.size, 0) > MAX_BYTES) throw new Error('Dodaj maksymalnie 3 pliki o łącznym rozmiarze do 500 KB. Większe pliki możesz dosłać e-mailem.');
      const attachments = await Promise.all(files.map(async file => {
        if (!['image/jpeg','image/png','image/webp','application/pdf'].includes(file.type)) throw new Error('Dozwolone są pliki JPG, PNG, WebP i PDF.');
        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = '';
        for (const byte of bytes) binary += String.fromCharCode(byte);
        return { filename: file.name, contentType: file.type, content: btoa(binary) };
      }));
      const body = JSON.stringify({ ...fields, kind, attachments });
      if (lastBody !== body) { lastBody = body; requestId = crypto.randomUUID(); attribution = window.profenceAttribution?.() ?? null; }
      // Revoking consent before a retry removes attribution; it never creates another lead.
      if (!window.profenceAttribution?.()) attribution = null;
      const response = await fetch('/api/inquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...JSON.parse(body), requestId, attribution, pagePath: window.location.pathname }), signal: AbortSignal.timeout(25000) });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) throw new Error(result?.error || 'Nie udało się potwierdzić przyjęcia zapytania. Spróbuj ponownie lub napisz na m.blach@sppro.io.');
      accepted = true;
      status.textContent = 'Dziękujemy! Zapisaliśmy Twoje zapytanie. Potwierdzenie i podsumowanie wyślemy na podany e-mail. Sprawdź również folder spam.';
      document.dispatchEvent(new CustomEvent('profence:inquiry-submitted', { detail: { formId: kind, requestId } }));
    } catch (error) {
      status.textContent = error instanceof Error && !['TimeoutError','AbortError'].includes(error.name) ? error.message : 'Nie otrzymaliśmy potwierdzenia. Spróbuj ponownie — ponowienie tych samych danych nie utworzy kolejnego zgłoszenia.';
    } finally {
      busy = false;
      button.disabled = accepted;
      button.textContent = accepted ? 'Zapytanie wysłane' : label;
    }
  });
}
