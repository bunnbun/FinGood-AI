
import React from 'react';

interface BalanceCardProps {
  label: string;
  amount: number;
  icon: React.ReactNode;
  trend?: string;
  color: 'indigo' | 'purple';
}

const BalanceCard: React.FC<BalanceCardProps> = ({ label, amount, icon, trend, color }) => {
  const gradient = color === 'indigo' 
    ? 'from-indigo-600 to-blue-500' 
    : 'from-purple-600 to-pink-500';

  return (
    <div className="glass rounded-3xl p-6 flex-1 min-w-[240px] relative overflow-hidden group">
      <div className={`absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br ${gradient} opacity-20 blur-2xl group-hover:opacity-40 transition-opacity`}></div>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-2 rounded-xl bg-gradient-to-br ${gradient} text-white`}>
          {icon}
        </div>
        {trend && (
          <span className="text-xs font-semibold text-emerald-400 bg-emerald-400/10 px-2 py-1 rounded-lg">
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-gray-400 text-sm font-medium">{label}</p>
        <h2 className="text-3xl font-bold mt-1 text-white">₹{amount.toLocaleString('en-IN')}</h2>
      </div>
    </div>
  );
};

export default BalanceCard;
