import { Resend } from "resend";

interface SendInvoiceEmailOptions {
  to: string;
  subject: string;
  invoiceNumber: string;
  pdfBuffer: Buffer | ArrayBuffer;
  fromEmail?: string;
  fromName?: string;
  message?: string;
}

/**
 * Send an invoice PDF as an email attachment using Resend
 */
export async function sendInvoiceEmail({
  to,
  subject,
  invoiceNumber,
  pdfBuffer,
  fromEmail = "invoicing@mailer.sultatech.com",
  fromName = "Leseding Invoicing",
  message = "Please find your invoice attached.",
}: SendInvoiceEmailOptions) {
  const resend = new Resend(process.env.RESEND_API_KEY);

  // Convert ArrayBuffer to Buffer if needed
  const buffer = pdfBuffer instanceof Buffer 
    ? pdfBuffer 
    : Buffer.from(new Uint8Array(pdfBuffer));

  const { data, error } = await resend.emails.send({
    from: `${fromName} <${fromEmail}>`,
    to: [to],
    subject,
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #171717;">Invoice ${invoiceNumber}</h2>
        <p style="color: #525252; line-height: 1.6;">${message}</p>
        
      </div>
    `,
    attachments: [
      {
        filename: `${invoiceNumber}.pdf`,
        content: buffer,
      },
    ],
  });

  if (error) {
    throw new Error(`Failed to send email: ${error.message}`);
  }

  return data;
}
