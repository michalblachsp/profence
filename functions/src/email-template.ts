import { readFileSync } from "node:fs";
import type { Inquiry } from "./inquiry.js";
import {
  company,
  money,
  plotNote,
  quoteDate,
  quoteFor,
  quoteLabel,
  quoteNumber,
  scope,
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
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse:collapse;${style}">${body}</table>`;
const heading = (s: string) =>
  `<h2 style="margin:0 0 12px;color:#1f6f8b;font-size:14px;line-height:20px;letter-spacing:.7px;text-transform:uppercase">${s}</h2>`;
const block = (s: string) => `<tr><td style="padding:0 0 28px">${s}</td></tr>`;
const img = (name: string, w: number, h: number, alt = "") =>
  `<img src="cid:${name}@profence" width="${w}" height="${h}" alt="${alt}" style="display:inline-block;vertical-align:middle;border:0${name === "michal-blach" ? ";border-radius:50%" : ""}">`;
const row = (label: string, value: string) =>
  `<tr><th scope="row" width="44%" align="left" valign="top" style="padding:10px 12px 10px 0;border-bottom:1px solid #e7eaec;font-weight:400;color:#6f7f8e">${e(label)}</th><td align="right" valign="top" style="padding:10px 0;border-bottom:1px solid #e7eaec;font-weight:600;overflow-wrap:anywhere;word-break:break-word">${e(value)}</td></tr>`;
const callout = (title: string, body: string) =>
  table(
    `<tr><td style="padding:20px 24px;border-left:4px solid #b9814e;border-radius:0 12px 12px 0;background:#f4efe5"><strong>${title}</strong><p style="margin:3px 0 0;line-height:23px">${body}</p></td></tr>`,
  );
export function emailImages(calculator: boolean) {
  return (
    calculator
      ? ["michal-blach", "download"]
      : ["michal-blach", "check", "paperclip"]
  ).map((name) => ({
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
  const subject = calc
    ? `Twoja wycena orientacyjna ProFence nr ${number}`
    : "Dziękujemy za zapytanie – ProFence";
  const preheader = calc
    ? "Twoja konfiguracja i szacunek. Zestawienie PDF w załączniku."
    : "Mamy Twoje zapytanie. Sprawdź, co zrobimy dalej.";
  const hero = calc
    ? `<p style="margin:0 0 8px;font-size:11px;letter-spacing:1.98px;color:#7cc4c4;font-weight:700">${e(quoteLabel(q!).toUpperCase())}</p><h1 style="margin:0 0 12px;font-size:30px;line-height:38px;color:white">Spokój po Twojej stronie</h1><p style="margin:0;color:#e0eaef;line-height:23px">Przygotowaliśmy zestawienie na podstawie Twojej konfiguracji. Poniżej najważniejsze informacje, a zestawienie znajdziesz również w załączonym pliku PDF.</p>`
    : `<div style="width:56px;height:56px;margin:0 auto 18px;border-radius:50%;background:#41859d;line-height:56px">${img("check", 21, 24)}</div><h1 style="margin:0 0 12px;font-size:30px;line-height:38px;color:white">Dziękujemy!</h1><p style="margin:0;color:#e0eaef;line-height:23px">Twoje zapytanie o wycenę trafiło do nas. Poniżej znajdziesz dane, które przekazałeś.</p>`;
  let body = calc
    ? block(
        table(
          `<tr><td width="50%" style="padding:16px;background:#f6f9f9;border-radius:12px"><small style="color:#7b8995">NUMER</small><br><strong>${number}</strong></td><td width="12"></td><td style="padding:16px;background:#f6f9f9;border-radius:12px"><small style="color:#7b8995">DATA ZGŁOSZENIA</small><br><strong>${quoteDate(createdAt)}</strong></td></tr>`,
        ),
      )
    : "";
  body += block(
    heading(calc ? "Twoja konfiguracja" : "Twoje zapytanie") +
      `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #e7eaec;table-layout:fixed">${rows.map(([k, v]) => row(k, v)).join("")}</table>` +
      (f.message
        ? `<div style="margin-top:12px;padding:16px;background:#f6f9f9;border-radius:12px"><small style="font-weight:700;color:#7b8995;letter-spacing:.5px">OPIS INWESTYCJI</small><p style="margin:3px 0 0;line-height:23px;overflow-wrap:anywhere;word-break:break-word">${e(f.message).replace(/\n/g, "<br>")}</p></div>`
        : "") +
      (plotNote(payload)
        ? `<p style="font-size:12px;line-height:20px">${e(plotNote(payload))}</p>`
        : ""),
  );
  if (q) {
    if (q.status !== "manual") {
      body += block(
        heading(quoteLabel(q)) +
          `<table width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse"><tr style="font-size:11px;color:#7b8995"><th align="left" style="padding-bottom:8px">POZYCJA</th><th align="right">ILOŚĆ</th><th align="right">NETTO</th></tr>${[
            ["Przęsła z wypełnieniem", `${f.length} m`, q.fence],
            ["Furtki", `${f.wickets} szt.`, q.wicket],
          ]
            .map(
              ([label, qty, total]) =>
                `<tr><td style="padding:12px 4px 12px 0;border-top:1px solid #e7eaec">${label}</td><td align="right" style="border-top:1px solid #e7eaec">${e(String(qty))}</td><td align="right" style="border-top:1px solid #e7eaec;font-weight:600">${money(Number(total))}</td></tr>`,
            )
            .join("")}</table>` +
          table(
            `<tr><td style="padding:16px 20px;background:#0f2a43;border-radius:12px;color:#d0d6dd">${table(`<tr><td>Razem netto</td><td align="right">${money(q.net)}</td></tr><tr><td style="padding:4px 0 12px">VAT 23%</td><td align="right">${money(q.gross - q.net)}</td></tr><tr><td style="border-top:1px solid #344a5f;padding-top:12px;font-weight:700;color:white">Razem brutto</td><td align="right" style="border-top:1px solid #344a5f;padding-top:12px;font-size:24px;font-weight:800;color:#ede4d3">${money(q.gross)}</td></tr>`)}</td></tr>`,
          ),
      );
    }
    body += block(
      `<div style="text-align:center"><span style="display:inline-block;padding:16px 28px;border-radius:999px;background:#b9814e;font-weight:800">${img("download", 14, 14)} &nbsp; Wycena PDF w załączniku</span><p style="margin:12px 0 0;font-size:12px;color:#7b8995">Otwórz plik ${number}.pdf dołączony do tej wiadomości.</p></div>`,
    );
    body += block(
      callout(
        "Zakres wyceny",
        `${e(quoteLabel(q))}. ${e(q.reason)}<br>${e(scope)}<br>Szacunek nie jest ofertą wiążącą ani zamówieniem. Warunki i ważność oferty potwierdzimy indywidualnie.`,
      ),
    );
  }
  const steps = calc
    ? [
        ["Sprawdź wycenę i konfigurację.", ""],
        [
          "Odpisz na tę wiadomość, jeśli chcesz coś zmienić lub doprecyzować.",
          "",
        ],
        [
          "Przed zamówieniem potwierdzimy konfigurację, cenę, dostępność i warunki dostawy.",
          "",
        ],
      ]
    : [
        [
          "Sprawdzimy Twoje dane",
          "Zobaczymy, czy mamy informacje potrzebne do przygotowania oferty.",
        ],
        [
          "Doprecyzujemy rozwiązanie",
          "Uzgodnimy model, wysokość, kolor, sposób montażu oraz furtki i bramy.",
        ],
        ["Otrzymasz wycenę", "Przygotujemy ofertę z określonym zakresem."],
      ];
  body += block(
    heading("Co dalej?") +
      table(
        steps
          .map(
            ([title, desc], i) =>
              `<tr><td width="40" valign="top" style="padding:0 0 16px"><div style="width:28px;height:28px;line-height:28px;text-align:center;background:#0f2a43;border-radius:50%;color:white;font-size:12px;font-weight:700">${i + 1}</div></td><td style="padding-bottom:16px"><strong>${title}</strong>${desc ? `<br><span style="color:#637687">${desc}</span>` : ""}</td></tr>`,
          )
          .join(""),
      ),
  );
  if (!calc)
    body += block(
      callout(
        `${img("paperclip", 12.25, 14)} &nbsp; Chcesz przyspieszyć?`,
        "Odpisz na tę wiadomość i dołącz projekt, zestawienie odcinków albo zdjęcia miejsca montażu. Nie znasz jeszcze wszystkich szczegółów? Prześlij to, co masz. Ustalimy, co trzeba uzupełnić.",
      ),
    );
  body += `<tr><td style="padding-top:24px;border-top:1px solid #e7eaec">${table(`<tr><td width="72" valign="top">${img("michal-blach", 56, 56, "Michał Błach")}</td><td><span style="font-size:12px;color:#6f7f8e">Twój opiekun zapytania</span><br><strong>Michał Błach · ProFence</strong><div style="margin-top:4px"><a href="tel:+48607268457" style="color:#1f6f8b;text-decoration:none">+48 607 268 457</a> · <a href="mailto:m.blach@sppro.io" style="color:#1f6f8b;text-decoration:none">m.blach@sppro.io</a></div></td></tr>`)}</td></tr>`;
  const html = `<!doctype html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${subject}</title><style>@font-face{font-family:Manrope;font-style:normal;font-weight:400;src:url('https://profence.pro/fonts/profence-font-0.woff2')}@font-face{font-family:Manrope;font-style:normal;font-weight:700;src:url('https://profence.pro/fonts/profence-font-3.woff2')}body,table,td,th{font-family:Manrope,Arial,sans-serif}table{mso-table-lspace:0;mso-table-rspace:0} @media(max-width:480px){.pad{padding-left:20px!important;padding-right:20px!important}.outer{padding:16px 8px!important}h1{font-size:26px!important}}</style></head><body style="margin:0;padding:0;background:#f6f9f9;color:#0f2a43;font-size:14px;line-height:20px"><div style="display:none;max-height:0;overflow:hidden;mso-hide:all">${preheader}</div>${table(`<tr><td class="outer" align="center" style="padding:32px 16px"><!--[if mso]><table role="presentation" width="640"><tr><td><![endif]--><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:640px;background:white;border-radius:16px;overflow:hidden;box-shadow:0 10px 40px #0f2a431a"><tr><td class="pad" style="padding:24px 32px;background:#0f2a43">${brand()}</td></tr><tr><td class="pad" style="padding:40px 32px;background:#1f6f8b;${calc ? "" : "text-align:center;"}">${hero}</td></tr><tr><td class="pad" style="padding:32px">${table(body)}</td></tr><tr><td class="pad" style="padding:24px 32px;background:#f6f9f9;text-align:center;font-size:11px;line-height:18px;color:#7b8995">Wysłanie zapytania nie jest zamówieniem. Wiadomość wygenerowana po wypełnieniu formularza na <a href="https://profence.pro" style="color:#637687">profence.pro</a>.<br>${e(company)}<br>Numer zgłoszenia: <span style="word-break:break-all">${e(id)}</span><br><a href="https://profence.pro/polityka-prywatnosci" style="color:#637687">Polityka prywatności</a></td></tr></table><!--[if mso]></td></tr></table><![endif]--></td></tr>`)}</body></html>`;
  return {
    subject,
    html,
    stepsText: steps
      .map(([title, desc], i) => `${i + 1}. ${title} ${desc}`)
      .join("\n"),
  };
}
