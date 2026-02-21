import { useState, useEffect } from 'react';
import { Package, AlertTriangle, FileText, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalItems: 0,
    lowStock: 0,
    totalBills: 0,
    revenue: 0,
  });

  useEffect(() => {
    async function fetchStats() {
      const [invRes, reorderRes, billsRes] = await Promise.all([
        fetch('/api/inventory'),
        fetch('/api/reorder'),
        fetch('/api/bills'),
      ]);
      
      const inv = await invRes.json();
      const reorder = await reorderRes.json();
      const bills = await billsRes.json();

      setStats({
        totalItems: inv.length,
        lowStock: reorder.length,
        totalBills: bills.length,
        revenue: bills.reduce((sum: number, b: any) => sum + b.total_amount, 0),
      });
    }
    fetchStats();
  }, []);

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">Dashboard</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Items"
          value={stats.totalItems}
          icon={Package}
          color="bg-blue-50 text-blue-600"
        />
        <StatCard
          title="Low Stock Alerts"
          value={stats.lowStock}
          icon={AlertTriangle}
          color="bg-red-50 text-red-600"
        />
        <StatCard
          title="Total Bills"
          value={stats.totalBills}
          icon={FileText}
          color="bg-emerald-50 text-emerald-600"
        />
        <StatCard
          title="Total Revenue"
          value={`₹${stats.revenue.toFixed(2)}`}
          icon={TrendingUp}
          color="bg-indigo-50 text-indigo-600"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="text-red-500" /> Action Required
          </h2>
          <p className="text-zinc-600 mb-4">
            You have {stats.lowStock} items that need to be reordered.
          </p>
          <Link to="/reorder" className="text-indigo-600 font-medium hover:underline">
            View Reorder List &rarr;
          </Link>
        </div>
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="text-emerald-500" /> Recent Activity
          </h2>
          <p className="text-zinc-600 mb-4">
            You have generated {stats.totalBills} bills so far.
          </p>
          <Link to="/bills" className="text-indigo-600 font-medium hover:underline">
            View Billing History &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }: any) {
  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 flex items-center gap-4">
      <div className={`p-4 rounded-xl ${color}`}>
        <Icon size={24} />
      </div>
      <div>
        <p className="text-sm text-zinc-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-zinc-900">{value}</p>
      </div>
    </div>
  );
}
