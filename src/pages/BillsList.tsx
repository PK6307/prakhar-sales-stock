import React, { useState, useEffect } from 'react';
import { ChevronRight, User, Calendar, X, Printer, Wrench, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

export default function BillsList() {
  const [bills, setBills] = useState<any[]>([]);
  const [selectedBill, setSelectedBill] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    fetchBills();
  }, []);

  const fetchBills = async () => {
    const res = await fetch('/api/bills');
    const data = await res.json();
    setBills(data);
  };

  const fetchBillDetails = async (id: number) => {
    const res = await fetch(`/api/bills/${id}`);
    const data = await res.json();
    setSelectedBill(data);
    setIsModalOpen(true);
  };

  const handleDeleteBill = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this job card? This will restore the inventory quantities.')) {
      const res = await fetch(`/api/bills/${id}`, { method: 'DELETE' });
      if (res.ok) {
        fetchBills();
        if (selectedBill?.id === id) {
          setIsModalOpen(false);
          setSelectedBill(null);
        }
      } else {
        alert('Failed to delete job card.');
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">Job Cards & Billing History</h1>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-zinc-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 text-sm uppercase tracking-wider">
                <th className="p-4 font-medium">Job ID</th>
                <th className="p-4 font-medium">Date</th>
                <th className="p-4 font-medium">Customer</th>
                <th className="p-4 font-medium">Vehicle</th>
                <th className="p-4 font-medium text-right">Total Amount</th>
                <th className="p-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {bills.map((bill) => (
                <tr key={bill.id} className="hover:bg-zinc-50 transition cursor-pointer" onClick={() => fetchBillDetails(bill.id)}>
                  <td className="p-4 font-medium text-zinc-900">#{bill.id}</td>
                  <td className="p-4 text-zinc-600">
                    {format(new Date(bill.date), 'MMM dd, yyyy HH:mm')}
                  </td>
                  <td className="p-4 text-zinc-900 font-medium">{bill.customer_name}</td>
                  <td className="p-4 text-zinc-600">{bill.motor_no || bill.chassis_no || 'N/A'}</td>
                  <td className="p-4 text-right font-bold text-indigo-600">
                    ₹{bill.total_amount.toFixed(2)}
                  </td>
                  <td className="p-4 text-right flex justify-end items-center gap-2">
                    <button 
                      onClick={(e) => handleDeleteBill(e, bill.id)}
                      className="p-2 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete Job Card"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button className="p-2 text-zinc-400 hover:text-indigo-600 transition">
                      <ChevronRight size={20} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {bills.length === 0 && (
            <div className="p-12 text-center text-zinc-500">
              No job cards found. Start from the Create Bill page.
            </div>
          )}
        </div>
      </div>

      {isModalOpen && selectedBill && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 print:p-0 print:bg-white print:relative print:inset-auto">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto print:shadow-none print:max-w-none print:max-h-none print:rounded-none">
            <div className="p-6 border-b border-zinc-200 flex justify-between items-center bg-zinc-50 print:hidden">
              <div>
                <h2 className="text-xl font-bold">Job Card Details</h2>
                <p className="text-sm text-zinc-500">Invoice #{selectedBill.id}</p>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={handlePrint} className="flex items-center gap-2 bg-indigo-600 text-white px-4 py-2 rounded-lg font-medium hover:bg-indigo-700 transition">
                  <Printer size={18} /> Print
                </button>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-zinc-200 rounded-full transition">
                  <X size={20} />
                </button>
              </div>
            </div>
            
            {/* Printable Area */}
            <div className="p-8 print:p-0">
              <div className="text-center mb-8 border-b border-zinc-200 pb-6">
                <h1 className="text-3xl font-bold uppercase tracking-wider">Job Card & Invoice</h1>
                <p className="text-zinc-500 mt-1">Invoice #{selectedBill.id} | Date: {format(new Date(selectedBill.date), 'PPP')}</p>
              </div>

              <div className="grid grid-cols-2 gap-8 mb-8">
                {/* Customer Details */}
                <div className="border border-zinc-200 rounded-xl p-4">
                  <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <User size={16} /> Customer Details
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium text-zinc-700">Name:</span> {selectedBill.customer_name}</p>
                    <p><span className="font-medium text-zinc-700">Mobile:</span> {selectedBill.customer_mobile || 'N/A'}</p>
                    <p><span className="font-medium text-zinc-700">Address:</span> {selectedBill.customer_address || 'N/A'}</p>
                  </div>
                </div>

                {/* Vehicle Details */}
                <div className="border border-zinc-200 rounded-xl p-4">
                  <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Wrench size={16} /> Vehicle Details
                  </h3>
                  <div className="space-y-2 text-sm">
                    <p><span className="font-medium text-zinc-700">Motor No:</span> {selectedBill.motor_no || 'N/A'}</p>
                    <p><span className="font-medium text-zinc-700">Chassis No:</span> {selectedBill.chassis_no || 'N/A'}</p>
                    <p><span className="font-medium text-zinc-700">Service Date:</span> {selectedBill.service_date ? format(new Date(selectedBill.service_date), 'PPP') : 'N/A'}</p>
                    <p><span className="font-medium text-zinc-700">Technician:</span> {selectedBill.technician_name || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {/* Observations */}
              <div className="border border-zinc-200 rounded-xl p-4 mb-8">
                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4">Observations</h3>
                <div className="grid grid-cols-2 gap-6 text-sm">
                  <div>
                    <p className="font-medium text-zinc-700 mb-1">Initial Observation:</p>
                    <p className="text-zinc-600 bg-zinc-50 p-3 rounded-lg min-h-[60px]">{selectedBill.initial_observation || 'None'}</p>
                  </div>
                  <div>
                    <p className="font-medium text-zinc-700 mb-1">Missing/Damaged Parts:</p>
                    <p className="text-zinc-600 bg-zinc-50 p-3 rounded-lg min-h-[60px]">{selectedBill.missing_damaged_parts || 'None'}</p>
                  </div>
                </div>
              </div>

              {/* Photo */}
              {selectedBill.vehicle_photo && (
                <div className="mb-8 border border-zinc-200 rounded-xl p-4 page-break-inside-avoid">
                  <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4">Vehicle Photo</h3>
                  <img src={selectedBill.vehicle_photo} alt="Vehicle" className="max-h-64 rounded-lg object-contain" />
                </div>
              )}

              {/* Parts & Billing Table */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-zinc-500 uppercase tracking-wider mb-4">Parts & Labour</h3>
                <table className="w-full border border-zinc-200 rounded-xl overflow-hidden">
                  <thead className="bg-zinc-50">
                    <tr className="text-left text-xs text-zinc-500 uppercase font-bold tracking-wider border-b border-zinc-200">
                      <th className="p-3">Item</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Price</th>
                      <th className="p-3 text-right">Total</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {selectedBill.items.map((item: any) => (
                      <tr key={item.id}>
                        <td className="p-3 font-medium text-sm">{item.part_name}</td>
                        <td className="p-3 text-center text-sm">{item.quantity}</td>
                        <td className="p-3 text-right text-sm">₹{item.price.toFixed(2)}</td>
                        <td className="p-3 text-right font-medium text-sm">₹{(item.quantity * item.price).toFixed(2)}</td>
                      </tr>
                    ))}
                    {selectedBill.items.length === 0 && (
                      <tr>
                        <td colSpan={4} className="p-4 text-center text-zinc-500 text-sm">No parts used.</td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="flex justify-end mb-12">
                <div className="w-64 space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-600">Parts Total:</span>
                    <span className="font-medium">₹{(selectedBill.total_amount - (selectedBill.labour_charges || 0)).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-zinc-600">Labour Charges:</span>
                    <span className="font-medium">₹{(selectedBill.labour_charges || 0).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between border-t border-zinc-200 pt-3">
                    <span className="font-bold">Grand Total:</span>
                    <span className="font-bold text-lg">₹{selectedBill.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Signatures */}
              <div className="grid grid-cols-2 gap-8 mt-16 pt-8 border-t border-zinc-200 page-break-inside-avoid">
                <div className="text-center">
                  <div className="w-48 h-px bg-zinc-300 mx-auto mb-2"></div>
                  <p className="text-sm font-medium text-zinc-600">Customer Signature</p>
                </div>
                <div className="text-center">
                  <div className="w-48 h-px bg-zinc-300 mx-auto mb-2"></div>
                  <p className="text-sm font-medium text-zinc-600">Authorized Signatory</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
