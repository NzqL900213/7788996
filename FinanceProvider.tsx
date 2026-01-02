import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { AppData, Transaction, Account, ShiftEntry, ShiftType, RecurringItem, Budget } from './types';
import { syncWithGoogleSheets } from './services/api';

const STORAGE_KEY = 'nzql_finance_data_v3';
const API_URL_KEY = 'nzql_api_url';
const AUTO_SYNC_KEY = 'nzql_auto_sync';

const DEFAULT_ACCOUNTS: Account[] = [
  { id: 'cash', name: '現金', type: 'cash', initialBalance: 0 },
  { id: 'bank', name: '銀行帳戶', type: 'bank', initialBalance: 0 },
];

const DEFAULT_TAGS = ['早餐', '午餐', '晚餐', '交通', '娛樂', '購物', '帳單', '醫療'];

const DEFAULT_BUDGETS: Budget[] = [
  { id: 'b1', name: '餐飲', limit: 6000, color: '#FFB020' },
  { id: 'b2', name: '交通', limit: 1200, color: '#4CD964' },
];

const initialState: AppData = {
  transactions: [],
  shifts: [],
  accounts: DEFAULT_ACCOUNTS,
  budgets: DEFAULT_BUDGETS,
  shiftTypes: [],
  recurring: [],
  tags: DEFAULT_TAGS,
  budget: 40000,
};

export type SyncStatus = 'idle' | 'syncing' | 'saved' | 'error';

