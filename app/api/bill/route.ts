import { NextRequest, NextResponse } from "next/server";
import { defaultBillingData } from "@/config";
import { sendInvoiceEmail } from "./mail";

interface BillRequest {
  to?: string;           // Client details (override default)
  clientEmail?: string;  // Email to send invoice to
  cc?: string;           // CC email
  items?: Array<{
    name: string;
    quantity: number;
    unit_cost: number;
    description?: string;
  }>;
  notes?: string;
}

// GET handler for cron jobs (most cron services use GET by default)
export async function GET(request: NextRequest) {
  return handleBilling(request);
}

export async function POST(request: NextRequest) {
  return handleBilling(request);
}

async function handleBilling(request: NextRequest) {
  try {
    const body: BillRequest = await request.json().catch(() => ({}));

    // Merge with defaults
    const invoiceData = {
      logo: defaultBillingData.logo,
      from: defaultBillingData.from,
      to: body.to || defaultBillingData.to,
      currency: defaultBillingData.currency,
      number: defaultBillingData.invoiceNumber,
      date: defaultBillingData.date,
      due_date: defaultBillingData.due_date,
      items: body.items || defaultBillingData.items,
      notes: body.notes || defaultBillingData.notes,

    };

    const clientEmail = body.clientEmail || defaultBillingData.clientEmail;
    const ccEmail = body.cc || defaultBillingData.cc;

    // Step 1: Generate the invoice PDF
    const apiKey = process.env.INVOICE_GENERATOR_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "INVOICE_GENERATOR_API_KEY not configured" },
        { status: 500 }
      );
    }

    const invoiceResponse = await fetch("https://invoice-generator.com", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invoiceData),
    });

    if (!invoiceResponse.ok) {
      const errorText = await invoiceResponse.text();
      console.error("Invoice generation failed:", errorText);
      return NextResponse.json(
        { error: "Failed to generate invoice", details: errorText },
        { status: invoiceResponse.status }
      );
    }

    const pdfBuffer = await invoiceResponse.arrayBuffer();

    // Step 2: Send the invoice via email
    const emailResult = await sendInvoiceEmail({
      to: clientEmail,
      subject: `Invoice ${invoiceData.number}`,
      invoiceNumber: invoiceData.number,
      pdfBuffer,
      message: `Please find your invoice attached.\n\nInvoice Number: ${invoiceData.number}\nDue Date: ${new Date(invoiceData.due_date).toLocaleDateString()}`,
    });

    // Optionally send CC
    if (ccEmail && ccEmail !== clientEmail) {
      await sendInvoiceEmail({
        to: ccEmail,
        subject: `[CC] Invoice ${invoiceData.number}`,
        invoiceNumber: invoiceData.number,
        pdfBuffer,
        message: `Copy of invoice sent to ${clientEmail}.`,
      });
    }

    return NextResponse.json({
      success: true,
      invoiceNumber: invoiceData.number,
      sentTo: clientEmail,
      cc: ccEmail !== clientEmail ? ccEmail : undefined,
      emailId: emailResult?.id,
    });
  } catch (error) {
    console.error("Bill generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal server error" },
      { status: 500 }
    );
  }
}
