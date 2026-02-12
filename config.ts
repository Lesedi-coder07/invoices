import { formatDate, generateInvoiceNumber } from "./lib/helpers";
// cl. kgaugelo.molema@partner.bmwgroup.com
// cc kmolema@gmail.com
export const defaultBillingData = {
    name: "LESEDING COMPUTER SYSTEMS (PTY) LIMITED",
    clientEmail: "kgaugelo.molema@partner.bmwgroup.com", // Change Here
    cc: "kmolema@gmail.com", // Change Here
    logo: "https://lesedingconsulting.co.za/images/lcs-logo.png", // Business Logo
    from: `2009 Bronkhorspruit Road
           Zwartkoppies, Pretoria
           00001
           0835924242
           kgaugelo@lesedingconsulting.co.za`,
 
  currency: "zar",
  to: `LESEDI PFS (Pty) Ltd
Waterkloof Rand Corporate Park
Buffelsdrift Street, Erusmusrand
Pretoria, 0181
27 (0) 861 222 810
payroll4@lesedipfs.co.za`,
  invoiceNumber: generateInvoiceNumber(),
  items: [
      {
          name: "Software Development",
          quantity: 1,
          unit_cost: 1000,
          description: "BMW-FG-9-ZA-85",
      }
  ],
  notes: `BANK NAME: First National Bank
        ACCOUNT NUMBER: 63103834049
        BRANCH NAME: FNB Branch
        BRANCH CODE: 250655`,
  date: formatDate(new Date()),
  due_date: formatDate(new Date()),
  
}
