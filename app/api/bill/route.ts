import { NextRequest, NextResponse } from "next/server";
import { BillingConfigError, getBillingData, type BillingOverrides } from "@/config";
import { sendInvoiceEmail } from "./mail";

// GET handler for cron jobs (most cron services use GET by default)
export async function GET(request: NextRequest) {
  return handleBilling(request);
}

export async function POST(request: NextRequest) {
  return handleBilling(request);
}

async function handleBilling(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (!cronSecret || request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Step 1: Generate the invoice PDF
    const apiKey = process.env.INVOICE_GENERATOR_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "INVOICE_GENERATOR_API_KEY not configured" },
        { status: 500 }
      );
    }

    const body: BillingOverrides = (await request.json().catch(() => null)) ?? {};
    const { invoice: invoiceData, clientEmail, cc: ccEmail } = getBillingData(body);

    const invoiceResponse = await fetch("https://invoice-generator.com", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invoiceData),
    });

    if (!invoiceResponse.ok) {
      console.error("Invoice generation failed:", invoiceResponse.status);
      return NextResponse.json(
        { error: "Failed to generate invoice" },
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
    if (error instanceof BillingConfigError) {
      console.error("Billing configuration error:", error.message);
      return NextResponse.json({ error: "Billing is not configured" }, { status: 500 });
    }
    console.error("Bill generation failed");
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
