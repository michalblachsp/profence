import { readFileSync } from "node:fs";
import type { Inquiry } from "./inquiry.js";
import {
  company,
  money,
  plotNote,
  quoteDate,
  quoteFor,
  quoteNumber,
  quoteCopy,
  preferencesNote,
} from "./quote.js";

export const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const e = escapeHtml;
const table = (body: string, style = "") =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;table-layout:fixed;${style}">${body}</table>`;
const heading = (s: string) =>
  `<h2 style="margin:0 0 12px;color:#1f6f8b;font-size:14px;line-height:20px;letter-spacing:.7px;text-transform:uppercase">${s}</h2>`;
const block = (s: string) => `<tr><td style="padding:0 0 28px">${s}</td></tr>`;
const img = (name: string, w: number, h: number, alt = "") =>
  `<img src="cid:${name}@profence" width="${w}" height="${h}" alt="${alt}" style="display:inline-block;vertical-align:middle;border:0${name === "michal-blach" ? ";border-radius:50%" : ""}">`;
const row = (label: string, value: string) =>
  `<tr><th scope="row" width="44%" align="left" valign="top" style="padding:10px 12px 10px 0;border-bottom:1px solid #e7eaec;font-weight:400;color:#526575">${e(label)}</th><td align="right" valign="top" style="padding:10px 0;border-bottom:1px solid #e7eaec;font-weight:600;overflow-wrap:anywhere;word-break:break-word">${e(value)}</td></tr>`;
const callout = (title: string, body: string) =>
  table(
    `<tr><td style="padding:20px 24px;border-left:4px solid #b9814e;border-radius:0 12px 12px 0;background:#f4efe5"><strong>${title}</strong><p style="margin:3px 0 0;line-height:23px">${body}</p></td></tr>`,
  );
