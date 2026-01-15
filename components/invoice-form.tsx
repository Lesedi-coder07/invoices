"use client";

import { useState } from "react";

interface InvoiceItem {
  name: string;
  quantity: number;
  unit_cost: number;
}

export default function InvoiceForm() {
    const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const [formData, setFormData] = useState({
    logo: "",
    from: "",
    to: "",
    currency: "ZAR",
    invoiceNumber: generateInvoiceNumber(),
    notes: "",
  });

  const [items, setItems] = useState<InvoiceItem[]>([
    { name: "", quantity: 1, unit_cost: 0 },
  ]);

  function generateInvoiceNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `IN-${year}${month}${day}`;
  }

  function showToast(message: string, type: "success" | "error") {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }

  function handleInputChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  function handleItemChange(index: number, field: keyof InvoiceItem, value: string | number) {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  }

  function addItem() {
    setItems((prev) => [...prev, { name: "", quantity: 1, unit_cost: 0 }]);
  }

  function removeItem(index: number) {
    if (items.length > 1) {
      setItems((prev) => prev.filter((_, i) => i !== index));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch("/api/invoice", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          items: items.filter((item) => item.name.trim() !== ""),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to generate invoice");
      }

      // Download the PDF
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${formData.invoiceNumber}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      showToast("Invoice generated successfully!", "success");
    } catch (error) {
      console.error("Error generating invoice:", error);
      showToast(error instanceof Error ? error.message : "Failed to generate invoice", "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <header className="header">
        <h1>Invoice Pro</h1>
        <p>Generate professional invoices instantly</p>
      </header>

      <form className="form" onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div className="form-section">
          <div className="form-section-title">Invoice Details</div>
          <div className="form-row two-col">
            <div className="form-group">
              <label htmlFor="invoiceNumber">Invoice Number</label>
              <input
                type="text"
                id="invoiceNumber"
                name="invoiceNumber"
                value={formData.invoiceNumber}
                onChange={handleInputChange}
                placeholder="IN-20260115"
              />
            </div>
            <div className="form-group">
              <label htmlFor="currency">Currency</label>
              <input
                type="text"
                id="currency"
                name="currency"
                value={formData.currency}
                onChange={handleInputChange}
                placeholder="ZAR"
              />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="logo">Logo URL</label>
            <input
              type="url"
              id="logo"
              name="logo"
              value={formData.logo}
              onChange={handleInputChange}
              placeholder="https://example.com/logo.png"
            />
          </div>
        </div>

        {/* Parties */}
        <div className="form-section">
          <div className="form-section-title">Parties</div>
          <div className="form-row two-col">
            <div className="form-group">
              <label htmlFor="from">From</label>
              <textarea
                id="from"
                name="from"
                value={formData.from}
                onChange={handleInputChange}
                placeholder="Your Company Name&#10;123 Street Address&#10;City, Country"
                rows={4}
              />
            </div>
            <div className="form-group">
              <label htmlFor="to">To</label>
              <textarea
                id="to"
                name="to"
                value={formData.to}
                onChange={handleInputChange}
                placeholder="Client Company Name&#10;456 Avenue&#10;City, Country"
                rows={4}
              />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="form-section">
          <div className="form-section-title">Line Items</div>
          <div className="items-list">
            {items.map((item, index) => (
              <div key={index} className="item-row">
                <div className="form-group">
                  <label>Description</label>
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => handleItemChange(index, "name", e.target.value)}
                    placeholder="Service or product"
                  />
                </div>
                <div className="form-group">
                  <label>Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, "quantity", parseInt(e.target.value) || 1)}
                  />
                </div>
                <div className="form-group">
                  <label>Unit Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.unit_cost}
                    onChange={(e) => handleItemChange(index, "unit_cost", parseFloat(e.target.value) || 0)}
                  />
                </div>
                <button
                  type="button"
                  className="btn btn-danger btn-icon"
                  onClick={() => removeItem(index)}
                  disabled={items.length === 1}
                  aria-label="Remove item"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
          <button type="button" className="btn btn-secondary" onClick={addItem}>
            + Add Item
          </button>
        </div>

        {/* Notes */}
        <div className="form-section">
          <div className="form-section-title">Notes</div>
          <div className="form-group">
            <label htmlFor="notes">Bank Details / Notes</label>
            <textarea
              id="notes"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              placeholder="Bank: Example Bank&#10;Account: 1234567890&#10;Branch Code: 123456"
              rows={4}
            />
          </div>
        </div>

        {/* Actions */}
        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? (
              <>
                <div className="spinner" />
                Generating...
              </>
            ) : (
              "Generate Invoice"
            )}
          </button>
        </div>
      </form>

      {/* Toast */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      )}
    </div>
  );
}