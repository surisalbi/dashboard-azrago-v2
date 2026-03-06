// components/owner/team-performance/TeamMemberModal.tsx

import {
  X,
  Users,
  Calendar,
  Target,
  Award,
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  Percent,
  CheckCircle,
  XCircle,
  Star,
} from 'lucide-react';

interface TeamMember {
  id: number;
  username: string;
  fullname: string;
  role: string;
  createdAt: string;
  performanceScore: number;
  completionRate: number;
  responseTime: number;
  totalInquiries: number;
  completedInquiries: number;
  pendingInquiries: number;
  totalRevenue: number;
  averageDealSize: number;
  conversionRate: number;
  leadTime: number;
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

interface Props {
  member: TeamMember;
  onClose: () => void;
  formatCurrency: (amount: number) => string;
}

export default function TeamMemberModal({ member, onClose, formatCurrency }: Props) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-white text-2xl font-bold"
                style={{ backgroundColor: member.avatarColor }}
              >
                {member.fullname.charAt(0)}
              </div>
              <div>
                <h2 className="text-2xl font-bold">{member.fullname}</h2>
                <p className="text-blue-100">@{member.username}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-1 bg-white bg-opacity-20 rounded-full text-xs">
                    {member.department.toUpperCase()}
                  </span>
                  <span className="px-2 py-1 bg-white bg-opacity-20 rounded-full text-xs">
                    {member.role}
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white hover:bg-opacity-20 rounded-full transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="p-6">
            {/* Performance Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Overall Performance */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-blue-600" />
                    Ringkasan Performa
                  </h3>
                  <div className="space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">Skor Performa Keseluruhan</span>
                        <span className="text-lg font-bold text-gray-900">
                          {member.performanceScore}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-3">
                        <div
                          className="h-3 rounded-full bg-gradient-to-r from-blue-500 to-indigo-600"
                          style={{ width: `${member.performanceScore}%` }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-gray-900">{member.efficiency}%</div>
                        <div className="text-xs text-gray-500 mt-1">Efficiency</div>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-gray-900">
                          {member.clientSatisfaction}%
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Client Satisfaction</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Activity Stats */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-600" />
                    Aktivitas & Timeline
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Bergabung Sejak</span>
                      <span className="text-sm font-medium text-gray-900">
                        {new Date(member.createdAt).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Aktif Terakhir</span>
                      <span className="text-sm font-medium text-gray-900">
                        {new Date(member.lastActive).toLocaleDateString('id-ID')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Status</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          member.status === 'active'
                            ? 'bg-green-100 text-green-800'
                            : member.status === 'inactive'
                              ? 'bg-red-100 text-red-800'
                              : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {member.status === 'active'
                          ? 'Aktif'
                          : member.status === 'inactive'
                            ? 'Tidak Aktif'
                            : 'Cuti'}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Lead Time Rata-rata</span>
                      <span className="text-sm font-medium text-gray-900">
                        {member.leadTime} hari
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Inquiry Stats */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-600" />
                    Statistik Inquiry
                  </h3>
                  <div className="space-y-4">
                    <div className="grid grid-cols-3 gap-3">
                      <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-blue-600">
                          {member.totalInquiries}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Total</div>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-green-600">
                          {member.completedInquiries}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Selesai</div>
                      </div>
                      <div className="text-center p-3 bg-white rounded-lg shadow-sm">
                        <div className="text-2xl font-bold text-yellow-600">
                          {member.pendingInquiries}
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Pending</div>
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">Completion Rate</span>
                        <span className="text-sm font-bold text-gray-900">
                          {member.completionRate}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-green-500"
                          style={{ width: `${member.completionRate}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600">Conversion Rate</span>
                        <span className="text-sm font-bold text-gray-900">
                          {member.conversionRate}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="h-2 rounded-full bg-purple-500"
                          style={{ width: `${member.conversionRate}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Financial Stats */}
                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <DollarSign className="w-5 h-5 text-blue-600" />
                    Performa Finansial
                  </h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Total Revenue</span>
                      <span className="text-sm font-bold text-gray-900">
                        {formatCurrency(member.totalRevenue)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Rata-rata Deal Size</span>
                      <span className="text-sm font-bold text-gray-900">
                        {formatCurrency(member.averageDealSize)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Response Time</span>
                      <span className="text-sm font-bold text-gray-900">
                        {member.responseTime} jam
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">Task Completion</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-gray-900">
                          {member.tasksCompleted}
                        </span>
                        <span className="text-xs text-gray-400">/</span>
                        <span className="text-sm text-gray-500">{member.tasksOverdue} overdue</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Performance Trend */}
            <div className="mt-6 bg-gray-50 rounded-xl p-5">
              <h3 className="text-lg font-bold text-gray-900 mb-4">
                Trend Performa 30 Hari Terakhir
              </h3>
              <div className="flex items-center justify-center h-48 bg-white rounded-lg p-4">
                <div className="text-center">
                  <TrendingUp className="w-12 h-12 text-green-500 mx-auto mb-3" />
                  <p className="text-gray-600">Grafik performa akan ditampilkan di sini</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Menggunakan data dari 30 hari terakhir
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="border-t border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {member.trend === 'up' ? (
                <div className="flex items-center text-green-600">
                  <TrendingUp className="w-5 h-5 mr-1" />
                  <span className="font-medium">Performa meningkat</span>
                </div>
              ) : member.trend === 'down' ? (
                <div className="flex items-center text-red-600">
                  <TrendingDown className="w-5 h-5 mr-1" />
                  <span className="font-medium">Performa menurun</span>
                </div>
              ) : (
                <div className="flex items-center text-gray-600">
                  <Target className="w-5 h-5 mr-1" />
                  <span className="font-medium">Performa stabil</span>
                </div>
              )}
              <span className="text-sm text-gray-500">
                Level:{' '}
                {member.performanceLevel === 'excellent'
                  ? 'Unggul'
                  : member.performanceLevel === 'good'
                    ? 'Baik'
                    : member.performanceLevel === 'average'
                      ? 'Cukup'
                      : 'Perlu Peningkatan'}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors">
                Beri Feedback
              </button>
              <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                Detail Lengkap
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
