import test from "node:test";
import assert from "node:assert/strict";
import nodemailer from "nodemailer";
import { validateInquiry, buildEmail } from "../lib/inquiry.js";
import { buildInquiryAttachments } from "../lib/mail-attachments.js";
import { quoteFor, money, quoteNumber } from "../lib/quote.js";
const id = "abcdef0123456789abcdef0123456789",
  date = Date.parse("2026-12-05T23:30:00Z");
const payload = (patch = {}) =>
  validateInquiry({
    requestId: "00000000-0000-4000-8000-000000000001",
    kind: "calculator",
    email: "test@example.com",
    model: "Pełny",
    length: "20",
    height: "180",
    wickets: "1",
    delivery: "dedicated",
    ...patch,
  }).payload;
test("customer variants escape input, have no placeholders and preserve pricing states", () => {
  for (const patch of [
    { kind: "contact" },
    {},
    { gate: "on" },
    { height: "160" },
  ]) {
    const p = payload({
        ...patch,
        message: "<img src=x onerror=alert(1)>\nDruga linia & opis",
      }),
      mail = buildEmail(p, "customer", id, date);
    assert.match(mail.html, /&lt;img/);
    assert.doesNotMatch(
      mail.html,
      /<img src=x|\{\{|figma.com|kontakt@profence.pl/,
    );
    assert.match(mail.html, /Druga linia &amp; opis/);
    assert.match(mail.text, /Druga linia & opis/);
    assert.match(mail.html, /https:\/\/profence.pro\/polityka-prywatnosci/);
    if (p.kind === "calculator") {
      const q = quoteFor(p);
      assert.match(mail.html, /6\.12\.2026/);
      if (q.status === "manual") {
        assert.match(mail.html, /Przygotujemy indywidualną wycenę/);
        assert.doesNotMatch(
          mail.html,
          /Szacunek brutto|Sprawdź wycenę|Wycena PDF/,
        );
        assert.match(mail.subject, /Konfiguracja przyjęta/);
        assert.match(mail.text, /bez ceny/);
      } else {
        assert.ok(mail.html.includes(money(q.net)));
        assert.ok(mail.html.includes(money(q.gross)));
      }
      if (q.status === "partial")
        assert.match(mail.html, /Szacunek brutto bez bramy/);
    } else assert.doesNotMatch(mail.html, /PDF w załączniku/);
  }
});
test("every inline image resolves; PDF and source uploads go to the right recipients", async () => {
  const p = payload({
    attachments: [
      {
        filename: "plan.pdf",
        contentType: "application/pdf",
        content: Buffer.from("%PDF-1.7\n").toString("base64"),
      },
    ],
  });
  for (const recipient of ["owner", "customer"]) {
    const mail = buildEmail(p, recipient, id, date),
      attachments = await buildInquiryAttachments(p, recipient, id, date);
    for (const [, cid] of mail.html.matchAll(/src="cid:([^"]+)"/g))
      assert.ok(attachments.some((a) => a.cid === cid && a.content.length > 0));
    const pdf = attachments.find(
      (a) => a.filename === `${quoteNumber(id)}.pdf`,
    );
    assert.ok(pdf);
    assert.equal(pdf.content.subarray(0, 5).toString(), "%PDF-");
    assert.equal(
      attachments.some((a) => a.filename === "plan.pdf"),
      recipient === "owner",
    );
    const transport = nodemailer.createTransport({
      streamTransport: true,
      buffer: true,
      newline: "unix",
    });
    const sent = await transport.sendMail({
      from: "sender@example.com",
      to: p.email,
      ...mail,
      attachments,
      disableFileAccess: true,
      disableUrlAccess: true,
    });
    const mime = sent.message.toString();
    assert.match(mime, /Content-Type: application\/pdf/);
    assert.match(mime, /Content-Disposition: attachment/);
    if (recipient === "customer")
      assert.match(mime, /Content-ID: <michal-blach@profence>/);
  }
  const attachments = await buildInquiryAttachments(
    payload({ kind: "contact" }),
    "customer",
    id,
    date,
  );
  assert.equal(
    attachments.some((a) => a.contentType === "application/pdf"),
    false,
  );
});
test("PDF handles manual, partial, Polish text and maximum free-form input", async () => {
  for (const patch of [
    { height: "160" },
    { gate: "on" },
    { message: "ąćęłńóśźż ".repeat(400), sections: "10;10" },
  ]) {
    const a = await buildInquiryAttachments(
      payload(patch),
      "customer",
      id,
      date,
    );
    const pdf = a.find((a) => a.contentType === "application/pdf");
    assert.ok(pdf.content.length > 5000);
    assert.ok(pdf.content.length < 500000);
  }
});

test("short plot sections fit one PDF page; long descriptions paginate", async () => {
  const pageCount = async (patch) => {
    const attachments = await buildInquiryAttachments(
      payload(patch),
      "customer",
      id,
      date,
    );
    const pdf = attachments.find(
      (a) => a.contentType === "application/pdf",
    ).content;
    return [...pdf.toString("latin1").matchAll(/\/Type \/Page\b/g)].length;
  };
  assert.equal(
    await pageCount({
      lengthMode: "plot",
      plotLength: "30",
      plotWidth: "20",
      color: "Teak",
      surface: "Szczotkowana",
      ground: "Beton",
    }),
    1,
  );
  assert.ok(
    (await pageCount({ message: "Linia opisu inwestycji\n".repeat(170) })) > 2,
  );
});
