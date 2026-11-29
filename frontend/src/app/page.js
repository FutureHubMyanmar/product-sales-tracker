'use client';

import { useState, useEffect } from 'react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const DEFAULT_CATEGORIES = ['CCTV', 'NVR / DVR', 'Router / Switch', 'Hard Disk', 'Access Control', 'Other'];

export default function ProductManagementPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [loading, setLoading] = useState(true);

  // Add New Product State
  const [newCategory, setNewCategory] = useState('CCTV');
  const [newCode, setNewCode] = useState('');
  const [newName, setNewName] = useState('');
  const [newRemark, setNewRemark] = useState('');

  // Search & Filter State
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');

  // Checkbox Selection State
  const [selectedIds, setSelectedIds] = useState([]);

  // Edit / Update Modal State
  const [editingItem, setEditingItem] = useState(null);
  const [editCategory, setEditCategory] = useState('CCTV');
  const [editName, setEditName] = useState('');
  const [editStatus, setEditStatus] = useState('AVAILABLE');
  const [editCustomer, setEditCustomer] = useState('');
  const [editRemark, setEditRemark] = useState('');

  // Fetch Categories (merge defaults + DB categories)
  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_URL}/categories`);
      const data = await res.json();
      if (Array.isArray(data)) {
        const merged = Array.from(new Set([...DEFAULT_CATEGORIES, ...data]));
        setCategories(merged);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  // Fetch Products
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (filterCategory !== 'ALL') params.append('category', filterCategory);
      if (filterStatus !== 'ALL') params.append('status', filterStatus);

      const res = await fetch(`${API_URL}/products?${params.toString()}`);
      const data = await res.json();
      setProducts(Array.isArray(data) ? data : []);
      setSelectedIds([]);
    } catch (error) {
      console.error('Error fetching products:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [filterCategory, filterStatus]);

  // Add Product Handler
  const handleAddProduct = async (e) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    try {
      const res = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: newCategory.trim() || 'CCTV',
          product_code: newCode,
          product_name: newName,
          remark: newRemark,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || 'Error adding product');
        return;
      }
      setNewCode('');
      setNewName('');
      setNewRemark('');
      fetchCategories();
      fetchProducts();
    } catch (err) {
      alert('Server ချိတ်ဆက်မှု မအောင်မြင်ပါ');
    }
  };

  // Open Update Modal
  const openEditModal = (item) => {
    setEditingItem(item);
    setEditCategory(item.category || 'CCTV');
    setEditName(item.product_name || '');
    setEditStatus(item.status);
    setEditCustomer(item.customer_name || '');
    setEditRemark(item.remark || '');
  };

  // Save Update Handler
  const handleUpdateProduct = async (e) => {
    e.preventDefault();
    if (editStatus === 'SOLD' && !editCustomer.trim()) {
      alert('ရောင်းပြီး (Sold) ဖြစ်ပါက Customer Name ထည့်သွင်းပေးပါ');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/products/${editingItem.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: editCategory.trim() || 'CCTV',
          product_name: editName,
          status: editStatus,
          customer_name: editStatus === 'SOLD' ? editCustomer : '',
          remark: editRemark,
        }),
      });
      if (res.ok) {
        setEditingItem(null);
        fetchCategories();
        fetchProducts();
      }
    } catch (err) {
      alert('Update လုပ်ရာတွင် အမှားဖြစ်ပွားပါသည်');
    }
  };

  // Delete Handler
  const handleDelete = async (id, code) => {
    if (!confirm(`"${code}" ကို ဖျက်ရန် သေချာပါသလား?`)) return;
    await fetch(`${API_URL}/products/${id}`, { method: 'DELETE' });
    fetchCategories();
    fetchProducts();
  };

  // Checkbox Select Single & Select All
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedIds(products.map((item) => item.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Trigger Print
  const handlePrint = () => {
    if (selectedIds.length === 0) {
      alert('Print ထုတ်ရန် အနည်းဆုံး ၁ ခု Select မှတ်ပေးပါ');
      return;
    }
    window.print();
  };

  // Summary Counts
  const totalCount = products.length;
  const soldCount = products.filter((c) => c.status === 'SOLD').length;
  const availableCount = products.filter((c) => c.status === 'AVAILABLE').length;
  const selectedItems = products.filter((c) => selectedIds.includes(c.id));

  return (
    <div className="min-h-screen bg-[#F6FAFD] p-6 text-slate-800">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Product Inventory & Sales Management</h1>
            <p className="text-sm text-slate-500">CCTV နှင့် အခြားပစ္စည်းအမျိုးမျိုး ရောင်းချမှု၊ Customer စာရင်းနှင့် Print ထုတ်ခြင်း</p>
          </div>
          {selectedIds.length > 0 && (
            <button
              onClick={handlePrint}
              className="mt-3 md:mt-0 bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2.5 rounded-lg shadow transition"
            >
              🖨️ Print Selected ({selectedIds.length} items)
            </button>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">စုစုပေါင်း (Total Items)</p>
            <p className="text-2xl font-bold text-slate-800 mt-1">{totalCount}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-emerald-600">မရောင်းရသေး (Available / Not Sold)</p>
            <p className="text-2xl font-bold text-emerald-600 mt-1">{availableCount}</p>
          </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-rose-600">ရောင်းပြီး (Sold)</p>
            <p className="text-2xl font-bold text-rose-600 mt-1">{soldCount}</p>
          </div>
        </div>

        {/* Add New Product Form */}
        <form
          onSubmit={handleAddProduct}
          className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-6 grid grid-cols-1 md:grid-cols-5 gap-3"
        >
          {/* Category Input with Datalist (Select existing OR type any new product type) */}
          <div>
            <input
              list="category-options"
              type="text"
              placeholder="Category (ဥပမာ - CCTV, Router)"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
            <datalist id="category-options">
              {categories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>

          <input
            type="text"
            placeholder="Code No / Serial No *"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />

          <input
            type="text"
            placeholder="Product Name / Model (Optional)"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <input
            type="text"
            placeholder="Remark (မှတ်ချက် - Optional)"
            value={newRemark}
            onChange={(e) => setNewRemark(e.target.value)}
            className="border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />

          <button
            type="submit"
            className="bg-blue-900 hover:bg-blue-800 text-white font-medium px-5 py-2 rounded-lg transition"
          >
            + Add Product
          </button>
        </form>

        {/* Search & Filter Controls */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm mb-4 flex flex-col lg:flex-row gap-3 justify-between">
          <div className="flex flex-col sm:flex-row gap-2 flex-1">
            <input
              type="text"
              placeholder="Code No, Model သို့မဟုတ် Customer Name ရှာရန်..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchProducts()}
              className="border border-slate-300 rounded-lg px-4 py-2 w-full max-w-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">All Categories (အားလုံး)</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            <button
              onClick={fetchProducts}
              className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700"
            >
              Search
            </button>
          </div>

          <div className="flex gap-2">
            {['ALL', 'AVAILABLE', 'SOLD'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-4 py-2 rounded-lg text-sm font-medium border ${
                  filterStatus === st
                    ? 'bg-blue-900 text-white border-blue-900'
                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                }`}
              >
                {st === 'ALL' ? 'All' : st === 'AVAILABLE' ? 'Not Sold' : 'Sold'}
              </button>
            ))}
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900 text-white text-sm">
                <th className="p-3.5 w-12 text-center">
                  <input
                    type="checkbox"
                    checked={products.length > 0 && selectedIds.length === products.length}
                    onChange={handleSelectAll}
                    className="w-4 h-4 cursor-pointer"
                  />
                </th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Code No</th>
                <th className="p-3.5">Product / Model</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5">Customer Name</th>
                <th className="p-3.5">Remark</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {loading ? (
                <tr>
                  <td colSpan="8" className="p-6 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan="8" className="p-6 text-center text-slate-500">
                    စာရင်းမရှိသေးပါ
                  </td>
                </tr>
              ) : (
                products.map((item) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-slate-50 ${
                      selectedIds.includes(item.id) ? 'bg-blue-50/60' : ''
                    }`}
                  >
                    <td className="p-3.5 text-center">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(item.id)}
                        onChange={() => handleSelectOne(item.id)}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 rounded-md text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-3.5 font-semibold text-slate-900">{item.product_code}</td>
                    <td className="p-3.5 text-slate-700">{item.product_name || '-'}</td>
                    <td className="p-3.5">
                      {item.status === 'SOLD' ? (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-700">
                          ရောင်းပြီး (Sold)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                          မရောင်းရသေး (Not Sold)
                        </span>
                      )}
                    </td>
                    <td className="p-3.5 text-slate-700">{item.customer_name || '-'}</td>
                    <td className="p-3.5 text-slate-600">{item.remark || '-'}</td>
                    <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        onClick={() => openEditModal(item)}
                        className="bg-amber-500 hover:bg-amber-600 text-white px-3 py-1.5 rounded-md text-xs font-medium"
                      >
                        Update
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.product_code)}
                        className="bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-md text-xs font-medium"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Status / Category / Customer / Remark Modal */}
      {editingItem && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-xl">
            <h2 className="text-lg font-bold text-slate-900 mb-4">
              Update Item: <span className="text-blue-800">{editingItem.product_code}</span>
            </h2>
            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Product Category (ပစ္စည်းအမျိုးအစား)
                </label>
                <input
                  list="edit-category-options"
                  type="text"
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <datalist id="edit-category-options">
                  {categories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Product Name / Model
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="ဥပမာ - Hikvision 2MP / TP-Link Archer"
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  အခြေအနေ (Sale Status)
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="AVAILABLE">မရောင်းရသေး (Not Sold)</option>
                  <option value="SOLD">ရောင်းလိုက်ပြီ (Sold)</option>
                </select>
              </div>

              {editStatus === 'SOLD' && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={editCustomer}
                    onChange={(e) => setEditCustomer(e.target.value)}
                    placeholder="ဝယ်ယူသူ နာမည်ရိုက်ထည့်ပါ"
                    className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Remark (မှတ်ချက်)
                </label>
                <textarea
                  rows="3"
                  value={editRemark}
                  onChange={(e) => setEditRemark(e.target.value)}
                  placeholder="မှတ်ချက်ထည့်ရန်..."
                  className="w-full border border-slate-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-lg bg-blue-900 text-white hover:bg-blue-800 font-medium"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Hidden Printable Area (Shows only when printing selected items) */}
      <div id="printable-area" className="hidden print:block">
        <div className="mb-4 border-b pb-2 flex justify-between items-center">
          <div>
            <h2 className="text-xl font-bold">Product Sales & Inventory Report</h2>
            <p className="text-xs text-slate-500">Printed Date: {new Date().toLocaleString()}</p>
          </div>
          <p className="text-sm font-semibold">Total Selected: {selectedItems.length}</p>
        </div>

        <table className="w-full border-collapse border border-slate-400 text-sm">
          <thead>
            <tr className="bg-slate-200">
              <th className="border border-slate-400 p-2 text-left">No.</th>
              <th className="border border-slate-400 p-2 text-left">Category</th>
              <th className="border border-slate-400 p-2 text-left">Code No</th>
              <th className="border border-slate-400 p-2 text-left">Product / Model</th>
              <th className="border border-slate-400 p-2 text-left">Status</th>
              <th className="border border-slate-400 p-2 text-left">Customer Name</th>
              <th className="border border-slate-400 p-2 text-left">Remark</th>
            </tr>
          </thead>
          <tbody>
            {selectedItems.map((item, idx) => (
              <tr key={item.id}>
                <td className="border border-slate-400 p-2">{idx + 1}</td>
                <td className="border border-slate-400 p-2">{item.category}</td>
                <td className="border border-slate-400 p-2 font-semibold">{item.product_code}</td>
                <td className="border border-slate-400 p-2">{item.product_name || '-'}</td>
                <td className="border border-slate-400 p-2">
                  {item.status === 'SOLD' ? 'Sold (ရောင်းပြီး)' : 'Not Sold (မရောင်းရသေး)'}
                </td>
                <td className="border border-slate-400 p-2">{item.customer_name || '-'}</td>
                <td className="border border-slate-400 p-2">{item.remark || '-'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
