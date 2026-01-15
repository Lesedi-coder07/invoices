import { NextRequest, NextResponse } from "next/server";

interface InvoiceItem {
  name: string;
  quantity: number;
  unit_cost: number;
  description?: string;
}

interface InvoiceRequest {
  logo: string;
  from: string;
  to: string;
  currency?: string;
  invoiceNumber: string;
  items: InvoiceItem[];
  notes: string;
  date?: string;
  due_date?: string;
}

export async function POST(request: NextRequest) {
  try {
    const body: InvoiceRequest = await request.json();

    const apiKey = process.env.INVOICE_GENERATOR_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    // Prepare the payload for invoice-generator.com
    const invoiceData = {
      logo: body.logo,
      from: body.from,
      to: body.to,
      currency: body.currency || "ZAR",
      number: body.invoiceNumber,
      date:
        body.date ||
        new Date().toLocaleDateString("en-US", {
          year: "numeric",
          month: "short",
          day: "numeric",
        }),
      due_date: body.due_date,
      items: body.items,
      notes: body.notes,
    };

    const response = await fetch("https://invoice-generator.com", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(invoiceData),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Invoice generator error:", errorText);
      return NextResponse.json(
        { error: "Failed to generate invoice", details: errorText },
        { status: response.status }
      );
    }

    // Get the PDF as an ArrayBuffer
    const pdfBuffer = await response.arrayBuffer();

    // Return the PDF with appropriate headers
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${body.invoiceNumber}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Invoice generation error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
