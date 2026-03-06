// app/dashboard/owner/team-performance/page.tsx

'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Search,
  Filter,
  ChevronDown,
  ChevronUp,
  Users,
  TrendingUp,
  TrendingDown,
  Award,
  Clock,
  Calendar,
  Download,
  Eye,
  MoreVertical,
  RefreshCw,
  CheckCircle,
  XCircle,
  UserCheck,
  BarChart3,
  FileDown,
  FileText,
} from 'lucide-react';
import PerformanceStats from '@/components/owner/team-performance/PerformanceStats';
import TeamMemberModal from '@/components/owner/team-performance/TeamMemberModal';
import { toast } from 'sonner';

// Types
interface TeamMember {
  id: number;
  username: string;
  fullname: string;
  role: string;
  createdAt: string;
  performanceScore: number;
  completionRate: number;
  responseTime: number; // in hours
  totalInquiries: number;
  completedInquiries: number;
  pendingInquiries: number;
  totalRevenue: number;
  averageDealSize: number;
  conversionRate: number;
  leadTime: number; // in days
  clientSatisfaction: number;
  tasksCompleted: number;
  tasksOverdue: number;
  efficiency: number;
  lastActive: string;
  status: 'active' | 'inactive' | 'on-leave';
  trend: 'up' | 'down' | 'stable';
  performanceLevel: 'excellent' | 'good' | 'average' | 'needs-improvement';
  department: 'sales' | 'consultant' | 'admin' | 'owner';
  avatarColor: string;
}

interface PerformanceMetric {
  name: string;
  value: number;
  target: number;
  change: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
}

interface Summary {
  totalMembers: number;
  activeMembers: number;
  averagePerformance: number;
  totalRevenue: number;
  totalInquiries: number;
  averageResponseTime: number;
  overallConversionRate: number;
}

interface Filters {
  department: string;
  status: string;
  performanceLevel: string;
  sortBy: string;
  sortOrder: string;
}

