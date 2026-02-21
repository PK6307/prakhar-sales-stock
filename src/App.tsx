import { Routes, Route, Link, useLocation } from 'react-router-dom';
import { Package, AlertTriangle, FileText, PlusCircle, LayoutDashboard } from 'lucide-react';
import Dashboard from './pages/Dashboard';
import Inventory from './pages/Inventory';
import Reorder from './pages/Reorder';
import Billing from './pages/Billing';
import BillsList from './pages/BillsList';

function App() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/inventory', label: 'Inventory', icon: Package },
    { path: '/reorder', label: 'Reorder List', icon: AlertTriangle },
    { path: '/billing', label: 'Create Bill', icon: PlusCircle },
    { path: '/bills', label: 'Bills History', icon: FileText },
  ];

  return (
    <div className="flex h-screen bg-zinc-50 font-sans text-zinc-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-zinc-200 flex flex-col">
        <div className="p-6 border-b border-zinc-200">
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Package className="text-indigo-600" />
            StockFlow
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 font-medium'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900'
                }`}
              >
                <Icon size={20} className={isActive ? 'text-indigo-600' : 'text-zinc-400'} />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/reorder" element={<Reorder />} />
          <Route path="/billing" element={<Billing />} />
          <Route path="/bills" element={<BillsList />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
