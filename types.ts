
export interface InvoiceItem {
  id: string;
  description: string;
  price: number;
  quantity: number;
}

export interface InvoiceData {
  invoiceNo: string;
  date: string;
  clientName: string;
  items: InvoiceItem[];
  shippingCost: number;
  businessInfo: {
    name: string;
    phone: string;
    email: string;
    address: string;
    subAddress: string;
  };
}
