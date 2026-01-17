
import React, { useState, useMemo } from 'react';
import { Plus, Wallet, Target, TrendingUp, Sparkles, X, Loader2, ArrowRight, PieChart as PieIcon } from 'lucide-react';
import { Chart } from 'react-google-charts';
import BalanceCard from './components/BalanceCard';
import { Expense, AIRoadmap } from './types';
import { generateInvestmentPlan } from './services/geminiService';

const App: React.FC = () => {
  const [balance] = useState(20000);
  const [savingsGoal] = useState(8000);
  const [expenses, setExpenses] = useState<Expense[]>([
    { id: '1', name: 'Premium Coffee', amount: 450, date: '2023-10-25' },
    { id: '2', name: 'Internet Bill', amount: 999, date: '2023-10-24' },
    { id: '3', name: 'Dining Out', amount: 1200, date: '2023-10-26' },
  ]);
  const [expenseName, setExpenseName] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  
  const [roadmap, setRoadmap] = useState<AIRoadmap | null>(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const totalExpenses = useMemo(() => expenses.reduce((sum, e) => sum + e.amount, 0), [expenses]);
  const netPosition = balance - totalExpenses;
  const goalProgress = Math.min(Math.max((netPosition / savingsGoal) * 100, 0), 100);

  const chartData = useMemo(() => {
    const data = [["Category", "Amount"]];
    expenses.forEach(e => data.push([e.name, e.amount]));
    return data.length > 1 ? data : [["Category", "Amount"], ["No Data", 1]];
  }, [expenses]);

  const chartOptions = {
    backgroundColor: 'transparent',
    pieHole: 0.7,
    colors: ['#6366f1', '#a855f7', '#ec4899', '#f43f5e', '#3b82f6'],
    legend: { position: 'none' },
    pieSliceBorderColor: 'none',
    pieSliceText: 'none',
    tooltip: { textStyle: { color: '#000' }, showColorCode: true },
    chartArea: { width: '90%', height: '90%' }
  };

  const addExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expenseName || !expenseAmount) return;
    
    const newExpense: Expense = {
      id: Math.random().toString(36).substr(2, 9),
      name: expenseName,
      amount: parseFloat(expenseAmount),
      date: new Date().toISOString().split('T')[0],
    };

    setExpenses(prev => [newExpense, ...prev]);
    setExpenseName('');
    setExpenseAmount('');
  };

  const deleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  const handleGeneratePlan = async () => {
    setIsLoadingPlan(true);
    setIsModalOpen(true);
    try {
      const plan = await generateInvestmentPlan(expenses, balance, savingsGoal);
      setRoadmap(plan);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingPlan(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 flex justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl flex flex-col gap-6 md:gap-8">
        
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold gradient-text">fingood</h1>
            <p className="text-gray-500 text-sm mt-1">Intelligent Wealth Management</p>
          </div>
          <button 
            onClick={handleGeneratePlan}
            className="w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 transition-all text-white px-5 py-3 rounded-2xl font-semibold shadow-lg shadow-indigo-500/20 group active:scale-95"
          >
            <Sparkles size={18} className="group-hover:animate-pulse" />
            Generate Gemini Plan
          </button>
        </header>

        {/* Dashboard Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BalanceCard 
            label="Current Balance" 
            amount={balance} 
            icon={<Wallet size={20} />} 
            trend="+2.4%" 
            color="indigo" 
          />
          <div className="glass rounded-3xl p-6 relative overflow-hidden flex flex-col justify-between border-purple-500/20">
             <div className="flex justify-between items-start">
               <div className="p-2 rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 text-white">
                 <Target size={20} />
               </div>
               <span className="text-xs font-bold text-purple-400">{goalProgress.toFixed(0)}% Complete</span>
             </div>
             <div className="mt-4">
               <p className="text-gray-400 text-sm font-medium">Goal Position</p>
               <h2 className="text-3xl font-bold mt-1 text-white">₹{savingsGoal.toLocaleString('en-IN')}</h2>
               <div className="mt-4 w-full h-2 bg-white/5 rounded-full overflow-hidden">
                 <div 
                   className="h-full bg-gradient-to-r from-purple-500 to-pink-500 progress-bar-fill"
                   style={{ '--progress-width': `${goalProgress}%` } as any}
                 ></div>
               </div>
               <p className="text-[10px] text-gray-500 mt-2 uppercase tracking-wider">
                 {netPosition >= savingsGoal ? 'Goal Achieved!' : `₹${(savingsGoal - netPosition).toLocaleString('en-IN')} left to save`}
               </p>
             </div>
          </div>
        </section>

        {/* Action Center */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Expense Input */}
          <section className="lg:col-span-4 glass rounded-3xl p-6 flex flex-col gap-6">
            <div className="flex items-center gap-2">
              <Plus className="text-indigo-400" size={20} />
              <h3 className="text-lg font-bold">New Expense</h3>
            </div>
            
            <form onSubmit={addExpense} className="space-y-4">
              <input 
                type="text" 
                value={expenseName}
                onChange={(e) => setExpenseName(e.target.value)}
                placeholder="Description"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
              />
              <input 
                type="number" 
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="Amount (₹)"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all text-sm"
              />
              <button 
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 rounded-2xl transition-all shadow-lg shadow-indigo-600/10"
              >
                Add Entry
              </button>
            </form>
          </section>

          {/* Analytics & List */}
          <section className="lg:col-span-8 glass rounded-3xl p-6 overflow-hidden flex flex-col md:flex-row gap-6">
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="text-purple-400" size={18} />
                <h3 className="text-lg font-bold">Analytics</h3>
              </div>
              <div className="flex-1 min-h-[180px] flex items-center justify-center relative">
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-xs text-gray-500 uppercase tracking-widest font-semibold">Spend</span>
                  <span className="text-xl font-bold">₹{totalExpenses.toLocaleString('en-IN')}</span>
                </div>
                <Chart
                  chartType="PieChart"
                  data={chartData}
                  options={chartOptions}
                  width="100%"
                  height="100%"
                />
              </div>
            </div>
            
            <div className="w-full md:w-1/2 flex flex-col">
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Recent Transactions</h3>
              <div className="flex-1 overflow-y-auto custom-scrollbar max-h-[180px] md:max-h-none space-y-2">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5 group">
                    <div>
                      <p className="text-xs font-semibold">{expense.name}</p>
                      <p className="text-[9px] text-gray-500">{expense.date}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-red-400">-₹{expense.amount}</span>
                      <button onClick={() => deleteExpense(expense.id)} className="text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity">
                        <X size={12} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* AI Roadmap Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="glass w-full max-w-lg rounded-[2.5rem] p-6 md:p-10 relative overflow-hidden animate-in fade-in zoom-in duration-300">
              <div className="absolute top-0 right-0 p-6">
                <button onClick={() => setIsModalOpen(false)} className="text-gray-500 hover:text-white transition-colors">
                  <X size={24} />
                </button>
              </div>

              {isLoadingPlan ? (
                <div className="py-16 flex flex-col items-center justify-center gap-6">
                  <div className="relative">
                    <div className="absolute inset-0 bg-indigo-500 blur-3xl opacity-20 animate-pulse"></div>
                    <Loader2 className="animate-spin text-indigo-500" size={56} />
                  </div>
                  <div className="text-center">
                    <h3 className="text-2xl font-bold mb-2">Analyzing Finances</h3>
                    <p className="text-gray-500 text-sm max-w-xs mx-auto">Gemini is evaluating your {expenses.length} transactions against your goal...</p>
                  </div>
                </div>
              ) : roadmap ? (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-indigo-500/20 rounded-2xl text-indigo-400">
                        <Sparkles size={24} />
                      </div>
                      <h3 className="text-2xl font-bold">Advisor Report</h3>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-gray-500 uppercase font-bold tracking-tighter">Budget Score</div>
                      <div className={`text-2xl font-black ${roadmap.budgetScore > 70 ? 'text-emerald-400' : 'text-amber-400'}`}>
                        {roadmap.budgetScore}<span className="text-xs text-gray-500">/100</span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-300 italic text-sm leading-relaxed border-l-2 border-indigo-500 pl-4">
                    {roadmap.summary}
                  </p>

                  <div className="space-y-4">
                    {roadmap.steps.map((step, idx) => (
                      <div key={idx} className="flex gap-4 group">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-indigo-400">
                            {step.step}
                          </div>
                          {idx !== roadmap.steps.length - 1 && <div className="w-px flex-1 bg-white/10 my-1"></div>}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-white text-sm">{step.title}</h4>
                          <p className="text-[11px] text-gray-500 mt-0.5 leading-snug">{step.description}</p>
                          <div className="mt-2 inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-400 bg-emerald-400/5 px-2 py-1 rounded-lg">
                             <ArrowRight size={10} /> {step.action}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <button 
                    onClick={() => setIsModalOpen(false)}
                    className="w-full bg-white text-black font-bold py-4 rounded-2xl hover:bg-gray-200 transition-all mt-4 text-sm active:scale-95 shadow-xl"
                  >
                    Implement Strategy
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="mt-auto py-8 text-center text-gray-600 text-[10px] tracking-[0.2em] uppercase font-semibold">
          AI Precision Wealth &middot; 256-Bit SSL &middot; v1.0.2
        </footer>
      </div>
    </div>
  );
};

export default App;
