import type { Attachment } from "nodemailer/lib/mailer/index.js";
import type { Inquiry } from "./inquiry.js";
import { emailImages } from "./email-template.js";
import { buildQuotePdf } from "./quote-pdf.js";
import { quoteNumber } from "./quote.js";
export async function buildInquiryAttachments(
  payload: Inquiry,
  recipient: "owner" | "customer",
  id: string,
  createdAt: number,
): Promise<Attachment[]> {
  const attachments: Attachment[] =
    recipient === "owner"
      ? payload.attachments.map((a) => ({
          ...a,
          content: Buffer.from(a.content, "base64"),
        }))
      : emailImages(payload.kind === "calculator");
  if (payload.kind === "calculator")
    attachments.push({
      filename: `${quoteNumber(id)}.pdf`,
      contentType: "application/pdf",
      content: await buildQuotePdf(payload, id, createdAt),
      contentDisposition: "attachment",
    });
  return attachments;
}