export function emailImages(_calculator: boolean) {
  return ["michal-blach", "paperclip"].map((name) => ({
    filename: `${name}.png`,
    content: readFileSync(
      new URL(`../assets/email/${name}.png`, import.meta.url),
    ),
    contentType: "image/png",
    cid: `${name}@profence`,
    contentDisposition: "inline" as const,
  }));
}
function brand() {
  return table(
    `<tr><td width="38" valign="top">${table('<tr><td width="7" height="36" bgcolor="#b9814e" style="border-radius:2px"></td><td width="3"></td><td valign="top"><div style="height:7px;width:28px;background:#ffffff;border-radius:2px"></div><div style="height:3px;font-size:0"></div><div style="height:7px;width:20px;background:#7cc4c4;border-radius:2px"></div><div style="height:3px;font-size:0"></div><div style="height:7px;width:28px;background:#ede4d3;border-radius:2px"></div></td></tr>')}</td><td style="padding-left:12px"><strong style="font-size:18px;line-height:18px;color:white">ProFence</strong><div style="margin-top:4px;font-size:10px;line-height:15px;letter-spacing:1px;color:#7cc4c4">OGRODZENIA MODUŁOWE WPC</div></td></tr>`,
  );
}
export function customerEmail(
  payload: Inquiry,
  id: string,
  rows: [string, string][],
  createdAt: number,
) {
  const calc = payload.kind === "calculator",
    f = payload.fields,
    q = calc ? quoteFor(payload) : undefined;
  const number = quoteNumber(id);
  const copy = quoteCopy(payload);
  const priced = q && q.status !== "manual" ? q : undefined;
  const subject = !q
    ? "Otrzymaliśmy Twoje zapytanie | ProFence"
    : !priced
      ? "Konfiguracja przyjęta do wyceny | ProFence"
      : `${q.status === "partial" ? "Szacunek bez bramy" : "Szacunek ogrodzenia"}: ${money(priced.gross)} | ProFence`;
  const preheader = !q
    ? copy.intro
    : !priced
      ? "Podsumowanie konfiguracji w PDF, bez ceny. Skontaktujemy się w sprawie oferty."
      : "Sprawdź zakres szacunku i odpowiedz, aby otrzymać ofertę.";
  const hero = `<h1 style="margin:0 0 12px;font-size:26px;line-height:34px;color:white">${copy.title}</h1>${priced ? `<p style="margin:0 0 4px;color:white">${copy.total}</p><p style="margin:0 0 12px;font-size:30px;line-height:38px;font-weight:700;color:#ede4d3">${money(priced.gross)}</p>` : ""}<p style="margin:0;color:white;line-height:23px">${e(copy.intro)}</p>${priced ? `<p style="margin:12px 0 0;color:white;font-size:13px;line-height:20px">${e(copy.scope)}</p>` : ""}`;
  let body = block(
    heading("Co dalej?") +
      `<p style="margin:0;line-height:24px">${e(copy.action)}</p>`,
  );
  if (q)
    body += block(
      `<p style="margin:0">${img("paperclip", 12, 14)} &nbsp; ${e(copy.document)} w załączniku:</p><p style="margin:4px 0 0;overflow-wrap:anywhere;word-break:break-all">${e(number)}.pdf</p>`,
    );
  body += block(
    `<p style="margin:0;color:#526575;font-size:12px;overflow-wrap:anywhere;word-break:break-word">Numer: ${e(number)}<br>Data zgłoszenia: ${quoteDate(createdAt)}</p>`,
  );
  if (priced) {
    body += block(
      heading("Rozbicie szacunku") +
        `<table width="100%" cellpadding="0" cellspacing="0" style="table-layout:fixed;border-collapse:collapse">${row("Przęsła · " + f.length + " m", money(priced.fence) + " netto")}${Number(f.wickets) ? row("Furtki · " + f.wickets + " szt.", money(priced.wicket) + " netto") : ""}${q?.status === "partial" ? row("Brama przesuwna", "Poza sumą · do wyceny") : ""}${row("Razem netto", money(priced.net))}${row("VAT 23%", money(priced.gross - priced.net))}${row(copy.total, money(priced.gross))}</table>`,
    );
  }
  const preferenceLabels = ["Kolor", "Powierzchnia", "Podłoże"];
  const configRows = rows.filter(
    ([key]) => !calc || !preferenceLabels.includes(key),
  );
  const preferenceRows = rows.filter(([key]) => preferenceLabels.includes(key));
  const renderRows = (items: [string, string][]) =>
    `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;table-layout:fixed">${items.map(([k, v]) => row(k, k === "Model" && priced ? "F-02 · pełny" : v)).join("")}</table>`;
  body += block(
    heading(calc ? "Twoja konfiguracja" : "Twoje zapytanie") +
      renderRows(configRows) +
      (plotNote(payload)
        ? `<p style="font-size:13px;line-height:21px">${e(plotNote(payload))}</p>`
        : ""),
  );
  if (calc && preferenceRows.length)
    body += block(
      heading("Preferencje do potwierdzenia") +
        renderRows(preferenceRows) +
        `<p style="font-size:13px;line-height:21px">${e(preferencesNote)}</p>`,
    );
  if (f.message)
    body += block(
      heading("Opis inwestycji") +
        `<p style="margin:0;line-height:24px;overflow-wrap:anywhere;word-break:break-word">${e(f.message).replace(/\n/g, "<br>")}</p>`,
    );
  if (q)
    body += block(
      callout(
        "Warunki do potwierdzenia",
        `${e(priced ? q.reason : copy.scope)}<br>Cenę, termin, warunki płatności i ważność oferty potwierdzimy indywidualnie. Wysłanie zapytania nie jest zamówieniem.`,
      ),
    );
  body += `<tr><td style="padding-top:24px;border-top:1px solid #e7eaec">${table(`<tr><td width="72" valign="top">${img("michal-blach", 56, 56, "Michał Błach")}</td><td><span style="font-size:12px;color:#526575">Twój opiekun zapytania</span><br><strong>Michał Błach · ProFence</strong><div style="margin-top:4px"><a href="tel:+48607268457" style="color:#1f6f8b;text-decoration:none">+48 607 268 457</a> · <a href="mailto:m.blach@sppro.io" style="color:#1f6f8b;text-decoration:none">m.blach@sppro.io</a></div></td></tr>`)}</td></tr>`;
  const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${e(subject)}</title><style>@font-face{font-family:Manrope;font-style:normal;font-weight:400;src:url('https://profence.pro/fonts/profence-font-0.woff2')}@font-face{font-family:Manrope;font-style:normal;font-weight:700;src:url('https://profence.pro/fonts/profence-font-3.woff2')}body,table,td,th{font-family:Manrope,Arial,sans-serif}table{mso-table-lspace:0;mso-table-rspace:0} @media(max-width:480px){.pad{padding-left:20px!important;padding-right:20px!important}.outer{padding:16px 8px!important}h1{font-size:26px!important}}</style></head><body style="margin:0;padding:0;background:#f6f9f9;color:#0f2a43;font-size:14px;line-height:20px"><div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${preheader}</div>${table(`<tr><td class="outer" align="center" style="padding:32px 16px"><!--[if mso]><table role="presentation" width="640"><tr><td><![endif]--><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;table-layout:fixed;background:white;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px #0f2a431a"><tr><td class="pad" style="padding:24px 32px;background:#0f2a43">${brand()}</td></tr><tr><td class="pad" style="padding:24px 32px;background:#1f6f8b;${calc ? "" : "text-align:center;"}">${hero}</td></tr><tr><td class="pad" style="padding:32px">${table(body)}</td></tr><tr><td class="pad" style="padding:24px 32px;background:#f6f9f9;text-align:center;font-size:11px;line-height:18px;color:#526575">Wysłanie zapytania nie jest zamówieniem. Wiadomość wygenerowana po wypełnieniu formularza na <a href="https://profence.pro" style="color:#526575">profence.pro</a>.<br>${e(company)}<br>Numer zgłoszenia: <span style="word-break:break-all">${e(number)}</span><br><a href="https://profence.pro/polityka-prywatnosci" style="color:#526575">Polityka prywatności</a></td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr>`)}</body></html>`;
  return {
    subject,
    html,
    stepsText: copy.action,
    text: `${copy.title}\n\n${priced ? `${copy.total}: ${money(priced.gross)}\n${copy.scope}\n\n` : ""}${copy.intro}\n\nCO DALEJ?\n${copy.action}\n\n${q ? `${copy.document}: ${number}.pdf\n\n` : ""}${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n${f.message || ""}\n${plotNote(payload)}\n${calc ? preferencesNote : ""}\n${priced ? `Przęsła: ${money(priced.fence)} netto; furtki: ${money(priced.wicket)} netto.\nRazem netto: ${money(priced.net)}; VAT 23%: ${money(priced.gross - priced.net)}.\n${q!.reason}\n` : ""}\nWysłanie zapytania nie jest zamówieniem. Cenę i warunki oferty potwierdzimy indywidualnie.\nNumer: ${number} · ${quoteDate(createdAt)}\nMichał Błach · ProFence\nm.blach@sppro.io · +48 607 268 457\n${company}\nhttps://profence.pro/polityka-prywatnosci`,
  };
}
