export type Currency = 'USD' | 'EUR' | 'GBP' | 'LBP';

export interface Transaction {
  id: string;
  amount: number;
  currency: Currency;
  merchant: string;
  note?: string;
  ts: number;
  bookmarked: boolean;
}

export interface PagedResponse {
  data: Transaction[];
  nextPage: number | null;
}
export type Language = 'en' | 'ar';
