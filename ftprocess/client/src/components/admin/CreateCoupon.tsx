// src/pages/admin/CreateCoupon.tsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { adminApi } from '../../api/adminApi';
import Sidebar from '../../components/admin/Sidebar';
import toast from 'react-hot-toast';

interface CouponForm {
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: string;
  minOrderAmount: string;
  maxDiscount: string;
  startDate: string;
  endDate: string;
  usageLimit: string;
  perUserLimit: string;
  isActive: boolean;
}

export default function CreateCoupon() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(false);
  const [form, setForm] = useState<CouponForm>({
    code: '',
    discountType: 'percentage',
    discountValue: '',
    minOrderAmount: '0',
    maxDiscount: '',
    startDate: '',
    endDate: '',
    usageLimit: '',
    perUserLimit: '1',
    isActive: true,
  });

  useEffect(() => {
    if (id) {
      fetchCoupon();
    }
  }, [id]);

  // ✅ Fixed: Guard for undefined id
  const fetchCoupon = async () => {
    if (!id) {
      toast.error('Invalid coupon ID');
      navigate('/admin/coupons');
      return;
    }
    setFetching(true);
    try {
      const res = await adminApi.getCouponById(id);
      // ✅ Handle both { data: ... } and direct response
      const data = res?.data || res;
      if (!data) throw new Error('No data received');

      setForm({
        code: data.code || '',
        discountType: data.discountType || 'percentage',
        discountValue: data.discountValue?.toString() || '',
        minOrderAmount: data.minOrderAmount?.toString() || '0',
        maxDiscount: data.maxDiscount?.toString() || '',
        startDate: data.startDate ? new Date(data.startDate).toISOString().split('T')[0] : '',
        endDate: data.endDate ? new Date(data.endDate).toISOString().split('T')[0] : '',
        usageLimit: data.usageLimit?.toString() || '',
        perUserLimit: data.perUserLimit?.toString() || '1',
        isActive: data.isActive !== undefined ? data.isActive : true,
      });
    } catch (error: any) {
      console.error('Fetch coupon error:', error);
      toast.error(error?.message || 'Failed to load coupon');
      navigate('/admin/coupons');
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.code || !form.discountValue || !form.startDate || !form.endDate) {
      toast.error('Please fill all required fields');
      return;
    }

    if (new Date(form.startDate) >= new Date(form.endDate)) {
      toast.error('End date must be after start date');
      return;
    }

    const discountNum = Number(form.discountValue);
    if (form.discountType === 'percentage' && discountNum > 100) {
      toast.error('Percentage discount cannot exceed 100%');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        code: form.code.toUpperCase(),
        discountType: form.discountType,
        discountValue: discountNum,
        minOrderAmount: Number(form.minOrderAmount) || 0,
        maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
        startDate: form.startDate,
        endDate: form.endDate,
        usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
        perUserLimit: Number(form.perUserLimit) || 1,
        isActive: form.isActive,
        applicableCategories: [],
        applicableProducts: [],
      };

      if (id) {
        await adminApi.updateCoupon(id, payload);
        toast.success('Coupon updated successfully!');
      } else {
        await adminApi.createCoupon(payload);
        toast.success('Coupon created successfully!');
      }
      navigate('/admin/coupons');
    } catch (error: any) {
      console.error('Submit error:', error);
      toast.error(error?.response?.data?.message || error?.message || 'Operation failed');
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className="flex-1 ml-64 p-6 flex items-center justify-center">
          <div className="text-center text-gray-500">Loading coupon...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 ml-64 p-6">
        <div className="max-w-3xl mx-auto bg-white rounded-xl shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            {id ? 'Edit Coupon' : 'Create Coupon'}
          </h1>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Coupon Code *</label>
                <input
                  type="text"
                  name="code"
                  value={form.code}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., SAVE20"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Discount Type</label>
                <select
                  name="discountType"
                  value={form.discountType}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Discount Value *</label>
                <input
                  type="number"
                  name="discountValue"
                  value={form.discountValue}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder={form.discountType === 'percentage' ? 'e.g., 20' : 'e.g., 200'}
                  required
                  min="0"
                  step="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Minimum Order Amount</label>
                <input
                  type="number"
                  name="minOrderAmount"
                  value={form.minOrderAmount}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., 500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Max Discount (for %)</label>
                <input
                  type="number"
                  name="maxDiscount"
                  value={form.maxDiscount}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="e.g., 500"
                  min="0"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Per User Limit</label>
                <input
                  type="number"
                  name="perUserLimit"
                  value={form.perUserLimit}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  min="1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Total Usage Limit</label>
                <input
                  type="number"
                  name="usageLimit"
                  value={form.usageLimit}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  placeholder="Leave blank for unlimited"
                  min="1"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Start Date *</label>
                <input
                  type="date"
                  name="startDate"
                  value={form.startDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">End Date *</label>
                <input
                  type="date"
                  name="endDate"
                  value={form.endDate}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
                  required
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isActive"
                checked={form.isActive}
                onChange={handleChange}
                className="w-4 h-4 text-orange-500 rounded"
              />
              <label className="text-sm text-gray-700 font-medium">Active</label>
            </div>
            <div className="flex gap-3 pt-4 border-t">
              <button
                type="submit"
                disabled={loading}
                className="bg-orange-500 text-white px-6 py-2 rounded-lg hover:bg-orange-600 transition disabled:opacity-50 font-medium"
              >
                {loading ? 'Saving...' : id ? 'Update Coupon' : 'Create Coupon'}
              </button>
              <button
                type="button"
                onClick={() => navigate('/admin/coupons')}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}