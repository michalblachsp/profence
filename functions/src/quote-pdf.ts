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
  quoteCopy,
  preferencesNote,
} from "./quote.js";

/** A4 with measured content blocks and reserved header/footer on every page. */
export async function buildQuotePdf(
  payload: Inquiry,
  id: string,
  createdAt: number,
): Promise<Buffer> {
  const q = quoteFor(payload),
    f = payload.fields,
    copy = quoteCopy(payload);
  const priced = q.status !== "manual" ? q : undefined;
  const doc = new PDFDocument({
    size: "A4",
    margins: { top: 100, bottom: 72, left: 36, right: 36 },
    bufferPages: true,
    info: {
      Title: `ProFence ${quoteNumber(id)} - ${copy.document}`,
      Author: "ProFence",
      CreationDate: new Date(createdAt),
    },
  });
  const chunks: Buffer[] = [];
  const result = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  for (const weight of ["regular", "bold"])
    doc.registerFont(
      weight,
      fileURLToPath(
        new URL(`../assets/fonts/manrope-${weight}.ttf`, import.meta.url),
      ),
    );
  const navy = "#0f2a43",
    teal = "#1f6f8b",
    muted = "#526575",
    pale = "#f6f9f9",
    w = doc.page.width,
    width = w - 72,
    right = w - 36;
  let y = 100;
  const font = (size = 9, bold = false) =>
    doc.font(bold ? "bold" : "regular").fontSize(size);
  const height = (s: string, tw = width, size = 9, bold = false) =>
    font(size, bold).heightOfString(s, { width: tw, lineGap: 2 });
  function text(
    s: string,
    x: number,
    ty: number,
    tw = width,
    size = 9,
    bold = false,
    color = navy,
    align: "left" | "right" = "left",
  ) {
    font(size, bold)
      .fillColor(color)
      .text(s, x, ty, { width: tw, lineGap: 2, align });
    return doc.y;
  }
  function ensure(h: number) {
    if (y + h > doc.page.height - 72) {
      doc.addPage();
      y = 100;
    }
  }
  function paragraph(s: string, size = 9, color = navy) {
    ensure(Math.min(height(s, width, size), 45));
    text(s, 36, y, width, size, false, color);
    y = doc.y + 9;
  }
  function section(s: string) {
    ensure(48);
    text(s, 36, y, width, 10, true, teal);
    y += 20;
  }
  function fields(items: [string, string][]) {
    for (const [label, value] of items) {
      const h = Math.max(height(label, 130), height(value, width - 142)) + 12;
      ensure(h);
      text(label, 36, y, 130, 9, false, muted);
      text(value, 178, y, width - 142, 9, true);
      y += h;
    }
  }
  paragraph(`${quoteDate(createdAt)} · Opiekun: Michał Błach`, 9, muted);
  if (priced) {
    ensure(78);
    doc.roundedRect(36, y, width, 70, 6).fill(navy);
    text(copy.total, 48, y + 10, width - 24, 10, true, "#ffffff");
    text(money(priced.gross), 48, y + 29, width - 24, 22, true, "#ede4d3");
    y += 82;
    if (q.status === "partial")
      paragraph(
        "Brama przesuwna poza sumą - zostanie wyceniona osobno.",
        10,
        teal,
      );
  } else {
    section("Konfiguracja przyjęta do indywidualnej wyceny");
    paragraph(
      "Ten dokument zawiera podsumowanie danych, bez ceny. " + q.reason,
    );
  }
  section("Inwestycja i konfiguracja");
  fields([
    ["Odbiorca", [payload.email, f.phone].filter(Boolean).join(" · ")],
    [
      "Ogrodzenie",
      `${priced ? "F-02 · pełny" : f.model} · ${f.length} m · wysokość ${f.height} cm`,
    ],
    [
      "Dostawa",
      `${f.delivery === "shared" ? "Łączona" : "Osobna"}${f.postal ? ` · ${f.postal}` : ""}`,
    ],
  ]);
  if (f.sections && f.sections.length < 100)
    paragraph(`Odcinki (m): ${f.sections}`);
  if (plotNote(payload)) paragraph(plotNote(payload), 9, muted);
  if (priced) {
    section("Zakres i ceny netto");
    const xs = [36, 269, 326, 437],
      ws = [225, 49, 103, right - 437];
    function tableHeader() {
      doc.rect(36, y, width, 29).fill(navy);
      ["Pozycja", "Ilość", "Śr. cena netto", "Wartość netto"].forEach((v, i) =>
        text(
          v,
          xs[i] + 4,
          y + 7,
          ws[i] - 8,
          8,
          true,
          "#ffffff",
          i ? "right" : "left",
        ),
      );
      y += 34;
    }
    ensure(85);
    tableHeader();
    const rows = [
      [
        "Przęsła z wypełnieniem",
        `${f.length} m`,
        `${money(priced.fence / Number(f.length))}/m`,
        money(priced.fence),
      ],
    ];
    if (Number(f.wickets))
      rows.push([
        "Furtki",
        `${f.wickets} szt.`,
        `${money(priced.wicket / Number(f.wickets))}/szt.`,
        money(priced.wicket),
      ]);
    if (f.gate === "on")
      rows.push(["Brama przesuwna", "1 szt.", "Do wyceny", "Poza sumą"]);
    for (const values of rows) {
      const h =
        Math.max(...values.map((v, i) => height(v, ws[i] - 8, 9, i === 3))) +
        16;
      if (y + h > doc.page.height - 72) {
        doc.addPage();
        y = 100;
        tableHeader();
      }
      values.forEach((v, i) =>
        text(
          v,
          xs[i] + 4,
          y + 4,
          ws[i] - 8,
          9,
          i === 3,
          navy,
          i ? "right" : "left",
        ),
      );
      y += h;
      doc
        .moveTo(36, y - 4)
        .lineTo(right, y - 4)
        .lineWidth(0.5)
        .stroke("#dfe5e9");
    }
    paragraph(
      `Razem netto: ${money(priced.net)}    VAT 23%: ${money(priced.gross - priced.net)}`,
      9,
    );
    paragraph(
      `${priced.modules} modułów po 2 m. Ceny jednostkowe są średnimi z uwzględnieniem szacowanego transportu. Podstawą sumy są wartości netto pozycji.`,
      8.5,
      muted,
    );
  } else {
    fields([
      ["Furtki", `${f.wickets} szt.`],
      [
        "Brama przesuwna",
        f.gate === "on" ? "Tak - do indywidualnej wyceny" : "Nie wybrano",
      ],
    ]);
  }
  section("Zakres i następny krok");
  paragraph(copy.scope);
  paragraph(copy.action);
  if (priced) paragraph(q.reason, 8.5, muted);
  paragraph(
    "Cenę, termin, warunki płatności i ważność oferty potwierdzimy indywidualnie. Zapytanie nie jest zamówieniem.",
    8.5,
    muted,
  );
  if (f.color || f.surface || f.ground) {
    section("Preferencje do potwierdzenia");
    paragraph(
      [
        f.color ? `Kolor: ${f.color}` : "",
        f.surface ? `Powierzchnia: ${f.surface}` : "",
        f.ground ? `Podłoże: ${f.ground}` : "",
      ]
        .filter(Boolean)
        .join(" · "),
    );
    paragraph(preferencesNote, 8.5, muted);
  }
  if ((f.sections && f.sections.length >= 100) || f.message) {
    section("Dodatkowe informacje");
    if (f.sections && f.sections.length >= 100)
      paragraph(`Odcinki (m): ${f.sections}`);
    if (f.message) paragraph(`Opis inwestycji:\n${f.message}`);
  }
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    doc.page.margins.bottom = 0;
    doc.rect(0, 0, w, 78).fill(navy);
    doc.roundedRect(36, 25, 5, 28, 1).fill("#b9814e");
    ["#ffffff", "#7cc4c4", "#ede4d3"].forEach((c, j) =>
      doc.roundedRect(44, 25 + j * 9, j === 1 ? 15 : 22, 6, 1).fill(c),
    );
    text("ProFence", 76, 24, 180, 17, true, "#ffffff");
    text("OGRODZENIA MODUŁOWE WPC", 76, 49, 210, 8, false, "#7cc4c4");
    text(
      q.status === "manual" ? "Konfiguracja do wyceny" : quoteLabel(q),
      290,
      24,
      right - 290,
      9,
      false,
      "#ffffff",
      "right",
    );
    text(quoteNumber(id), 290, 43, right - 290, 11, true, "#ffffff", "right");
    doc.rect(0, 78, w, 4).fill(teal);
    const fy = doc.page.height - 60;
    doc.rect(0, fy, w, 60).fill(pale);
    text(
      "Michał Błach · +48 607 268 457 · m.blach@sppro.io",
      36,
      fy + 8,
      width - 38,
      8.5,
      true,
      teal,
    );
    text(`ProFence · ${company}`, 36, fy + 25, width - 38, 7.5, false, muted);
    text(
      `${i + 1}/${range.count}`,
      right - 32,
      fy + 8,
      32,
      8,
      false,
      muted,
      "right",
    );
  }
  doc.end();
  return result;
}
