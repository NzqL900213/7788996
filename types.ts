export type TransactionType = 'income' | 'expense' | 'transfer';

export interface Transaction {
  id: number;
  type: TransactionType;
  amount: number;
  note: string;
  date: string; // ISO string YYYY-MM-DDTHH:mm
  acctFrom: string;
  acctTo?: string;
}

export interface Account {
  id: string;
  name: string;
  type: 'bank' | 'cash' | 'card';
  initialBalance?: number;
}

export interface Budget {
  id: string;
  name: string;
  limit: number;
  color: string;
}

export interface ShiftType {
  name: string;
  rate: number;
  start: string; // HH:mm
  end: string; // HH:mm
  color: string;
}

export interface ShiftItem {
  name: string;
  color: string;
  pay: number;
}

export interface ShiftEntry {
  date: string; // YYYY-MM-DD
  items: ShiftItem[];
  pay: number;
  isDouble: boolean;
  note: string;
}

export interface RecurringItem {
  id: number;
  name: string;
  amount: number;
  day: number;
  accountId: string;
}

export interface AppData {
  transactions: Transaction[];
  shifts: ShiftEntry[];
  accounts: Account[];
  budgets: Budget[];
  shiftTypes: ShiftType[];
  recurring: RecurringItem[];
  tags: string[];
  budget: number; // Keeping for backward compatibility or global goal
}