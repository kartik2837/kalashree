import React, { useState, useEffect, useMemo, useCallback } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import { adminApi } from '../../api/adminApi';
import {
  FiPackage,
  FiShoppingCart,
  FiUsers,
  FiDollarSign,
  FiTrendingUp,
  FiRefreshCw,
  FiBarChart2,
  FiPieChart,
  FiPlusCircle,
  FiEye,
  FiUserPlus,
  FiChevronRight,
  FiAlertCircle,
  FiLayers,
  FiCheckCircle,
  FiClock,
} from 'react-icons/fi';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from 'recharts';

interface OrderSummaryItem {
  _id: string;
  totalAmount?: number;
  orderStatus?: string;
  createdAt?: string;
  user?: {
    name?: string;
    fullName?: string;
    email?: string;
  };
  shippingAddress?: {
    fullName?: string;
    name?: string;
  };
}

interface UserSummaryItem {
  _id: string;
  name?: string;
  fullName?: string;
  email?: string;
  isActive?: boolean;
  role?: string;
  createdAt?: string;
}

interface TrendPoint {
  label: string;
  revenue: number;
  orders?: number;
}

interface ProductSalesPoint {
  name: string;
  sales: number;
  revenue?: number;
}

interface DashboardStats {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalAdmins: number;
  totalRevenue: number;
  totalCategories: number;
  activeProducts: number;
  activeUsers: number;
  averageOrderValue: number;
  pendingOrders: number;
  processingOrders: number;
  shippedOrders: number;
  deliveredOrders: number;
  recentOrders: OrderSummaryItem[];
  recentUsers: UserSummaryItem[];
  revenueTrend: TrendPoint[];
  topProducts: ProductSalesPoint[];
}

const STATUS_COLORS: Record<string, string> = {
  Pending: '#F59E0B',
  Processing: '#3B82F6',
  Shipped: '#8B5CF6',
  Delivered: '#10B981',
  Cancelled: '#EF4444',
};

const FALLBACK_COLORS = ['#F97316', '#3B82F6', '#8B5CF6', '#10B981', '#F59E0B', '#EF4444'];

function normalizeTrend(raw: any): TrendPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => ({
      label: String(
        item?.label ?? item?.name ?? item?.date ?? item?._id ?? `Day ${idx + 1}`
      ),
      revenue: Number(item?.revenue ?? item?.totalRevenue ?? item?.amount ?? item?.value ?? 0) || 0,
      orders: Number(item?.orders ?? item?.count ?? 0) || 0,
    }))
    .filter((pt) => pt.label.trim().length > 0);
}

