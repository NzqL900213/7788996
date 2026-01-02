import React, { useState } from 'react';
import { FinanceProvider } from './FinanceProvider';
import { MainView } from './components/MainView';
import { CalendarView } from './components/CalendarView';
import { SubscriptionView } from './components/SubscriptionView';
import { AddTransactionModal } from './components/AddTransactionModal';
import { Home, Calendar, Repeat, Plus, Hexagon } from 'lucide-react';

const AppContent: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'home' | 'cal' | 'rec'>('home');
  const [isTxModalOpen, setIsTxModalOpen] = useState(false);
  
  // 全域月份狀態
  const [currentMonth, setCurrentMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM

  return (
    <div className="max-w-md mx-auto min-h-screen relative bg-[#F5F5F5] text-black font-sans selection:bg-black selection:text-white">
      {/* Header */}
      <header className="px-6 pt-6 pb-2 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-black text-white rounded-xl flex items-center justify-center font-extrabold text-xl shadow-lg shadow-black/20">
            N
          </div>
          <span className="font-extrabold text-xl tracking-tight">NzqL 記帳</span>
        </div>
        <input 
          type="month" 
          value={currentMonth} 
          onChange={(e) => setCurrentMonth(e.target.value)}
          className="bg-white px-4 py-2 rounded-full text-sm font-bold shadow-sm border-none outline-none focus:ring-2 focus:ring-black/10"
        />
      </header>

      {/* 主內容區 */}
      <main className="px-5 py-4">
        {activeTab === 'home' && <MainView currentMonth={currentMonth} />}
        {activeTab === 'cal' && <CalendarView currentMonth={currentMonth} />}
        {activeTab === 'rec' && <SubscriptionView currentMonth={currentMonth} />}
      </main>

      {/* 懸浮按鈕 */}
      {activeTab !== 'rec' && (
        <div className="fixed bottom-28 left-0 w-full flex justify-center pointer-events-none z-40">
          <button 
            onClick={() => setIsTxModalOpen(true)}
            className="pointer-events-auto flex items-center gap-2 bg-black text-white px-6 py-3.5 rounded-full font-bold shadow-xl shadow-black/30 hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={20} strokeWidth={3} />
            <span>記一筆</span>
          </button>
        </div>
      )}

      {/* 底部導覽列 */}
      <nav className="fixed bottom-0 left-0 w-full bg-white border-t border-gray-100 px-6 py-4 pb-8 flex justify-around items-center z-30">
        <button 
          onClick={() => setActiveTab('home')}
          className={`p-2 rounded-2xl transition-all ${activeTab === 'home' ? 'text-black bg-gray-100' : 'text-gray-300 hover:text-gray-500'}`}
        >
          <Home size={24} strokeWidth={activeTab === 'home' ? 2.5 : 2} />
        </button>
        <button 
          onClick={() => setActiveTab('cal')}
          className={`p-2 rounded-2xl transition-all ${activeTab === 'cal' ? 'text-black bg-gray-100' : 'text-gray-300 hover:text-gray-500'}`}
        >
          <Calendar size={24} strokeWidth={activeTab === 'cal' ? 2.5 : 2} />
        </button>
        <button 
          onClick={() => setActiveTab('rec')}
          className={`p-2 rounded-2xl transition-all ${activeTab === 'rec' ? 'text-black bg-gray-100' : 'text-gray-300 hover:text-gray-500'}`}
        >
          <Repeat size={24} strokeWidth={activeTab === 'rec' ? 2.5 : 2} />
        </button>
        <button className="p-2 text-gray-300 hover:text-gray-500">
           <Hexagon size={24} />
        </button>
      </nav>

      <AddTransactionModal isOpen={isTxModalOpen} onClose={() => setIsTxModalOpen(false)} />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <FinanceProvider>
      <AppContent />
    </FinanceProvider>
  );
};

export default App;