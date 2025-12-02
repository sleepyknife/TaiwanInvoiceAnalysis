/**
 * Parses the invoice data from the text format.
 *
 * Format:
 * M|載具名稱|載具號碼|發票日期|商店統編|商店店名|發票號碼|總金額|發票狀態|
 * D|發票號碼|小計|品項名稱|
 *
 * @param {string} text The raw text content of the file.
 * @returns {Array} An array of invoice objects with their details.
 */
export const parseInvoiceData = (text) => {
  const lines = text.split(/\r?\n/);
  const invoices = [];
  const invoiceMap = new Map(); // For quick lookup by invoice number to add details

  for (const line of lines) {
    if (!line.trim()) continue;

    const parts = line.split('|');
    const type = parts[0];

    if (type === 'M') {
      // Header Record
      // M|載具名稱|載具號碼|發票日期|商店統編|商店店名|發票號碼|總金額|發票狀態|
      // Index: 0|1|2|3|4|5|6|7|8
      if (parts.length < 8) continue;

      const invoice = {
        carrierName: parts[1],
        carrierId: parts[2],
        date: parts[3], // Format: YYYYMMDD
        storeId: parts[4],
        storeName: parts[5],
        invoiceNumber: parts[6],
        amount: parseInt(parts[7], 10),
        status: parts[8],
        details: []
      };

      invoices.push(invoice);
      invoiceMap.set(invoice.invoiceNumber, invoice);
    } else if (type === 'D') {
      // Detail Record
      // D|發票號碼|小計|品項名稱|
      // Index: 0|1|2|3
      if (parts.length < 4) continue;

      const invoiceNumber = parts[1];
      const detail = {
        amount: parseInt(parts[2], 10),
        itemName: parts[3]
      };

      const invoice = invoiceMap.get(invoiceNumber);
      if (invoice) {
        invoice.details.push(detail);
      }
    }
  }

  return invoices;
};
