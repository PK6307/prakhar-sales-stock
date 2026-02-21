import { useState, useEffect } from 'react';
import { Search, Plus, Edit, Trash2, ArrowUpDown } from 'lucide-react';

export default function Inventory() {
  const [items, setItems] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [sortConfig, setSortConfig] = useState<{key: string, direction: 'asc' | 'desc'} | null>(null);

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    const res = await fetch('/api/inventory');
    const data = await res.json();
    setItems(data);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Are you sure you want to delete this item?')) {
      await fetch(`/api/inventory/${id}`, { method: 'DELETE' });
      fetchInventory();
    }
  };

  const handleSave = async (item: any) => {
    if (editingItem) {
      await fetch(`/api/inventory/${editingItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    } else {
      await fetch('/api/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item),
      });
    }
    setIsModalOpen(false);
    setEditingItem(null);
    fetchInventory();
  };

  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const filteredItems = items.filter(
    (item) =>
      item.part_name.toLowerCase().includes(search.toLowerCase()) ||
      item.part_description.toLowerCase().includes(search.toLowerCase())
  );

  const sortedItems = [...filteredItems].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    let aVal = a[key];
    let bVal = b[key];
    
    if (typeof aVal === 'string') aVal = aVal.toLowerCase();
    if (typeof bVal === 'string') bVal = bVal.toLowerCase();

    if (aVal < bVal) return direction === 'asc' ? -1 : 1;
    if (aVal > bVal) return direction === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Inventory</h1>
        <button
          onClick={() => {
            setEditingItem(null);
            setIsModalOpen(true);
          }}
          className="bg-indigo-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-indigo-700 transition"
        >
          <Plus size={20} /> Add Item
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
        <div className="p-4 border-b border-zinc-200 flex items-center gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input
              type="text"
              placeholder="Search items by name or description..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium cursor-pointer hover:bg-zinc-100 transition" onClick={() => handleSort('part_name')}>
                  <div className="flex items-center gap-2">Part Name <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4 font-medium cursor-pointer hover:bg-zinc-100 transition" onClick={() => handleSort('part_description')}>
                  <div className="flex items-center gap-2">Description <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4 font-medium cursor-pointer hover:bg-zinc-100 transition" onClick={() => handleSort('location')}>
                  <div className="flex items-center gap-2">Location <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4 font-medium cursor-pointer hover:bg-zinc-100 transition" onClick={() => handleSort('total_quantity')}>
                  <div className="flex items-center gap-2">Stock <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4 font-medium cursor-pointer hover:bg-zinc-100 transition" onClick={() => handleSort('minimum_quantity')}>
                  <div className="flex items-center gap-2">Min <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4 font-medium cursor-pointer hover:bg-zinc-100 transition" onClick={() => handleSort('price')}>
                  <div className="flex items-center gap-2">Price (₹) <ArrowUpDown size={14} /></div>
                </th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {sortedItems.map((item) => (
                <tr key={item.id} className="hover:bg-zinc-50 transition">
                  <td className="p-4 font-medium text-zinc-900">{item.part_name}</td>
                  <td className="p-4 text-zinc-600">{item.part_description}</td>
                  <td className="p-4 text-zinc-600">{item.location}</td>
                  <td className="p-4">
                    <span
                      className={`px-2 py-1 rounded-full text-xs font-medium ${
                        item.total_quantity <= item.minimum_quantity
                          ? 'bg-red-100 text-red-700'
                          : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {item.total_quantity}
                    </span>
                  </td>
                  <td className="p-4 text-zinc-600">{item.minimum_quantity}</td>
                  <td className="p-4 text-zinc-600">₹{item.price.toFixed(2)}</td>
                  <td className="p-4 flex items-center justify-end gap-2">
                    <button
                      onClick={() => {
                        setEditingItem(item);
                        setIsModalOpen(true);
                      }}
                      className="p-2 text-zinc-400 hover:text-indigo-600 transition rounded-lg hover:bg-indigo-50"
                    >
                      <Edit size={18} />
                    </button>
                    <button
                      onClick={() => handleDelete(item.id)}
                      className="p-2 text-zinc-400 hover:text-red-600 transition rounded-lg hover:bg-red-50"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {sortedItems.length === 0 && (
            <div className="p-8 text-center text-zinc-500">No items found.</div>
          )}
        </div>
      </div>

      {isModalOpen && (
        <ItemModal
          item={editingItem}
          onClose={() => setIsModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  );
}

function ItemModal({ item, onClose, onSave }: any) {
  const [formData, setFormData] = useState(
    item || {
      part_name: '',
      part_description: '',
      part_color: '',
      location: '',
      vendor: '',
      last_purchase_date: '',
      quantity_purchased: 0,
      previous_quantity: 0,
      total_quantity: 0,
      minimum_quantity: 0,
      price: 0,
      reorder_check: false,
    }
  );

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b border-zinc-200 flex justify-between items-center sticky top-0 bg-white">
          <h2 className="text-xl font-bold">{item ? 'Edit Item' : 'Add Item'}</h2>
          <button onClick={onClose} className="text-zinc-500 hover:text-zinc-800">&times;</button>
        </div>
        <form
          className="p-6 grid grid-cols-2 gap-4"
          onSubmit={(e) => {
            e.preventDefault();
            onSave(formData);
          }}
        >
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Part Name</label>
            <input required type="text" name="part_name" value={formData.part_name} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Description</label>
            <input type="text" name="part_description" value={formData.part_description} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Color</label>
            <input type="text" name="part_color" value={formData.part_color} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Location</label>
            <input type="text" name="location" value={formData.location} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Vendor</label>
            <input type="text" name="vendor" value={formData.vendor} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Price ($)</label>
            <input required type="number" step="0.01" name="price" value={formData.price} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Total Quantity</label>
            <input required type="number" name="total_quantity" value={formData.total_quantity} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 sm:col-span-1">
            <label className="block text-sm font-medium text-zinc-700 mb-1">Minimum Quantity</label>
            <input required type="number" name="minimum_quantity" value={formData.minimum_quantity} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2" />
          </div>
          <div className="col-span-2 flex items-center gap-2 mt-2">
            <input type="checkbox" id="reorder_check" name="reorder_check" checked={formData.reorder_check} onChange={handleChange} className="w-4 h-4 text-indigo-600 rounded" />
            <label htmlFor="reorder_check" className="text-sm font-medium text-zinc-700">Force Reorder Check</label>
          </div>
          
          <div className="col-span-2 flex justify-end gap-3 mt-6">
            <button type="button" onClick={onClose} className="px-4 py-2 text-zinc-600 hover:bg-zinc-100 rounded-lg">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Save Item</button>
          </div>
        </form>
      </div>
    </div>
  );
}
