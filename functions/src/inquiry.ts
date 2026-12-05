import { customerEmail } from './email-template.js';
import { quoteFor, quoteNumber } from './quote.js';

export class InputError extends Error {}
export const MAX_FILES_BYTES = 500 * 1024;
export type Attachment = { filename: string; contentType: string; content: string };
export type Inquiry = {
  /** Server-generated only; validateInquiry never accepts this from the browser. */
  quoteSnapshot?: ReturnType<typeof import("./fence-pricing.js").estimateFence>;
  kind: 'contact' | 'calculator'; email: string; fields: Record<string, string>;
  attachments: Attachment[];
};
const limits: Record<string, number> = {
  length: 20, height: 20, model: 80, phone: 50, message: 4000, color: 80,
  surface: 80, wickets: 10, sections: 1000, delivery: 20, ground: 80, postal: 6, gate: 10,
};
export function validateInquiry(raw: unknown): { requestId: string; payload: Inquiry } {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new InputError('Nieprawidłowe zgłoszenie.');
  const data = raw as Record<string, unknown>;
  if (typeof data.requestId !== 'string' || !/^[a-f0-9-]{36}$/i.test(data.requestId)) throw new InputError('Nieprawidłowy identyfikator zgłoszenia.');
  if (data.website) throw new InputError('Nie udało się wysłać zgłoszenia.');
  if (data.kind !== 'contact' && data.kind !== 'calculator') throw new InputError('Nieprawidłowy formularz.');
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  if (email.length > 160 || !/^[^\s@<>\r\n]+@[^\s@<>\r\n]+\.[^\s@<>\r\n]+$/.test(email)) throw new InputError('Podaj poprawny adres e-mail.');
  const fields: Record<string, string> = {};
  for (const [key, max] of Object.entries(limits)) {
    const value = data[key];
    if (value !== undefined && typeof value !== 'string') throw new InputError('Nieprawidłowe dane formularza.');
    fields[key] = (value as string | undefined)?.trim() || '';
    if (fields[key].length > max || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(fields[key])) throw new InputError('Jedno z pól jest zbyt długie lub zawiera nieprawidłowe znaki.');
  }
  if (data.lengthMode !== undefined) {
    if (typeof data.lengthMode !== 'string' || !['direct', 'plot'].includes(data.lengthMode)) throw new InputError('Wybierz sposób podania wymiarów.');
    fields.lengthMode = String(data.lengthMode);
    if (fields.lengthMode === 'plot') {
      for (const key of ['plotLength', 'plotWidth']) {
        const value = data[key];
        if (typeof value !== 'string' || value.length > 20 || !value.trim() || !Number.isFinite(Number(value)) || Number(value) < .1 || Number(value) > 499.9 || Math.abs(Number(value)*10-Math.round(Number(value)*10)) > .000001) throw new InputError('Podaj poprawne wymiary działki w metrach, z dokładnością do 0,1 m.');
        fields[key] = String(Number(value));
      }
      const a = Number(fields.plotLength), b = Number(fields.plotWidth);
      const perimeter = Math.round(2*(a+b)*10)/10;
      if (perimeter > 1000) throw new InputError('Obwód działki nie może przekraczać 1000 m.');
      fields.length = String(perimeter);
      if (data.kind === 'calculator') fields.sections = [a,b,a,b].join('; ');
    }
    if (!fields.length) throw new InputError('Podaj długość ogrodzenia lub wymiary działki.');
  }
  if (fields.phone && !/^[+()0-9 .-]{5,50}$/.test(fields.phone)) throw new InputError('Podaj poprawny numer telefonu.');
  if (fields.postal && !/^\d{2}-\d{3}$/.test(fields.postal)) throw new InputError('Podaj kod pocztowy w formacie 00-000.');
  if (!['Pełny','Z prześwitami','Mieszany','Pionowy','Potrzebuję pomocy w wyborze'].includes(fields.model)) throw new InputError('Wybierz model ogrodzenia.');
  for (const [name, min, max] of [['length', .1, 1000], ['height', 1, 300]] as const) {
    if ((data.kind === 'calculator' || fields[name]) && (!Number.isFinite(Number(fields[name])) || Number(fields[name]) < min || Number(fields[name]) > max)) throw new InputError('Sprawdź wymiary ogrodzenia.');
  }
  if (data.kind === 'calculator') {
    if (!fields.wickets || !Number.isInteger(Number(fields.wickets)) || Number(fields.wickets) < 0 || Number(fields.wickets) > 99) throw new InputError('Sprawdź liczbę furtek.');
    if (!['dedicated', 'shared'].includes(fields.delivery)) throw new InputError('Wybierz sposób dostawy.');
    if (fields.gate && fields.gate !== 'on') throw new InputError('Nieprawidłowy wybór bramy.');
    if (fields.sections) {
      const sections = fields.sections.split(';').map(x => Number(x.trim().replace(',', '.')));
      if (sections.some(n => !Number.isFinite(n) || n <= 0) || Math.abs(sections.reduce((a,b)=>a+b,0)-Number(fields.length)) > .001) throw new InputError('Suma odcinków musi odpowiadać długości ogrodzenia.');
    }
  }
  const attachments = validateAttachments(data.attachments ?? []);
  return { requestId: data.requestId, payload: { kind: data.kind, email, fields, attachments } };
}
function validateAttachments(raw: unknown): Attachment[] {
  if (!Array.isArray(raw) || raw.length > 3) throw new InputError('Możesz dodać maksymalnie 3 pliki.');
  let bytes = 0;
  return raw.map(a => {
    if (!a || typeof a.filename !== 'string' || typeof a.content !== 'string' || typeof a.contentType !== 'string' || !/^[A-Za-z0-9+/]*={0,2}$/.test(a.content)) throw new InputError('Nieprawidłowy załącznik.');
    const content = Buffer.from(a.content, 'base64');
    bytes += content.length;
    if (!content.length || bytes > MAX_FILES_BYTES || content.toString('base64') !== a.content) throw new InputError('Łączny rozmiar plików nie może przekraczać 500 KB.');
    const signature = content.subarray(0, 12);
    const valid = a.contentType === 'application/pdf' && signature.subarray(0,5).toString() === '%PDF-' ||
      a.contentType === 'image/png' && signature.subarray(0,8).toString('hex') === '89504e470d0a1a0a' ||
      a.contentType === 'image/jpeg' && signature.subarray(0,3).toString('hex') === 'ffd8ff' ||
      a.contentType === 'image/webp' && signature.subarray(0,4).toString() === 'RIFF' && signature.subarray(8,12).toString() === 'WEBP';
    if (!valid) throw new InputError('Dozwolone są pliki JPG, PNG, WebP i PDF.');
    const filename = a.filename.replace(/[\\/\r\n<>:"|?*\x00-\x1f]/g, '_').slice(0, 100) || 'zalacznik';
    return { filename, contentType: a.contentType, content: a.content };
  });
}
const labels: Record<string, string> = {plotLength:'Przybliżona długość działki (m)',plotWidth:'Przybliżona szerokość działki (m)',length:'Długość ogrodzenia (m)',height:'Wysokość (cm)',model:'Model',color:'Kolor',surface:'Powierzchnia',wickets:'Liczba furtek',sections:'Odcinki (m)',delivery:'Dostawa',gate:'Brama przesuwna',ground:'Podłoże',postal:'Kod pocztowy',phone:'Telefon',message:'Dodatkowe informacje'};
export function summary(payload: Inquiry): string {
  const f = payload.fields;
  const lines = [`E-mail: ${payload.email}`, ...Object.entries(labels).filter(([key])=>f[key]).map(([key,label])=>`${label}: ${key === 'delivery' ? (f[key] === 'shared' ? 'łączona' : 'osobna') : key === 'gate' ? 'Tak' : f[key]}`)];
  if (f.lengthMode === 'plot') lines.push(`Obwód prostokątnej działki: 2 × (${f.plotLength} + ${f.plotWidth}) = ${f.length} m. Wstępny szacunek całego obwodu, bez odjęcia otworów na furtki i bramy.`);
  if (payload.kind === 'calculator') {
    const result = quoteFor(payload);
    lines.push('');
    if (result.status === 'manual') lines.push('Wycena indywidualna.');
    else lines.push(`${result.status === 'partial' ? 'Częściowy szacunek bez bramy' : 'Szacunek orientacyjny'}: ${result.net.toFixed(2)} zł netto / ${result.gross.toFixed(2)} zł brutto (VAT 23%).`, `Liczba modułów: ${result.modules}.`);
    lines.push(result.reason, 'Szacunek obejmuje materiał i budżet dostawy. Brama, montaż, fundamenty i rozładunek nie są wliczone. Furtki, wyposażenie, dostępność oraz transport wymagają potwierdzenia w indywidualnej ofercie.');
  }
  return lines.join('\n');
}
export function buildEmail(payload: Inquiry, recipient: 'owner'|'customer', id: string, createdAt = Date.now()) {
  const title = payload.kind === 'calculator' ? 'Konfiguracja do wyceny' : 'Zapytanie o ogrodzenie';
  const intro = recipient === 'owner' ? 'Nowe zgłoszenie z formularza ProFence.' : 'Dziękujemy za zapytanie. Otrzymaliśmy Twoje zgłoszenie i przygotujemy odpowiedź. Poniżej kopia przesłanych danych. Szacunek jest orientacyjny; zapytanie nie stanowi zamówienia.';
  const text = `${intro}\n\n${summary(payload)}\n\nNumer zgłoszenia: ${id}\n\nProFence · SOFTWARE PARTNER sp. z o.o.\nm.blach@sppro.io · +48 607 268 457\nhttps://profence.pro/polityka-prywatnosci`;
  const escape = (s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
  if (recipient === 'customer') {
    const rows: [string,string][] = [['E-mail',payload.email], ...Object.entries(labels).filter(([key])=>key !== 'message' && payload.fields[key]).map(([key,label]): [string,string]=>[label,key === 'delivery' ? (payload.fields[key] === 'shared' ? 'łączona' : 'osobna') : key === 'gate' ? 'Tak' : payload.fields[key]])];
    const email = customerEmail(payload,id,rows,createdAt);
    return { subject: email.subject, html: email.html, text: email.text };
  }
  return { subject: `ProFence — ${title} · ${payload.kind === "calculator" ? quoteFor(payload).status === "manual" ? "Do wyceny" : quoteFor(payload).status === "partial" ? "Bez bramy" : "Szacunek" : "Kontakt"} · ${quoteNumber(id)}`, text, html: `<div style="font-family:Arial,sans-serif;max-width:640px;margin:auto;color:#0f2a43"><h1>ProFence</h1><h2>${title}</h2><p style="white-space:pre-wrap">${escape(text)}</p></div>` };
}
