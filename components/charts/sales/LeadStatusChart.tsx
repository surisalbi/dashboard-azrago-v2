// components/charts/LeadStatusChart.tsx
'use client';

import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  DoughnutController,
  ChartData,
  ChartOptions,
  Plugin,
} from 'chart.js';

interface LeadStatusChartProps {
  data: {
    labels?: string[];
    values?: number[];
    total?: number;
    percentages?: {
      hot?: number;
      warm?: number;
      cold?: number;
    };
  };
}

// Register Chart.js components
ChartJS.register(ArcElement, DoughnutController, Title, Tooltip, Legend);

export default function LeadStatusChart({ data }: LeadStatusChartProps) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<ChartJS<'doughnut'> | null>(null);

  useEffect(() => {
    if (!data || !chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
      chartInstance.current = null;
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    // Calculate total for center text
    const total = data.total || (data.values ? data.values.reduce((a, b) => a + b, 0) : 0);

    // Custom plugin for center text
    const centerTextPlugin: Plugin<'doughnut'> = {
      id: 'centerText',
      beforeDraw(chart) {
        const { ctx, chartArea } = chart;
        if (!chartArea) return;

        ctx.save();

        const centerX = (chartArea.left + chartArea.right) / 2;
        const centerY = (chartArea.top + chartArea.bottom) / 2;

        // Draw total
        ctx.font = 'bold 32px sans-serif';
        ctx.fillStyle = '#1f2937';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(total.toString(), centerX, centerY - 10);

        // Draw label
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#6b7280';
        ctx.fillText('Total Leads', centerX, centerY + 20);

        ctx.restore();
      },
    };

    // Colors arrays with proper typing
    const backgroundColor = [
      'rgba(239, 68, 68, 0.85)',
      'rgba(251, 191, 36, 0.85)',
      'rgba(59, 130, 246, 0.85)',
    ] as const;

    const borderColor = ['#ef4444', '#fbbf24', '#3b82f6'] as const;

    const chartData: ChartData<'doughnut'> = {
      labels: data.labels || ['HOT 🔥', 'WARM ⚡', 'COLD ❄️'],
      datasets: [
        {
          data: data.values || [0, 0, 0],
          backgroundColor: backgroundColor,
          borderColor: borderColor,
          borderWidth: 3,
          hoverOffset: 15,
          hoverBorderWidth: 4,
        },
      ],
    };

    const chartOptions: ChartOptions<'doughnut'> = {
      responsive: true,
      maintainAspectRatio: false,
      cutout: '70%',
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            padding: 20,
            font: {
              size: 13,
              weight: 'normal',
            },
            color: '#374151',
            usePointStyle: true,
            pointStyle: 'circle',
            generateLabels: (chart) => {
              const chartData = chart.data;
              if (chartData.labels && chartData.labels.length && chartData.datasets.length) {
                const dataset = chartData.datasets[0];
                return chartData.labels.map((label, i) => {
                  const value = (dataset.data[i] as number) || 0;

                  // Get color with safe access
                  const bgColor = Array.isArray(dataset.backgroundColor)
                    ? dataset.backgroundColor[i]
                    : typeof dataset.backgroundColor === 'string'
                      ? dataset.backgroundColor
                      : '#cccccc';

                  const borderColor = Array.isArray(dataset.borderColor)
                    ? dataset.borderColor[i]
                    : typeof dataset.borderColor === 'string'
                      ? dataset.borderColor
                      : '#999999';

                  const percentage = data.percentages
                    ? data.percentages[
                        ['hot', 'warm', 'cold'][i] as keyof typeof data.percentages
                      ] || 0
                    : total > 0
                      ? Math.round((value / total) * 100)
                      : 0;

                  return {
                    text: `${label}: ${value} (${percentage}%)`,
                    fillStyle: bgColor as string,
                    strokeStyle: borderColor as string,
                    lineWidth: 2,
                    hidden: false,
                    index: i,
                  };
                });
              }
              return [];
            },
          },
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
          titleColor: '#fff',
          bodyColor: '#fff',
          borderColor: '#374151',
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          titleFont: {
            size: 14,
            weight: 'bold',
          },
          bodyFont: {
            size: 13,
          },
          callbacks: {
            label: (context) => {
              const value = context.parsed;
              const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
              return [`Total: ${value} leads`, `Persentase: ${percentage}%`];
            },
          },
        },
      },
      animation: {
        animateRotate: true,
        animateScale: true,
        duration: 1000,
        easing: 'easeInOutQuart',
      },
    };

    chartInstance.current = new ChartJS(ctx, {
      type: 'doughnut',
      data: chartData,
      options: chartOptions,
      plugins: [centerTextPlugin],
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [data]);

  // Check if no data
  const hasData = data && data.values && data.values.some((v) => v > 0);

  if (!hasData) {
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
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <p className="text-gray-500 font-medium text-sm">Belum ada data lead</p>
        <p className="text-gray-400 text-xs mt-1">Data akan muncul setelah ada lead</p>
      </div>
    );
  }

  const total = data.total || (data.values ? data.values.reduce((a, b) => a + b, 0) : 0);
  const colorConfig = [
    { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
    { bg: 'bg-yellow-50', text: 'text-yellow-600', border: 'border-yellow-200' },
    { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  ] as const;

  return (
    <div className="relative" style={{ height: '300px' }}>
      <canvas ref={chartRef}></canvas>

      {/* Stats Cards Below Chart */}
      {data.labels && data.values && (
        <div className="grid grid-cols-3 gap-2 mt-4">
          {data.labels.map((label, index) => {
            const value = data.values?.[index] || 0;
            const color = colorConfig[index % colorConfig.length];
            const percentage = data.percentages
              ? data.percentages[['hot', 'warm', 'cold'][index] as keyof typeof data.percentages] ||
                0
              : total > 0
                ? Math.round((value / total) * 100)
                : 0;

            return (
              <div
                key={index}
                className={`${color.bg} ${color.border} border rounded-lg p-2 text-center`}
              >
                <div className={`text-lg font-bold ${color.text}`}>{value}</div>
                <div className="text-xs text-gray-600 mt-0.5">{percentage}%</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