export default function TeamPerformancePage() {
  // State management
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [selectedMember, setSelectedMember] = useState<TeamMember | null>(null);

  // Filters and pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter states
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPerformance, setFilterPerformance] = useState('all');
  const [sortBy, setSortBy] = useState('performanceScore');
  const [sortOrder, setSortOrder] = useState('desc');
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');

  // Summary statistics
  const [summary, setSummary] = useState<Summary>({
    totalMembers: 0,
    activeMembers: 0,
    averagePerformance: 0,
    totalRevenue: 0,
    totalInquiries: 0,
    averageResponseTime: 0,
    overallConversionRate: 0,
  });

  // Performance metrics
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([
    {
      name: 'Conversion Rate',
      value: 0,
      target: 30,
      change: 0,
      unit: '%',
      trend: 'stable',
    },
    {
      name: 'Avg Response Time',
      value: 0,
      target: 4,
      change: 0,
      unit: 'h',
      trend: 'stable',
    },
    {
      name: 'Completion Rate',
      value: 0,
      target: 85,
      change: 0,
      unit: '%',
      trend: 'stable',
    },
    {
      name: 'Client Satisfaction',
      value: 0,
      target: 90,
      change: 0,
      unit: '%',
      trend: 'stable',
    },
  ]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch team performance data
  const fetchTeamPerformance = useCallback(async () => {
    try {
      setLoading(true);

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: itemsPerPage.toString(),
        department: filterDepartment,
        status: filterStatus,
        performanceLevel: filterPerformance,
        sortBy,
        sortOrder,
        search: debouncedSearch,
      });

      // Jika filter 'all', kirim empty string
      if (filterDepartment === 'all') params.set('department', '');
      if (filterStatus === 'all') params.set('status', '');
      if (filterPerformance === 'all') params.set('performanceLevel', '');

      const response = await fetch(`/api/owner/team-performance?${params}`);

      if (!response.ok) {
        throw new Error(`Failed to fetch team performance: ${response.status}`);
      }

      const data = await response.json();

      if (data.success) {
        setTeamMembers(data.data.teamMembers);
        setTotalItems(data.data.pagination.totalCount);
        setTotalPages(data.data.pagination.totalPages);
        setSummary(data.data.summary);
        setMetrics(data.data.metrics);
      } else {
        throw new Error(data.error || 'Failed to fetch team performance');
      }
    } catch (error) {
      console.error('Error fetching team performance:', error);
      toast.error('Gagal memuat data kinerja tim');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [
    currentPage,
    itemsPerPage,
    filterDepartment,
    filterStatus,
    filterPerformance,
    sortBy,
    sortOrder,
    debouncedSearch,
  ]);

  // Initial fetch and on filter change
  useEffect(() => {
    fetchTeamPerformance();
  }, [fetchTeamPerformance]);

  // Handle refresh
  const handleRefresh = () => {
    setRefreshing(true);
    fetchTeamPerformance();
  };

  // Handle view member details
  const handleViewMember = (member: TeamMember) => {
    setSelectedMember(member);
    setShowMemberModal(true);
  };

  // Handle export
  const handleExport = async (format: 'csv' | 'pdf') => {
    try {
      const params = new URLSearchParams({
        format,
        department: filterDepartment,
        status: filterStatus,
        performanceLevel: filterPerformance,
      });

      const response = await fetch(`/api/owner/team-performance/export?${params}`);

      if (!response.ok) {
        throw new Error('Failed to export');
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `team_performance_${new Date().toISOString().split('T')[0]}.${format}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      toast.success(`Data berhasil diexport ke ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Error exporting:', error);
      toast.error('Gagal mengexport data');
    }
  };

  // Format currency
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Get performance level color
  const getPerformanceColor = (level: string) => {
    switch (level) {
      case 'excellent':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'good':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'average':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'needs-improvement':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get performance level text
  const getPerformanceText = (level: string) => {
    switch (level) {
      case 'excellent':
        return 'Unggul';
      case 'good':
        return 'Baik';
      case 'average':
        return 'Cukup';
      case 'needs-improvement':
        return 'Perlu Peningkatan';
      default:
        return level;
    }
  };

  // Get role color
  const getRoleColor = (role: string) => {
    switch (role) {
      case 'sales':
        return 'bg-blue-100 text-blue-800';
      case 'consultant':
        return 'bg-purple-100 text-purple-800';
      case 'admin':
        return 'bg-green-100 text-green-800';
      case 'owner':
        return 'bg-amber-100 text-amber-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-red-100 text-red-800';
      case 'on-leave':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get trend icon
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'stable':
        return <TrendingUp className="w-4 h-4 text-gray-400" />;
      default:
        return null;
    }
  };

  // Get department icon
  const getDepartmentIcon = (department: string) => {
    switch (department) {
      case 'sales':
        return <Users className="w-4 h-4 text-blue-600" />;
      case 'consultant':
        return <UserCheck className="w-4 h-4 text-purple-600" />;
      case 'admin':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'owner':
        return <Award className="w-4 h-4 text-amber-600" />;
      default:
        return <Users className="w-4 h-4 text-gray-600" />;
    }
  };

  // Loading state
  if (loading && teamMembers.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md mx-auto">
          <div className="relative mx-auto w-20 h-20 mb-6">
            <div className="absolute inset-0 border-4 border-blue-200 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-t-blue-600 rounded-full animate-spin"></div>
            <Users className="w-8 h-8 text-blue-600 absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Memuat Kinerja Tim</h3>
          <p className="text-gray-600">Mengambil data performa anggota tim...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="max-w-7xl mx-auto p-4 sm:p-6 space-y-6">
        {/* Header */}
        <header className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3 sm:gap-4">
              <div className="p-2 sm:p-3 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-md flex-shrink-0">
                <Users className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  Kinerja Tim
                </h1>
                <p className="text-gray-500 mt-1 flex items-center gap-2 text-sm sm:text-base">
                  <BarChart3 className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                  <span className="truncate">
                    Monitor dan analisis performa seluruh anggota tim
                  </span>
                </p>
                <p className="text-xs text-gray-400 mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3 flex-shrink-0" />
                  <span>
                    {summary.activeMembers} anggota aktif dari {summary.totalMembers} total
                  </span>
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="p-2 sm:px-4 sm:py-2 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm hover:shadow-md disabled:opacity-50 flex items-center justify-center"
                title="Refresh data"
              >
                <RefreshCw
                  className={`w-4 h-4 sm:w-5 sm:h-5 ${refreshing ? 'animate-spin' : ''}`}
                />
                <span className="hidden sm:inline ml-2 font-medium text-sm">Refresh</span>
              </button>

              <div className="relative group">
                <button
                  onClick={() => handleExport('csv')}
                  className="p-2 sm:px-4 sm:py-2 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg hover:from-green-700 hover:to-green-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center"
                  title="Export data"
                >
                  <Download className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span className="hidden sm:inline ml-2 font-medium text-sm">Export</span>
                </button>
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-gray-200 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 z-10">
                  <button
                    onClick={() => handleExport('csv')}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-t-lg flex items-center gap-2"
                  >
                    <FileDown className="w-4 h-4" />
                    Export ke CSV
                  </button>
                  <button
                    onClick={() => handleExport('pdf')}
                    className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-b-lg flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    Export ke PDF
                  </button>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Performance Statistics Cards */}
        <PerformanceStats summary={summary} metrics={metrics} formatCurrency={formatCurrency} />

        {/* Filters and Search */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4 sm:p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            {/* Search Bar */}
            <div className="flex-1 max-w-xl">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Cari nama anggota atau username..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <XCircle className="w-5 h-5" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all"
            >
              <Filter className="w-5 h-5" />
              <span>Filter</span>
              {showFilters ? (
                <ChevronUp className="w-5 h-5" />
              ) : (
                <ChevronDown className="w-5 h-5" />
              )}
            </button>
          </div>

          {/* Expanded Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Department Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Departemen</label>
                  <select
                    value={filterDepartment}
                    onChange={(e) => setFilterDepartment(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">Semua Departemen</option>
                    <option value="sales">Sales</option>
                    <option value="consultant">Consultant</option>
                    <option value="admin">Admin</option>
                    <option value="owner">Owner</option>
                  </select>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">Semua Status</option>
                    <option value="active">Aktif</option>
                    <option value="inactive">Tidak Aktif</option>
                    <option value="on-leave">Cuti</option>
                  </select>
                </div>

                {/* Performance Level Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Level Performa
                  </label>
                  <select
                    value={filterPerformance}
                    onChange={(e) => setFilterPerformance(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">Semua Level</option>
                    <option value="excellent">Unggul</option>
                    <option value="good">Baik</option>
                    <option value="average">Cukup</option>
                    <option value="needs-improvement">Perlu Peningkatan</option>
                  </select>
                </div>

                {/* Sort By */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Urutkan Berdasarkan
                  </label>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="performanceScore">Skor Performa</option>
                    <option value="totalRevenue">Total Revenue</option>
                    <option value="completionRate">Completion Rate</option>
                    <option value="conversionRate">Conversion Rate</option>
                    <option value="responseTime">Response Time</option>
                    <option value="fullname">Nama</option>
                    <option value="createdAt">Tanggal Bergabung</option>
                  </select>
                </div>
              </div>

              {/* Sort Order & Items per page */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Urutan</label>
                  <select
                    value={sortOrder}
                    onChange={(e) => setSortOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="desc">Tertinggi ke Terendah</option>
                    <option value="asc">Terendah ke Tertinggi</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Items per Halaman
                  </label>
                  <select
                    value={itemsPerPage}
                    onChange={(e) => {
                      setItemsPerPage(parseInt(e.target.value));
                      setCurrentPage(1);
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="5">5 items</option>
                    <option value="10">10 items</option>
                    <option value="25">25 items</option>
                    <option value="50">50 items</option>
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Team Performance Table */}
        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
          {/* Table Header */}
          <div className="px-4 sm:px-6 py-4 border-b border-gray-200 bg-gray-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <h3 className="text-lg font-semibold text-gray-900">Daftar Anggota Tim</h3>
              <span className="text-sm text-gray-600 bg-gray-100 px-2 py-1 rounded-full">
                {totalItems} anggota
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                Rata-rata Performa: <span className="font-bold">{summary.averagePerformance}%</span>
              </span>
            </div>
          </div>

          {/* Table Content */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Anggota
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Departemen & Status
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Performa
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Metrics
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Revenue & Inquiry
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aktivitas
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {teamMembers.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 sm:px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <Users className="w-12 h-12 text-gray-400 mb-4" />
                        <p className="text-gray-600 font-medium">Tidak ada data anggota tim</p>
                        <p className="text-sm text-gray-500 mt-1">
                          Coba ubah filter atau tambahkan anggota baru
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  teamMembers.map((member) => (
                    <tr key={member.id} className="hover:bg-gray-50 transition-colors">
                      {/* Member Info */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold flex-shrink-0"
                            style={{ backgroundColor: member.avatarColor }}
                          >
                            {member.fullname.charAt(0)}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-gray-900 truncate">
                              {member.fullname}
                            </p>
                            <p className="text-xs text-gray-500 truncate">@{member.username}</p>
                            <p className="text-xs text-gray-400 mt-1">
                              Bergabung {new Date(member.createdAt).toLocaleDateString('id-ID')}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Department & Status */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            {getDepartmentIcon(member.department)}
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleColor(member.department)}`}
                            >
                              {member.department.toUpperCase()}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <div
                              className={`w-2 h-2 rounded-full ${
                                member.status === 'active'
                                  ? 'bg-green-500'
                                  : member.status === 'inactive'
                                    ? 'bg-red-500'
                                    : 'bg-yellow-500'
                              }`}
                            />
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(member.status)}`}
                            >
                              {member.status === 'active'
                                ? 'Aktif'
                                : member.status === 'inactive'
                                  ? 'Tidak Aktif'
                                  : 'Cuti'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Performance */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <div className="flex-1">
                              <div className="flex items-center justify-between mb-1">
                                <span className="text-xs text-gray-500">Skor Performa</span>
                                <span className="text-sm font-bold text-gray-900">
                                  {member.performanceScore}%
                                </span>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    member.performanceScore >= 90
                                      ? 'bg-green-500'
                                      : member.performanceScore >= 75
                                        ? 'bg-blue-500'
                                        : member.performanceScore >= 60
                                          ? 'bg-yellow-500'
                                          : 'bg-red-500'
                                  }`}
                                  style={{ width: `${member.performanceScore}%` }}
                                />
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPerformanceColor(member.performanceLevel)}`}
                            >
                              {getPerformanceText(member.performanceLevel)}
                            </span>
                            <div className="flex items-center gap-1">
                              {getTrendIcon(member.trend)}
                              <span
                                className={`text-xs ${
                                  member.trend === 'up'
                                    ? 'text-green-600'
                                    : member.trend === 'down'
                                      ? 'text-red-600'
                                      : 'text-gray-600'
                                }`}
                              >
                                {member.trend === 'up'
                                  ? '+5.2%'
                                  : member.trend === 'down'
                                    ? '-2.1%'
                                    : '±0%'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Metrics */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Completion</span>
                            <span className="text-xs font-bold text-gray-900">
                              {member.completionRate}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Response</span>
                            <span className="text-xs font-bold text-gray-900">
                              {member.responseTime}h
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Conversion</span>
                            <span className="text-xs font-bold text-gray-900">
                              {member.conversionRate}%
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Satisfaction</span>
                            <span className="text-xs font-bold text-gray-900">
                              {member.clientSatisfaction}%
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Revenue & Inquiry */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Total Revenue</span>
                            <span className="text-xs font-bold text-gray-900">
                              {formatCurrency(member.totalRevenue)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Avg Deal Size</span>
                            <span className="text-xs font-bold text-gray-900">
                              {formatCurrency(member.averageDealSize)}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Total Inquiry</span>
                            <span className="text-xs font-bold text-gray-900">
                              {member.totalInquiries}
                            </span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Completed</span>
                            <div className="flex items-center gap-1">
                              <span className="text-xs font-bold text-gray-900">
                                {member.completedInquiries}
                              </span>
                              <span className="text-xs text-gray-400">
                                / {member.pendingInquiries} pending
                              </span>
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Activity */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Clock className="w-3 h-3 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-900">Lead Time</p>
                              <p className="text-xs text-gray-500">{member.leadTime} hari</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            <div>
                              <p className="text-xs text-gray-900">Aktif Terakhir</p>
                              <p className="text-xs text-gray-500">
                                {new Date(member.lastActive).toLocaleDateString('id-ID')}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-xs text-gray-500">Efficiency</span>
                            <span
                              className={`text-xs font-bold ${
                                member.efficiency >= 90
                                  ? 'text-green-600'
                                  : member.efficiency >= 75
                                    ? 'text-blue-600'
                                    : member.efficiency >= 60
                                      ? 'text-yellow-600'
                                      : 'text-red-600'
                              }`}
                            >
                              {member.efficiency}%
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 sm:px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewMember(member)}
                            className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                            title="View details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all"
                            title="Send feedback"
                          >
                            <Award className="w-4 h-4" />
                          </button>

                          <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-all">
                            <MoreVertical className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-4 sm:px-6 py-4 border-t border-gray-200 bg-gray-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-sm text-gray-700">
                  Menampilkan{' '}
                  <span className="font-medium">
                    {Math.min((currentPage - 1) * itemsPerPage + 1, totalItems)}
                  </span>{' '}
                  sampai{' '}
                  <span className="font-medium">
                    {Math.min(currentPage * itemsPerPage, totalItems)}
                  </span>{' '}
                  dari <span className="font-medium">{totalItems}</span> hasil
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Sebelumnya
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }

                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`w-8 h-8 rounded-lg text-sm font-medium ${
                            currentPage === pageNum
                              ? 'bg-blue-600 text-white'
                              : 'text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {showMemberModal && selectedMember && (
        <TeamMemberModal
          member={selectedMember}
          onClose={() => setShowMemberModal(false)}
          formatCurrency={formatCurrency}
        />
      )}
    </div>
  );
}
