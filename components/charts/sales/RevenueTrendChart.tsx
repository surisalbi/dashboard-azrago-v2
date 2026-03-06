// components/charts/RevenueTrendChart.tsx
'use client';

import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  LineController,
  BarController,
  Title,
  Tooltip,
  Legend,
  Filler,
  ChartOptions,
  ChartData,
  TooltipItem,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  LineController,
  BarController,
  Title,
  Tooltip,
  Legend,
  Filler
);

interface RevenueTrendChartProps {
  data: {
    labels: string[];
    values: number[];
    deals?: number[];
    growth?: number;
    average?: number[];
  };
}

export default function RevenueTrendChart({ data }: RevenueTrendChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<ChartJS | null>(null);

  useEffect(() => {
    if (!data || !chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
      chartInstance.current = null;
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    // Calculate growth
    const currentRevenue = data.values?.[data.values.length - 1] || 0;
    const previousRevenue = data.values?.[data.values.length - 2] || 0;
    const growth =
      data.growth ||
      (previousRevenue > 0
        ? Math.round(((currentRevenue - previousRevenue) / previousRevenue) * 100)
        : 0);

    const chartData: ChartData = {
      labels: data.labels || [],
      datasets: [
        {
          type: 'bar' as const,
          label: 'Revenue (Juta IDR)',
          data: data.values || [],
          backgroundColor: 'rgba(34, 197, 94, 0.8)',
          borderColor: 'rgb(34, 197, 94)',
          borderWidth: 2,
          borderRadius: 8,
          borderSkipped: false,
          barThickness: 40,
          order: 2,
        },
        {
          type: 'line' as const,
          label: 'Trend',
          data: data.values || [],
          borderColor: 'rgb(59, 130, 246)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointRadius: 6,
          pointHoverRadius: 8,
          pointBackgroundColor: 'rgb(59, 130, 246)',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointHoverBackgroundColor: 'rgb(59, 130, 246)',
          pointHoverBorderColor: '#fff',
          pointHoverBorderWidth: 3,
          order: 1,
        },
      ],
    };

    const options: ChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index',
        intersect: false,
      },
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            padding: 15,
            font: {
              size: 12,
              weight: 'normal',
            },
            color: '#374151',
            usePointStyle: true,
            pointStyle: 'circle',
            boxWidth: 8,
            boxHeight: 8,
          },
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#374151',
          borderWidth: 1,
          padding: 14,
          displayColors: true,
          titleFont: {
            size: 14,
            weight: 'bold',
          },
          bodyFont: {
            size: 13,
          },
          callbacks: {
            title: (tooltipItems: TooltipItem<any>[]) => {
              return tooltipItems[0].label;
            },
            label: (context: TooltipItem<any>) => {
              const label = context.dataset.label || '';
              const value = context.parsed.y;
              const dealCount = data.deals?.[context.dataIndex] || 0;

              if (context.dataset.type === 'bar') {
                return [`${label}: Rp ${value.toFixed(1)}M`, `Jumlah Deal: ${dealCount}`];
              }
              return `${label}: Rp ${value.toFixed(1)}M`;
            },
            afterLabel: (context: TooltipItem<any>) => {
              if (context.dataset.type === 'bar') {
                const avg = data.average?.[context.dataIndex] || 0;
                return `Rata-rata: Rp ${avg.toFixed(1)}M/deal`;
              }
              return '';
            },
          },
        },
      },
      scales: {
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: {
              size: 11,
              weight: 'normal',
            },
            color: '#6b7280',
          },
          border: {
            display: false, // Alternative to drawBorder
          },
        },
        y: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
            // drawBorder property removed - use border.display instead
          },
          ticks: {
            font: {
              size: 11,
              weight: 'normal',
            },
            color: '#6b7280',
            callback: (value: string | number) => {
              const numValue = typeof value === 'string' ? parseFloat(value) : value;
              return `Rp ${numValue}M`;
            },
          },
          border: {
            display: false, // Menghilangkan border pada sumbu Y
          },
        },
      },
      animation: {
        duration: 1000,
        easing: 'easeInOutQuart',
      },
    };

    chartInstance.current = new ChartJS(ctx, {
      type: 'bar',
      data: chartData,
      options,
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [data]);

  // Calculate statistics
  const totalRevenue = data?.values?.reduce((a, b) => a + b, 0) || 0;
  const totalDeals = data?.deals?.reduce((a, b) => a + b, 0) || 0;
  const avgRevenue = totalDeals > 0 ? (totalRevenue / totalDeals).toFixed(1) : 0;
  const growth = data?.growth || 0;

  // No data state
  if (!data || !data.values || data.values.length === 0 || data.values.every((v) => v === 0)) {
    return (
      <div className="flex flex-col items-center justify-center h-[300px]">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <p className="text-gray-500 font-medium text-sm">Belum ada data revenue</p>
        <p className="text-gray-400 text-xs mt-1">Data akan muncul setelah ada deal</p>
      </div>
    );
  }

  return (
    <div className="relative">
      {/* Stats Header */}
      <div className="grid grid-cols-4 gap-3 mb-4">
        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
          <div className="text-xs text-green-600 font-semibold mb-1">Total Revenue</div>
          <div className="text-lg font-bold text-green-700">Rp {totalRevenue.toFixed(1)}M</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
          <div className="text-xs text-blue-600 font-semibold mb-1">Total Deals</div>
          <div className="text-lg font-bold text-blue-700">{totalDeals}</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
          <div className="text-xs text-purple-600 font-semibold mb-1">Avg/Deal</div>
          <div className="text-lg font-bold text-purple-700">Rp {avgRevenue}M</div>
        </div>
        <div
          className={`${growth >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'} border rounded-lg p-3`}
        >
          <div
            className={`text-xs font-semibold mb-1 ${growth >= 0 ? 'text-emerald-600' : 'text-red-600'}`}
          >
            Growth
          </div>
          <div
            className={`text-lg font-bold flex items-center ${growth >= 0 ? 'text-emerald-700' : 'text-red-700'}`}
          >
            {growth >= 0 ? '↗' : '↘'} {Math.abs(growth)}%
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{ height: '250px' }}>
        <canvas ref={chartRef}></canvas>
      </div>
    </div>
  );
}
