import { useState, useEffect } from 'react';
import { Plus, Trash2, Save, Search, Camera } from 'lucide-react';

export default function Billing() {
  const [inventory, setInventory] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  
  // Job Card State
  const [formData, setFormData] = useState({
    customer_name: '',
    customer_address: '',
    customer_mobile: '',
    motor_no: '',
    chassis_no: '',
    service_date: new Date().toISOString().split('T')[0],
    initial_observation: '',
    missing_damaged_parts: '',
    technician_name: '',
    labour_charges: 0,
    vehicle_photo: ''
  });
  const [billItems, setBillItems] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/inventory')
      .then((res) => res.json())
      .then((data) => setInventory(data));
  }, []);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handlePhotoUpload = (e: any) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, vehicle_photo: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAddItem = (item: any) => {
    const existing = billItems.find((b) => b.item_id === item.id);
    if (existing) {
      setBillItems(
        billItems.map((b) =>
          b.item_id === item.id ? { ...b, quantity: b.quantity + 1 } : b
        )
      );
    } else {
      setBillItems([
        ...billItems,
        { item_id: item.id, part_name: item.part_name, price: item.price, quantity: 1, max_quantity: item.total_quantity },
      ]);
    }
  };

  const handleRemoveItem = (itemId: number) => {
    setBillItems(billItems.filter((b) => b.item_id !== itemId));
  };

  const handleQuantityChange = (itemId: number, quantity: number) => {
    setBillItems(
      billItems.map((b) =>
        b.item_id === itemId ? { ...b, quantity: Math.max(1, Math.min(quantity, b.max_quantity)) } : b
      )
    );
  };

  const handleSaveBill = async () => {
    if (!formData.customer_name) {
      alert('Please enter a customer name.');
      return;
    }

    const res = await fetch('/api/bills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formData,
        items: billItems,
      }),
    });

    if (res.ok) {
      alert('Job Card created successfully!');
      setFormData({
        customer_name: '', customer_address: '', customer_mobile: '',
        motor_no: '', chassis_no: '', service_date: new Date().toISOString().split('T')[0],
        initial_observation: '', missing_damaged_parts: '', technician_name: '',
        labour_charges: 0, vehicle_photo: ''
      });
      setBillItems([]);
      fetch('/api/inventory')
        .then((res) => res.json())
        .then((data) => setInventory(data));
    } else {
      alert('Failed to create Job Card.');
    }
  };

  const partsTotal = billItems.reduce((sum, item) => sum + item.quantity * item.price, 0);
  const totalAmount = partsTotal + (Number(formData.labour_charges) || 0);

  const filteredInventory = inventory.filter(
    (item) =>
      item.total_quantity > 0 &&
      (item.part_name.toLowerCase().includes(search.toLowerCase()) ||
        item.part_description.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
      {/* Left side: Inventory Selection */}
      <div className="lg:col-span-4 bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 flex flex-col h-[calc(100vh-8rem)]">
        <h2 className="text-xl font-bold mb-4">Select Parts</h2>
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
          <input
            type="text"
            placeholder="Search inventory..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>
        <div className="flex-1 overflow-y-auto pr-2">
          <div className="space-y-3">
            {filteredInventory.map((item) => (
              <div
                key={item.id}
                className="p-4 border border-zinc-200 rounded-xl flex justify-between items-center hover:border-indigo-300 transition"
              >
                <div>
                  <p className="font-medium text-zinc-900">{item.part_name}</p>
                  <p className="text-sm text-zinc-500">
                    Stock: {item.total_quantity} | Price: ${item.price.toFixed(2)}
                  </p>
                </div>
                <button
                  onClick={() => handleAddItem(item)}
                  className="p-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition"
                >
                  <Plus size={20} />
                </button>
              </div>
            ))}
            {filteredInventory.length === 0 && (
              <div className="text-center text-zinc-500 py-8">No items found in stock.</div>
            )}
          </div>
        </div>
      </div>

      {/* Right side: Job Card Form */}
      <div className="lg:col-span-8 bg-white p-6 rounded-2xl shadow-sm border border-zinc-200 flex flex-col h-[calc(100vh-8rem)]">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Job Card & Billing</h2>
        </div>

        <div className="flex-1 overflow-y-auto pr-4 space-y-6">
          {/* Customer & Vehicle Info */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Customer Name *</label>
              <input type="text" name="customer_name" value={formData.customer_name} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Mobile No.</label>
              <input type="text" name="customer_mobile" value={formData.customer_mobile} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-zinc-700 mb-1">Address</label>
              <input type="text" name="customer_address" value={formData.customer_address} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Motor No.</label>
              <input type="text" name="motor_no" value={formData.motor_no} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Chassis No.</label>
              <input type="text" name="chassis_no" value={formData.chassis_no} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>

          {/* Service Details */}
          <div className="grid grid-cols-2 gap-4 border-t border-zinc-200 pt-6">
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Service Date</label>
              <input type="date" name="service_date" value={formData.service_date} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 mb-1">Technician Name</label>
              <input type="text" name="technician_name" value={formData.technician_name} onChange={handleChange} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500" />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-zinc-700 mb-1">Initial Observation</label>
              <textarea name="initial_observation" value={formData.initial_observation} onChange={handleChange} rows={2} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"></textarea>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-zinc-700 mb-1">Missing/Damaged/Scratched Parts</label>
              <textarea name="missing_damaged_parts" value={formData.missing_damaged_parts} onChange={handleChange} rows={2} className="w-full border border-zinc-300 rounded-lg p-2 focus:ring-2 focus:ring-indigo-500"></textarea>
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-zinc-700 mb-1">Vehicle Photo</label>
              <div className="flex items-center gap-4">
                <label className="flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-lg cursor-pointer transition">
                  <Camera size={20} />
                  <span>Upload Photo</span>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                {formData.vehicle_photo && (
                  <span className="text-sm text-emerald-600 font-medium">Photo attached</span>
                )}
              </div>
            </div>
          </div>

          {/* Parts & Billing */}
          <div className="border-t border-zinc-200 pt-6">
            <h3 className="text-lg font-medium mb-4">Parts Used</h3>
            <table className="w-full text-left border-collapse mb-4">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 text-sm uppercase tracking-wider">
                  <th className="pb-2 font-medium">Item</th>
                  <th className="pb-2 font-medium text-center">Qty</th>
                  <th className="pb-2 font-medium text-right">Price</th>
                  <th className="pb-2 font-medium text-right">Total</th>
                  <th className="pb-2 font-medium text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {billItems.map((item) => (
                  <tr key={item.item_id}>
                    <td className="py-2 font-medium text-zinc-900">{item.part_name}</td>
                    <td className="py-2 text-center">
                      <input
                        type="number"
                        min="1"
                        max={item.max_quantity}
                        value={item.quantity}
                        onChange={(e) => handleQuantityChange(item.item_id, parseInt(e.target.value) || 1)}
                        className="w-16 border border-zinc-300 rounded-md p-1 text-center"
                      />
                    </td>
                    <td className="py-2 text-right text-zinc-600">${item.price.toFixed(2)}</td>
                    <td className="py-2 text-right font-medium text-zinc-900">
                      ${(item.quantity * item.price).toFixed(2)}
                    </td>
                    <td className="py-2 text-center">
                      <button onClick={() => handleRemoveItem(item.item_id)} className="text-red-500 hover:text-red-700 p-1">
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {billItems.length === 0 && (
              <div className="text-center text-zinc-500 py-4 mb-4 bg-zinc-50 rounded-lg">No parts added yet.</div>
            )}

            <div className="flex justify-end items-center gap-4 mb-4">
              <label className="text-sm font-medium text-zinc-700">Labour Charges ($)</label>
              <input type="number" name="labour_charges" value={formData.labour_charges} onChange={handleChange} className="w-32 border border-zinc-300 rounded-lg p-2 text-right focus:ring-2 focus:ring-indigo-500" />
            </div>
          </div>
        </div>

        <div className="border-t border-zinc-200 pt-4 mt-4">
          <div className="flex justify-between items-center mb-6">
            <span className="text-lg font-medium text-zinc-600">Total Amount</span>
            <span className="text-3xl font-bold text-indigo-600">${totalAmount.toFixed(2)}</span>
          </div>
          <button
            onClick={handleSaveBill}
            disabled={!formData.customer_name}
            className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium flex justify-center items-center gap-2 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition"
          >
            <Save size={20} /> Save Job Card & Bill
          </button>
        </div>
      </div>
    </div>
  );
}