function normalizeTopProducts(raw: any): ProductSalesPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item, idx) => ({
      name: String(item?.name ?? item?.title ?? item?.productName ?? `Item ${idx + 1}`),
      sales: Number(item?.sales ?? item?.unitsSold ?? item?.quantity ?? item?.count ?? 0) || 0,
      revenue: Number(item?.revenue ?? item?.totalAmount ?? 0) || 0,
    }))
    .filter((p) => p.sales > 0 || p.revenue > 0);
}

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const clockTimer = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(clockTimer);
  }, []);

  const greeting = useMemo(() => {
    const hour = now.getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  }, [now]);

  const fetchStats = useCallback(async (isManualRefresh = false) => {
    try {
      if (isManualRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }
      setError(null);

      const data = await adminApi.getStats();
      const totalOrders = Number(data?.totalOrders ?? 0) || 0;
      const totalRevenue = Number(data?.totalRevenue ?? 0) || 0;
      const computedAvgOrder =
        Number(data?.averageOrderValue ?? 0) ||
        (totalOrders > 0 ? Math.round(totalRevenue / totalOrders) : 0);

      const rawTrend =
        data?.revenueTrend ?? data?.dailyRevenue ?? data?.salesTrend ?? data?.chartData ?? [];
      const rawTopProducts =
        data?.topProducts ?? data?.topSellingProducts ?? data?.bestSellers ?? [];

      setStats({
        totalProducts: Number(data?.totalProducts ?? 0) || 0,
        totalOrders,
        totalUsers: Number(data?.totalUsers ?? 0) || 0,
        totalAdmins: Number(data?.totalAdmins ?? 0) || 0,
        totalRevenue,
        totalCategories: Number(data?.totalCategories ?? 0) || 0,
        activeProducts: Number(data?.activeProducts ?? data?.totalProducts ?? 0) || 0,
        activeUsers: Number(data?.activeUsers ?? data?.totalUsers ?? 0) || 0,
        averageOrderValue: computedAvgOrder,
        pendingOrders: Number(data?.pendingOrders ?? 0) || 0,
        processingOrders: Number(data?.processingOrders ?? 0) || 0,
        shippedOrders: Number(data?.shippedOrders ?? 0) || 0,
        deliveredOrders: Number(data?.deliveredOrders ?? 0) || 0,
        recentOrders: Array.isArray(data?.recentOrders) ? data.recentOrders : [],
        recentUsers: Array.isArray(data?.recentUsers) ? data.recentUsers : [],
        revenueTrend: normalizeTrend(rawTrend),
        topProducts: normalizeTopProducts(rawTopProducts),
      });

      if (isManualRefresh) {
        toast.success('Dashboard metrics updated');
      }
    } catch (err: any) {
      const msg = err?.response?.data?.message || err?.message || 'Failed to load dashboard data';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchStats(false);
  }, [fetchStats]);

  const orderStatusData = useMemo(() => {
    if (!stats) return [];
    const items = [
      { name: 'Pending', value: stats.pendingOrders, color: STATUS_COLORS.Pending },
      { name: 'Processing', value: stats.processingOrders, color: STATUS_COLORS.Processing },
      { name: 'Shipped', value: stats.shippedOrders, color: STATUS_COLORS.Shipped },
      { name: 'Delivered', value: stats.deliveredOrders, color: STATUS_COLORS.Delivered },
    ];
    return items.map((entry, idx) => ({
      ...entry,
      color: entry.color || FALLBACK_COLORS[idx % FALLBACK_COLORS.length],
    }));
  }, [stats]);

  const activeOrderStatusTotal = useMemo(
    () => orderStatusData.reduce((sum, item) => sum + item.value, 0),
    [orderStatusData]
  );

  const statCards = useMemo(() => {
    if (!stats) return [];
    return [
      {
        title: 'Total Revenue',
        value: `₹${stats.totalRevenue.toLocaleString('en-IN')}`,
        subtext: `Avg order ₹${stats.averageOrderValue.toLocaleString('en-IN')}`,
        icon: FiDollarSign,
        iconWrap: 'bg-orange-100/80 text-orange-600',
        barClass: 'from-orange-500 to-amber-500',
        progressPct: stats.totalRevenue > 0 ? 82 : 12,
      },
      {
        title: 'Total Orders',
        value: stats.totalOrders.toLocaleString('en-IN'),
        subtext: `${stats.deliveredOrders} delivered • ${stats.pendingOrders} pending`,
        icon: FiShoppingCart,
        iconWrap: 'bg-sky-100/80 text-sky-600',
        barClass: 'from-sky-500 to-blue-600',
        progressPct: stats.totalOrders > 0 ? 74 : 12,
      },
      {
        title: 'Customers',
        value: stats.totalUsers.toLocaleString('en-IN'),
        subtext: `${stats.activeUsers} active accounts`,
        icon: FiUsers,
        iconWrap: 'bg-violet-100/80 text-violet-600',
        barClass: 'from-violet-500 to-purple-600',
        progressPct: stats.totalUsers > 0 ? 68 : 12,
      },
      {
        title: 'Catalog Products',
        value: stats.totalProducts.toLocaleString('en-IN'),
        subtext: `${stats.activeProducts} live across ${stats.totalCategories} categories`,
        icon: FiPackage,
        iconWrap: 'bg-emerald-100/80 text-emerald-600',
        barClass: 'from-emerald-500 to-teal-600',
        progressPct: stats.totalProducts > 0 ? 78 : 12,
      },
    ];
  }, [stats]);

  const getOrderStatusBadge = (status?: string) => {
    const normalized = (status || 'Pending').trim();
    switch (normalized.toLowerCase()) {
      case 'delivered':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'shipped':
        return 'bg-violet-50 text-violet-700 border-violet-200';
      case 'processing':
        return 'bg-sky-50 text-sky-700 border-sky-200';
      case 'cancelled':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-amber-50 text-amber-700 border-amber-200';
    }
  };

  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const formattedDate = now.toLocaleDateString('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-stone-800">
        <Sidebar />
        <main className="lg:ml-64 p-4 sm:p-6 lg:p-8 space-y-6">
          <div className="h-36 rounded-3xl bg-gradient-to-r from-orange-200/70 via-amber-100/70 to-orange-200/70 animate-pulse" />
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-32 rounded-2xl bg-white border border-stone-200/70 animate-pulse" />
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-80 rounded-2xl bg-white border border-stone-200/70 animate-pulse" />
            <div className="h-80 rounded-2xl bg-white border border-stone-200/70 animate-pulse" />
          </div>
        </main>
      </div>
    );
  }

  if (error && !stats) {
    return (
      <div className="min-h-screen bg-[#F8F7F4] text-stone-800">
        <Sidebar />
        <main className="lg:ml-64 p-6 flex items-center justify-center min-h-[80vh]">
          <div className="bg-white rounded-3xl shadow-sm border border-stone-200/80 p-8 max-w-md w-full text-center">
            <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center mx-auto mb-4">
              <FiAlertCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-stone-900 mb-2">Unable to Load Dashboard</h2>
            <p className="text-sm text-stone-500 mb-6">{error}</p>
            <button
              type="button"
              onClick={() => fetchStats(false)}
              className="inline-flex items-center justify-center gap-2 bg-stone-900 hover:bg-stone-800 text-white text-sm font-semibold px-6 py-2.5 rounded-xl transition cursor-pointer"
            >
              <FiRefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-stone-800">
      <Sidebar />

      <main className="lg:ml-64 p-4 sm:p-6 lg:p-8 max-w-[1600px]">
        {/* Top Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-stone-900 to-orange-950 text-white p-6 sm:p-8 mb-6 shadow-md border border-stone-800">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-orange-500/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 left-1/3 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />

          <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-5">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-orange-500/15 border border-orange-400/25 px-3 py-1 text-xs font-semibold text-orange-300">
                <FiBarChart2 className="w-3.5 h-3.5" />
                <span>{greeting} • Store Command Center</span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Kalashree Homz Admin
              </h1>

              <p className="text-xs sm:text-sm text-stone-300 max-w-xl">
                Real-time overview of orders, revenue, catalog inventory, and customer activity for your home linens storefront.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-stone-400">
                <span className="inline-flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg">
                  <FiClock className="w-3.5 h-3.5 text-orange-400" />
                  <span className="tabular-nums">{formattedTime}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg">
                  <span>{formattedDate}</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => fetchStats(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white transition cursor-pointer disabled:opacity-60"
              >
                <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>{refreshing ? 'Syncing...' : 'Refresh Data'}</span>
              </button>

              <Link
                to="/admin/products/new"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-sm transition"
              >
                <FiPlusCircle className="w-4 h-4" />
                <span>Add Product</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Primary KPI Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-6">
          {statCards.map((card) => {
            const IconComponent = card.icon;
            return (
              <div
                key={card.title}
                className="bg-white rounded-2xl border border-stone-200/80 p-5 shadow-2xs hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                      {card.title}
                    </p>
                    <p className="text-2xl sm:text-[26px] font-extrabold text-stone-900 mt-1.5 tabular-nums truncate">
                      {card.value}
                    </p>
                    <p className="text-xs text-stone-500 mt-1.5 line-clamp-1">{card.subtext}</p>
                  </div>
                  <div
                    className={`w-11 h-11 rounded-xl ${card.iconWrap} flex items-center justify-center flex-shrink-0`}
                  >
                    <IconComponent className="w-5 h-5" />
                  </div>
                </div>

                <div className="mt-4 h-1.5 w-full rounded-full bg-stone-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${card.barClass} transition-all duration-500`}
                    style={{ width: `${card.progressPct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* Analytics Charts Row */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          {/* Revenue Trend Chart */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between gap-3 mb-5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
                  <FiTrendingUp className="w-5 h-5 text-orange-500" />
                  <span>Revenue Trend</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Live sales progression from backend analytics
                </p>
              </div>
              <span className="inline-flex items-center rounded-full bg-orange-50 border border-orange-200/70 px-3 py-1 text-xs font-bold text-orange-700 tabular-nums">
                Avg ₹{(stats?.averageOrderValue || 0).toLocaleString('en-IN')}
              </span>
            </div>

            {stats && stats.revenueTrend.length > 0 ? (
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={stats.revenueTrend}
                    margin={{ top: 8, right: 16, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="khRevenueFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#F97316" stopOpacity={0.28} />
                        <stop offset="95%" stopColor="#F97316" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" vertical={false} />
                    <XAxis
                      dataKey="label"
                      stroke="#78716C"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#78716C"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `₹${Number(val || 0).toLocaleString('en-IN')}`}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '12px',
                        border: '1px solid #E7E5E4',
                        boxShadow: '0 8px 24px -6px rgba(28, 25, 23, 0.12)',
                      }}
                      formatter={(value: any) => [
                        `₹${Number(value || 0).toLocaleString('en-IN')}`,
                        'Revenue',
                      ]}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#EA580C"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#khRevenueFill)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[260px] rounded-2xl bg-[#FAF8F5] border border-dashed border-stone-200 flex flex-col items-center justify-center text-center px-4">
                <FiTrendingUp className="w-8 h-8 text-stone-300 mb-2" />
                <p className="text-sm font-semibold text-stone-700">No trend series returned yet</p>
                <p className="text-xs text-stone-400 mt-1 max-w-sm">
                  Total revenue is ₹{(stats?.totalRevenue || 0).toLocaleString('en-IN')} across{' '}
                  {stats?.totalOrders || 0} orders. Daily time-series points will render here once available from the stats API.
                </p>
              </div>
            )}
          </div>

          {/* Order Status Breakdown */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
                  <FiPieChart className="w-5 h-5 text-violet-600" />
                  <span>Order Fulfillment</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  {activeOrderStatusTotal.toLocaleString('en-IN')} tracked order stages
                </p>
              </div>
              <Link
                to="/admin/orders"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
              >
                <span>Manage</span>
                <FiChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {activeOrderStatusTotal > 0 ? (
              <>
                <div className="h-[190px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={orderStatusData}
                        cx="50%"
                        cy="50%"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {orderStatusData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#FFFFFF',
                          borderRadius: '12px',
                          border: '1px solid #E7E5E4',
                        }}
                        formatter={(value: any, name: any) => [
                          `${Number(value || 0)} orders`,
                          String(name),
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-stone-100">
                  {orderStatusData.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center justify-between rounded-xl bg-[#FAF8F5] px-3 py-2 text-xs"
                    >
                      <span className="inline-flex items-center gap-2 font-medium text-stone-700">
                        <span
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: item.color }}
                        />
                        {item.name}
                      </span>
                      <span className="font-bold text-stone-900 tabular-nums">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="h-[260px] rounded-2xl bg-[#FAF8F5] border border-dashed border-stone-200 flex flex-col items-center justify-center text-center px-4">
                <FiCheckCircle className="w-8 h-8 text-stone-300 mb-2" />
                <p className="text-sm font-semibold text-stone-700">No orders in pipeline yet</p>
                <p className="text-xs text-stone-400 mt-1">
                  New customer orders will appear across Pending, Processing, Shipped, and Delivered.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Top Products & Quick Actions */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
          <div className="lg:col-span-7 bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-stone-900 flex items-center gap-2">
                  <FiLayers className="w-5 h-5 text-emerald-600" />
                  <span>Top Performing Products</span>
                </h2>
                <p className="text-xs text-stone-500 mt-0.5">Ranked by units sold</p>
              </div>
              <Link
                to="/admin/products"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
              >
                <span>All Products</span>
                <FiChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {stats && stats.topProducts.length > 0 ? (
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={stats.topProducts}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" horizontal={false} />
                    <XAxis type="number" stroke="#78716C" fontSize={12} tickLine={false} />
                    <YAxis
                      dataKey="name"
                      type="category"
                      width={120}
                      stroke="#57534E"
                      fontSize={12}
                      tickLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '12px',
                        border: '1px solid #E7E5E4',
                      }}
                      formatter={(value: any) => [`${Number(value || 0)} units`, 'Sold']}
                    />
                    <Bar dataKey="sales" fill="#10B981" radius={[0, 6, 6, 0]} maxBarSize={26} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-[240px] rounded-2xl bg-[#FAF8F5] border border-dashed border-stone-200 flex flex-col items-center justify-center text-center px-4">
                <FiPackage className="w-8 h-8 text-stone-300 mb-2" />
                <p className="text-sm font-semibold text-stone-700">No product sales data yet</p>
                <p className="text-xs text-stone-400 mt-1">
                  Once orders are placed, top-selling products will rank automatically here.
                </p>
              </div>
            )}
          </div>

          <div className="lg:col-span-5 bg-white rounded-2xl border border-stone-200/80 p-5 sm:p-6 shadow-2xs flex flex-col justify-between">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-stone-900 mb-4">Quick Actions</h2>
              <div className="space-y-2.5">
                <Link
                  to="/admin/products/new"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-orange-50/80 hover:bg-orange-100/80 border border-orange-200/60 transition group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-orange-500 text-white flex items-center justify-center">
                      <FiPlusCircle className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-stone-800">Add New Product</p>
                      <p className="text-[11px] text-stone-500">Create bedsheet, towel, or decor listing</p>
                    </div>
                  </div>
                  <FiChevronRight className="w-4 h-4 text-orange-500 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/admin/orders"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-sky-50/70 hover:bg-sky-100/70 border border-sky-200/60 transition group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-sky-600 text-white flex items-center justify-center">
                      <FiEye className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-stone-800">View All Orders</p>
                      <p className="text-[11px] text-stone-500">Update shipping &amp; delivery statuses</p>
                    </div>
                  </div>
                  <FiChevronRight className="w-4 h-4 text-sky-600 group-hover:translate-x-1 transition-transform" />
                </Link>

                <Link
                  to="/admin/users"
                  className="flex items-center justify-between p-3.5 rounded-xl bg-violet-50/70 hover:bg-violet-100/70 border border-violet-200/60 transition group"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-9 h-9 rounded-lg bg-violet-600 text-white flex items-center justify-center">
                      <FiUserPlus className="w-4 h-4" />
                    </span>
                    <div>
                      <p className="text-sm font-bold text-stone-800">Manage Customers</p>
                      <p className="text-[11px] text-stone-500">Inspect registered accounts &amp; activity</p>
                    </div>
                  </div>
                  <FiChevronRight className="w-4 h-4 text-violet-600 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-stone-100 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-medium">Active Products</span>
                <span className="font-bold text-stone-900 tabular-nums">
                  {stats?.activeProducts || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-medium">Categories</span>
                <span className="font-bold text-stone-900 tabular-nums">
                  {stats?.totalCategories || 0}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-stone-500 font-medium">Average Order Value</span>
                <span className="font-bold text-stone-900 tabular-nums">
                  ₹{(stats?.averageOrderValue || 0).toLocaleString('en-IN')}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Recent Orders & Recent Users */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Orders */}
          <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-2xs">
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-stone-900">Recent Orders</h2>
                <p className="text-xs text-stone-500">Latest customer transactions</p>
              </div>
              <Link
                to="/admin/orders"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
              >
                <span>View All</span>
                <FiChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#FAF8F5] border-b border-stone-100 text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    <th className="py-3 px-4">Order ID</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 text-xs sm:text-sm">
                  {stats?.recentOrders && stats.recentOrders.length > 0 ? (
                    stats.recentOrders.slice(0, 5).map((order) => {
                      const customerName =
                        order.user?.fullName ||
                        order.user?.name ||
                        order.shippingAddress?.fullName ||
                        order.shippingAddress?.name ||
                        'Customer';
                      const statusText = order.orderStatus || 'Pending';

                      return (
                        <tr key={order._id} className="hover:bg-[#FAF8F5]/70 transition">
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-stone-600">
                            #{String(order._id || '').slice(-8).toUpperCase()}
                          </td>
                          <td className="py-3 px-4 font-semibold text-stone-800">{customerName}</td>
                          <td className="py-3 px-4 font-bold text-stone-900 tabular-nums">
                            ₹{Number(order.totalAmount ?? 0).toLocaleString('en-IN')}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getOrderStatusBadge(
                                statusText
                              )}`}
                            >
                              {statusText}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={4} className="py-10 px-4 text-center text-stone-400">
                        <FiShoppingCart className="w-7 h-7 mx-auto mb-2 text-stone-300" />
                        <p className="text-sm font-medium text-stone-600">No recent orders</p>
                        <p className="text-xs text-stone-400 mt-0.5">
                          Orders placed on the storefront will show up here.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Recent Users */}
          <div className="bg-white rounded-2xl border border-stone-200/80 overflow-hidden shadow-2xs">
            <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-stone-900">Recent Customers</h2>
                <p className="text-xs text-stone-500">Newly registered accounts</p>
              </div>
              <Link
                to="/admin/users"
                className="text-xs font-bold text-orange-600 hover:text-orange-700 inline-flex items-center gap-1"
              >
                <span>View All</span>
                <FiChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-stone-100">
              {stats?.recentUsers && stats.recentUsers.length > 0 ? (
                stats.recentUsers.slice(0, 5).map((user) => {
                  const displayName = user.name || user.fullName || 'Customer';
                  const initial = displayName.charAt(0).toUpperCase() || 'C';
                  const isActiveUser = user.isActive !== false;

                  return (
                    <div
                      key={user._id}
                      className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-[#FAF8F5]/70 transition"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white text-xs font-extrabold flex items-center justify-center flex-shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold text-stone-800 truncate">
                            {displayName}
                          </p>
                          <p className="text-xs text-stone-500 truncate">{user.email || 'No email'}</p>
                        </div>
                      </div>

                      <div className="text-right flex-shrink-0">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                            isActiveUser
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {isActiveUser ? 'Active' : 'Inactive'}
                        </span>
                        <p className="text-[11px] text-stone-400 mt-1">
                          {user.createdAt
                            ? new Date(user.createdAt).toLocaleDateString('en-IN', {
                                day: 'numeric',
                                month: 'short',
                              })
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-10 px-4 text-center text-stone-400">
                  <FiUsers className="w-7 h-7 mx-auto mb-2 text-stone-300" />
                  <p className="text-sm font-medium text-stone-600">No recent customers</p>
                  <p className="text-xs text-stone-400 mt-0.5">
                    New signups will appear here automatically.
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-8 pt-4 text-center text-xs text-stone-400">
          <p>
            <span className="font-semibold text-orange-600">Kalashree Homz</span> — Home Linens &amp; Living Essentials Admin
          </p>
          <p className="mt-1">© {now.getFullYear()} Kalashree Homz. All rights reserved.</p>
        </footer>
      </main>
    </div>
  );
};

export default Dashboard;
