
const generateInvoiceNumber = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    return `INV-${year}-${month}-${day}`;
}

export const defaultBillingData = {
    name: "LESEDING COMPUTER SYSTEMS (PTY) LIMITED", // Business Name
    logo: "https://lesedingconsulting.co.za/images/lcs-logo.png", // Business Logo
    from: `2009 Bronkhorspruit Road
           Zwartkoppies, Pretoria
           00001
           0835924242
           kgaugelo@lesedingconsulting.co.za`,
 
  currency: "zar",
  invoiceNumber: generateInvoiceNumber(),
  items: [
      {
          name: "Software Development",
          quantity: 1,
          unit_cost: 1000,
          description: "Software Development",
      }
  ],
  notes: `BANK NAME: First National Bank
        ACCOUNT NUMBER: 63103834049
        BRANCH NAME: FNB Branch
        BRANCH CODE: 250655`,
  date: new Date().toISOString(),
  due_date: new Date().toISOString(),
  clientEmail: "lesedideveloper@gmail.com",
  cc: "lesedideveloper@gmail.com"
}
