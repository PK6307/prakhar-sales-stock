import { useState, useEffect } from 'react';
import { AlertTriangle, Download } from 'lucide-react';

export default function Reorder() {
  const [items, setItems] = useState<any[]>([]);

  useEffect(() => {
    fetchReorderList();
  }, []);

  const fetchReorderList = async () => {
    const res = await fetch('/api/reorder');
    const data = await res.json();
    setItems(data);
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + "Part Name,Description,Vendor,Current Stock,Min Stock,To Order\\n"
      + items.map(e => `"${e.part_name}","${e.part_description}","${e.vendor}",${e.total_quantity},${e.minimum_quantity},${Math.max(0, e.minimum_quantity - e.total_quantity) || 1}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "reorder_list.csv");
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <AlertTriangle className="text-red-500" size={32} />
            Reorder List
          </h1>
          <p className="text-zinc-500 mt-2">Items that are below minimum stock level or marked for reorder.</p>
        </div>
        <button
          onClick={handleExport}
          className="bg-zinc-900 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-zinc-800 transition shadow-sm"
        >
          <Download size={20} /> Export CSV
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Part Name</th>
                <th className="p-4 font-medium">Vendor</th>
                <th className="p-4 font-medium text-center">Current Stock</th>
                <th className="p-4 font-medium text-center">Min Stock</th>
                <th className="p-4 font-medium text-center">Suggested Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {items.map((item) => {
                const suggestedOrder = Math.max(0, item.minimum_quantity - item.total_quantity) || 1;
                return (
                  <tr key={item.id} className="hover:bg-zinc-50 transition">
                    <td className="p-4">
                      <p className="font-medium text-zinc-900">{item.part_name}</p>
                      <p className="text-sm text-zinc-500">{item.part_description}</p>
                    </td>
                    <td className="p-4 text-zinc-600">{item.vendor || 'N/A'}</td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-sm font-medium">
                        {item.total_quantity}
                      </span>
                    </td>
                    <td className="p-4 text-center text-zinc-600">{item.minimum_quantity}</td>
                    <td className="p-4 text-center font-bold text-indigo-600">
                      {suggestedOrder}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {items.length === 0 && (
            <div className="p-12 text-center">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mb-4">
                <AlertTriangle size={32} />
              </div>
              <h3 className="text-lg font-medium text-zinc-900">All caught up!</h3>
              <p className="text-zinc-500 mt-1">No items currently need to be reordered.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
