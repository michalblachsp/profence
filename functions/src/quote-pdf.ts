import PDFDocument from "pdfkit";
import { fileURLToPath } from "node:url";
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

/** Server-side A4 PDF, with bundled fonts; no browser, network or temporary files. */
export async function buildQuotePdf(
  payload: Inquiry,
  id: string,
  createdAt: number,
): Promise<Buffer> {
  const q = quoteFor(payload),
    f = payload.fields;
  const doc = new PDFDocument({
    size: "A4",
    margin: 36,
    bufferPages: true,
    info: {
      Title: `ProFence ${quoteNumber(id)} - ${quoteLabel(q)}`,
      Author: "ProFence",
      CreationDate: new Date(createdAt),
    },
  });
  const chunks: Buffer[] = [];
  const result = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (chunk) => chunks.push(chunk));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  doc.registerFont(
    "regular",
    fileURLToPath(
      new URL("../assets/fonts/manrope-regular.ttf", import.meta.url),
    ),
  );
  doc.registerFont(
    "bold",
    fileURLToPath(new URL("../assets/fonts/manrope-bold.ttf", import.meta.url)),
  );
  const navy = "#0f2a43",
    teal = "#1f6f8b",
    muted = "#6f7f8e",
    pale = "#f6f9f9",
    sand = "#ede4d3";
  const w = doc.page.width,
    right = w - 36,
    width = w - 72;
  function text(
    value: string,
    x: number,
    y: number,
    size = 8,
    bold = false,
    color = navy,
    tw = width,
    align: "left" | "right" = "left",
  ) {
    doc
      .font(bold ? "bold" : "regular")
      .fontSize(size)
      .fillColor(color)
      .text(value, x, y, { width: tw, align, lineGap: 2 });
    return doc.y;
  }
  function box(x: number, y: number, bw: number, bh: number, color = pale) {
    doc.roundedRect(x, y, bw, bh, 6).fill(color);
  }
  function line(x: number, y: number, x2: number) {
    doc.moveTo(x, y).lineTo(x2, y).lineWidth(0.5).stroke("#dfe5e9");
  }
  function label(value: string, x: number, y: number) {
    text(value.toUpperCase(), x, y, 6.5, true, teal);
  }
  function header() {
    doc.rect(0, 0, w, 78).fill(navy);
    doc.roundedRect(36, 27, 5.25, 27, 1.5).fill("#b9814e");
    [
      [21, "#ffffff"],
      [15, "#7cc4c4"],
      [21, sand],
    ].forEach(([bw, c], i) =>
      doc
        .roundedRect(43.5, 27 + i * 7.5, Number(bw), 5.25, 1.5)
        .fill(String(c)),
    );
    text("ProFence", 74, 26, 14, true, "#ffffff");
    text("OGRODZENIA MODUŁOWE WPC", 74, 43, 6, false, "#7cc4c4");
    text(
      quoteLabel(q).toUpperCase(),
      300,
      26,
      6.5,
      true,
      "#7cc4c4",
      right - 300,
      "right",
    );
    text(quoteNumber(id), 300, 39, 12, true, "#ffffff", right - 300, "right");
    doc.rect(0, 78, w * 0.55, 4.5).fill(teal);
    doc.rect(w * 0.55, 78, w * 0.25, 4.5).fill("#7cc4c4");
    doc.rect(w * 0.8, 78, w * 0.2, 4.5).fill("#b9814e");
  }
  header();
  const cw = (width - 18) / 3;
  [
    ["DATA ZGŁOSZENIA", quoteDate(createdAt)],
    ["WAŻNOŚĆ", "Do potwierdzenia w ofercie"],
    ["OPIEKUN", "Michał Błach"],
  ].forEach(([k, v], i) => {
    const x = 36 + i * (cw + 9);
    box(x, 103, cw, 37);
    text(k, x + 8, 110, 6, false, muted, cw - 16);
    text(v, x + 8, 122, 8, true, navy, cw - 16);
  });
  label("Odbiorca", 36, 153);
  label("Inwestycja", 310, 153);
  const recipientEnd = text(
    [payload.email, f.phone].filter(Boolean).join("\n"),
    36,
    165,
    8,
    true,
    navy,
    250,
  );
  const siteEnd = text(
    `Ogrodzenie WPC · ${f.length} m\n${f.postal ? `Kod pocztowy: ${f.postal}\n` : ""}Planowany termin: do ustalenia`,
    310,
    165,
    8,
    false,
    navy,
    right - 310,
  );
  let y = Math.max(201, recipientEnd + 14, siteEnd + 14);
  label("Konfiguracja", 36, y);
  y += 14;
  const configs = [
    ["Układ", f.model],
    ["Wysokość", `${f.height} cm`],
    ["Kolor", f.color || "Do ustalenia"],
    ["Powierzchnia", f.surface || "Do ustalenia"],
    ["Podłoże", f.ground || "Do ustalenia"],
  ];
  const bw = (width - 24) / 5;
  const heights = configs.map(([, v]) =>
    doc
      .font("bold")
      .fontSize(7.5)
      .heightOfString(v, { width: bw - 14, lineGap: 2 }),
  );
  const bh = Math.max(34, Math.max(...heights) + 22);
  configs.forEach(([k, v], i) => {
    const x = 36 + i * (bw + 6);
    doc.roundedRect(x, y, bw, bh, 5).lineWidth(0.5).stroke("#dfe5e9");
    text(k, x + 7, y + 6, 6, false, muted, bw - 14);
    text(v, x + 7, y + 17, 7.5, true, navy, bw - 14);
  });
  y += bh + 16;
  label("Zakres i ceny", 36, y);
  y += 14;
  doc.rect(36, y, width, 21).fill(navy);
  const columns = [36, 57, 330, 390, 465],
    widths = [21, 273, 60, 75, right - 465];
  ["LP.", "OPIS", "ILOŚĆ", "CENA JEDN.", "WARTOŚĆ NETTO"].forEach((v, i) =>
    text(
      v,
      columns[i] + 5,
      y + 7,
      6,
      true,
      "#ffffff",
      widths[i] - 10,
      i > 1 ? "right" : "left",
    ),
  );
  y += 21;
  const prices: [string, string, string, string, string][] = [
    [
      "Przęsła z wypełnieniem",
      q.status === "manual"
        ? "Konfiguracja wymaga indywidualnej wyceny"
        : `${q.modules} modułów po 2 m · budżet dostawy w cenie`,
      `${f.length} m`,
      q.status === "manual"
        ? "Do ustalenia"
        : money(q.fence / Number(f.length)),
      q.status === "manual" ? "Do ustalenia" : money(q.fence),
    ],
    [
      "Furtki",
      "Wyposażenie i dostępność do potwierdzenia",
      `${f.wickets} szt.`,
      q.status === "manual" || !Number(f.wickets)
        ? "-"
        : money(q.wicket / Number(f.wickets)),
      q.status === "manual" ? "Do ustalenia" : money(q.wicket),
    ],
  ];
  if (f.gate === "on")
    prices.push([
      "Brama przesuwna",
      "Nie jest wliczona w szacunek",
      "1 szt.",
      "Do ustalenia",
      "Do ustalenia",
    ]);
  prices.forEach(([name, desc, qty, unit, total], i) => {
    text(String(i + 1), 41, y + 12, 7, false, muted, 15);
    text(name, 62, y + 8, 8, true, navy, 258);
    text(desc, 62, y + 21, 6.8, false, muted, 258);
    [qty, unit, total].forEach((v, j) =>
      text(
        v,
        columns[j + 2] + 4,
        y + 12,
        7,
        j === 2,
        navy,
        widths[j + 2] - 8,
        "right",
      ),
    );
    y += 40;
    line(36, y, right);
  });
  y += 12;
  if (q.status !== "manual") {
    text("Razem netto", 286, y, 8, false, muted, 120);
    text(money(q.net), 420, y, 8, true, navy, right - 420, "right");
    y += 17;
    text("VAT 23%", 286, y, 8, false, muted, 120);
    text(money(q.gross - q.net), 420, y, 8, true, navy, right - 420, "right");
    y += 16;
    box(286, y, right - 286, 36, navy);
    text("Razem brutto", 295, y + 12, 8, true, "#ffffff", 110);
    text(money(q.gross), 402, y + 9, 13, true, sand, right - 411, "right");
    y += 48;
    text(
      "Ceny jednostkowe są zaokrąglonymi wartościami średnimi. Podstawą sumy są wartości netto pozycji.",
      36,
      y,
      6.5,
      false,
      muted,
      width,
    );
    y += 20;
  } else {
    text(
      "Wycena indywidualna - kwotę ustalimy po sprawdzeniu konfiguracji.",
      36,
      y,
      10,
      true,
      teal,
    );
    y += 30;
  }
  const note = `${quoteLabel(q)}. ${q.reason}\n${scope}${plotNote(payload) ? `\n${plotNote(payload)}` : ""}`;
  const nh =
    doc
      .font("regular")
      .fontSize(7.5)
      .heightOfString(note, { width: width - 24, lineGap: 2 }) + 31;
  box(36, y, width, nh, "#f4efe5");
  doc.rect(36, y, 2.25, nh).fill("#b9814e");
  text("Zakres wyceny", 47, y + 9, 8, true);
  text(note, 47, y + 23, 7.5, false, navy, width - 24);
  y += nh + 16;
  [
    [
      "WAŻNOŚĆ",
      "Szacunek orientacyjny. Cenę i ważność oferty potwierdzimy indywidualnie.",
    ],
    [
      "DOSTAWA",
      `${f.delivery === "shared" ? "Dostawa łączona" : "Dostawa osobna"}. Termin i warunki do potwierdzenia przed zamówieniem.`,
    ],
    [
      "PŁATNOŚĆ",
      "Warunki płatności do uzgodnienia. Zapytanie nie stanowi zamówienia.",
    ],
  ].forEach(([k, v], i) => {
    const x = 36 + i * (cw + 9);
    label(k, x, y);
    text(v, x, y + 14, 7.5, false, muted, cw - 8);
  });
  // Long free-form input belongs on continuation pages, never over the fixed footer.
  line(36, 756, 280);
  line(310, 756, right);
  text("Michał Błach", 36, 762, 7.5, true);
  text("ProFence", 36, 774, 7.5, false, muted);
  text(
    "Potwierdzenie ustaleń przed zamówieniem",
    310,
    762,
    7.5,
    true,
    navy,
    right - 310,
  );
  text(
    "Szacunek nie jest zamówieniem.",
    310,
    774,
    7.5,
    false,
    muted,
    right - 310,
  );
  if (f.message || f.sections) {
    doc.addPage();
    header();
    label("Dodatkowe informacje do konfiguracji", 36, 106);
    doc.font("regular").fontSize(9).fillColor(navy);
    doc.text(
      [
        f.sections ? `Odcinki (m): ${f.sections}` : "",
        f.message ? `Opis inwestycji:\n${f.message}` : "",
      ]
        .filter(Boolean)
        .join("\n\n"),
      36,
      127,
      { width, lineGap: 4 },
    );
  }
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    // Footer text below the normal flow must not trigger PDFKit's automatic page break.
    const bottom = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc.rect(0, 807, w, 35).fill(pale);
    text(company, 36, 815, 6, false, muted, width - 35);
    text(
      "+48 607 268 457 · m.blach@sppro.io · profence.pro",
      36,
      826,
      6,
      true,
      teal,
      width - 35,
    );
    text(
      `${i + 1}/${range.count}`,
      right - 30,
      820,
      6,
      false,
      muted,
      30,
      "right",
    );
    doc.page.margins.bottom = bottom;
  }
  doc.end();
  return result;
}