interface FinanceContextType extends AppData {
  apiUrl: string;
  setApiUrl: (url: string) => void;
  autoSync: boolean;
  setAutoSync: (enabled: boolean) => void;
  syncStatus: SyncStatus;
  isSyncing: boolean; // Keeping for backward compatibility
  syncData: (direction: 'upload' | 'download', silent?: boolean) => Promise<void>;
  addTransaction: (tx: Transaction) => void;
  deleteTransaction: (id: number) => void;
  addAccount: (acc: Account) => void;
  deleteAccount: (id: string) => void;
  updateShift: (shift: ShiftEntry) => void;
  deleteShift: (date: string) => void;
  addShiftType: (type: ShiftType) => void;
  deleteShiftType: (name: string) => void;
  addRecurring: (rec: RecurringItem) => void;
  deleteRecurring: (id: number) => void;
  addTag: (tag: string) => void;
  addBudget: (budget: Budget) => void;
  deleteBudget: (id: string) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<AppData>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.budgets) parsed.budgets = DEFAULT_BUDGETS;
      return parsed;
    }
    return initialState;
  });

  const [apiUrl, setApiUrlState] = useState(() => localStorage.getItem(API_URL_KEY) || '');
  const [autoSync, setAutoSyncState] = useState(() => localStorage.getItem(AUTO_SYNC_KEY) === 'true');
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const isRemoteUpdate = useRef(false); // Flag to prevent auto-upload loop after download

  // Debounce timer ref
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));

    // Auto Sync Logic
    if (autoSync && apiUrl && !isRemoteUpdate.current) {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
      setSyncStatus('idle'); // Pending save

      saveTimeoutRef.current = setTimeout(() => {
        syncData('upload', true);
      }, 3000); // 3 seconds debounce
    }

    // Reset the flag if it was set
    if (isRemoteUpdate.current) {
        isRemoteUpdate.current = false;
    }

    return () => {
      if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    };
  }, [data, autoSync, apiUrl]);

  const setApiUrl = (url: string) => {
    setApiUrlState(url);
    localStorage.setItem(API_URL_KEY, url);
  };

  const setAutoSync = (enabled: boolean) => {
    setAutoSyncState(enabled);
    localStorage.setItem(AUTO_SYNC_KEY, String(enabled));
  };

  const syncData = async (direction: 'upload' | 'download', silent: boolean = false) => {
    if (!apiUrl) {
        if (!silent) alert("請先設定 Google Script URL");
        return;
    }
    
    setSyncStatus('syncing');
    
    if (direction === 'upload') {
        const res = await syncWithGoogleSheets(apiUrl, data, 'save');
        if (res.success) {
            setSyncStatus('saved');
            if (!silent) alert("上傳成功！資料已同步至雲端。");
            
            // Revert status to idle after a while
            setTimeout(() => setSyncStatus('idle'), 5000);
        } else {
            setSyncStatus('error');
            if (!silent) alert("上傳失敗：" + res.message);
        }
    } else {
        const res = await syncWithGoogleSheets(apiUrl, null, 'read');
        if (res.success && res.data) {
            // Prevent auto-sync from firing immediately after download
            isRemoteUpdate.current = true;
            
            const newData = { ...initialState, ...res.data };
            setData(newData);
            setSyncStatus('saved');
            if (!silent) alert("下載成功！已載入雲端資料。");
        } else {
            setSyncStatus('error');
            if (!silent) alert("下載失敗：" + res.message);
        }
    }
  };

  const addTransaction = (tx: Transaction) => {
    setData(prev => ({ ...prev, transactions: [...prev.transactions, tx] }));
  };

  const deleteTransaction = (id: number) => {
    setData(prev => ({ ...prev, transactions: prev.transactions.filter(t => t.id !== id) }));
  };

  const addAccount = (acc: Account) => {
    setData(prev => ({ ...prev, accounts: [...prev.accounts, acc] }));
    if (acc.initialBalance) {
        addTransaction({
            id: Date.now(),
            type: 'income',
            amount: acc.initialBalance,
            note: '初始餘額',
            date: new Date().toISOString(),
            acctFrom: acc.id
        });
    }
  };

  const deleteAccount = (id: string) => {
    setData(prev => ({ ...prev, accounts: prev.accounts.filter(a => a.id !== id) }));
  };

  const updateShift = (shift: ShiftEntry) => {
    setData(prev => {
      const filtered = prev.shifts.filter(s => s.date !== shift.date);
      return { ...prev, shifts: [...filtered, shift] };
    });
  };

  const deleteShift = (date: string) => {
      setData(prev => ({ ...prev, shifts: prev.shifts.filter(s => s.date !== date) }));
  }

  const addShiftType = (type: ShiftType) => {
    setData(prev => ({ ...prev, shiftTypes: [...prev.shiftTypes, type] }));
  };
  
  const deleteShiftType = (name: string) => {
      setData(prev => ({ ...prev, shiftTypes: prev.shiftTypes.filter(t => t.name !== name) }));
  };

  const addRecurring = (rec: RecurringItem) => {
    setData(prev => ({ ...prev, recurring: [...prev.recurring, rec] }));
  };

  const deleteRecurring = (id: number) => {
      setData(prev => ({ ...prev, recurring: prev.recurring.filter(r => r.id !== id) }));
  }

  const addTag = (tag: string) => {
    setData(prev => ({ ...prev, tags: [...prev.tags, tag] }));
  };

  const addBudget = (budget: Budget) => {
    setData(prev => ({ ...prev, budgets: [...prev.budgets, budget] }));
    if (!data.tags.includes(budget.name)) {
        addTag(budget.name);
    }
  };

  const deleteBudget = (id: string) => {
    setData(prev => ({ ...prev, budgets: prev.budgets.filter(b => b.id !== id) }));
  };

  return (
    <FinanceContext.Provider value={{
      ...data,
      apiUrl,
      setApiUrl,
      autoSync,
      setAutoSync,
      syncStatus,
      isSyncing: syncStatus === 'syncing',
      syncData,
      addTransaction,
      deleteTransaction,
      addAccount,
      deleteAccount,
      updateShift,
      deleteShift,
      addShiftType,
      deleteShiftType,
      addRecurring,
      deleteRecurring,
      addTag,
      addBudget,
      deleteBudget
    }}>
      {children}
    </FinanceContext.Provider>
  );
};

export const useFinance = () => {
  const context = useContext(FinanceContext);
  if (!context) throw new Error("useFinance must be used within FinanceProvider");
  return context;
};