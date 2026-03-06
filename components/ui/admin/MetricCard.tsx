// components/ui/admin/MetricCard.tsx

import { TrendingUp } from 'lucide-react';
import React from 'react';

type Color = 'blue' | 'green' | 'purple' | 'amber';

type MetricCardProps = {
  icon: React.ElementType;
  title: React.ReactNode;
  value: React.ReactNode;
  subtitle?: React.ReactNode;
  trend?: number;
  color?: Color;
};

function MetricCard({
  icon: Icon,
  title,
  value,
  subtitle,
  trend,
  color = 'blue',
}: MetricCardProps) {
  const colorClasses: Record<Color, string> = {
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
    purple: 'from-purple-500 to-purple-600',
    amber: 'from-amber-500 to-amber-600',
  };

  return (
    <div className="bg-white w-full rounded-2xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 group">
      <div className={`h-2 bg-linear-to-r ${colorClasses[color]}`} />
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-sm text-gray-600 mb-1">
              <Icon className="w-4 h-4" />
              <span>{title}</span>
            </div>
            <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
            {subtitle && <div className="text-sm text-gray-500">{subtitle}</div>}
          </div>
          {trend && (
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                trend > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
              }`}
            >
              <TrendingUp className="w-3 h-3" />
              {Math.abs(trend)}%
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default MetricCard;
