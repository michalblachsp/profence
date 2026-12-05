// Run after npm run build --prefix functions. Uses synthetic data; never sends email.
import { mkdir, writeFile } from "node:fs/promises";
import { buildEmail, validateInquiry } from "../functions/lib/inquiry.js";
import { buildInquiryAttachments } from "../functions/lib/mail-attachments.js";
const base = {
  requestId: "00000000-0000-4000-8000-000000000001",
  kind: "calculator",
  email: "klient@example.com",
  model: "Pełny",
  length: "140",
  height: "180",
  wickets: "4",
  delivery: "dedicated",
  color: "Teak",
  surface: "Szczotkowana",
  ground: "Beton",
  phone: "+48 600 000 000",
  postal: "54-413",
};
await mkdir("output/email", { recursive: true });
await mkdir("output/pdf", { recursive: true });
for (const variant of [
  "contact",
  "calculator",
  "partial",
  "manual",
  "long",
  "plot",
]) {
  const payload = validateInquiry({
    ...base,
    kind: variant === "contact" ? "contact" : "calculator",
    ...(variant === "partial" ? { gate: "on" } : {}),
    ...(variant === "manual" ? { height: "160" } : {}),
    ...(variant === "long"
      ? {
          message:
            "Długi opis inwestycji z polskimi znakami: ąćęłńóśźż. ".repeat(70),
          color: "Kolor wymagający indywidualnego uzgodnienia",
        }
      : {}),
    ...(variant === "plot"
      ? { lengthMode: "plot", plotLength: "30", plotWidth: "20" }
      : {}),
  }).payload;
  const id = "0a1234bc5678de901234567890abcdef",
    date = Date.parse("2026-12-05T10:00:00Z");
  const mail = buildEmail(payload, "customer", id, date);
  const attachments = await buildInquiryAttachments(
    payload,
    "customer",
    id,
    date,
  );
  let html = mail.html;
  for (const a of attachments) {
    if (a.cid)
      html = html.replaceAll(
        `cid:${a.cid}`,
        `data:${a.contentType};base64,${a.content.toString("base64")}`,
      );
    else await writeFile(`output/pdf/wycena-${variant}.pdf`, a.content);
  }
  await writeFile(`output/email/${variant}.html`, html);
}
console.log(
  "Podglądy zapisane w output/email i output/pdf. Nie wysłano wiadomości.",
);
