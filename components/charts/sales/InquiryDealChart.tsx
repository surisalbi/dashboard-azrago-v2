// components/charts/InquiryDealChart.tsx

'use client';

import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Title,
  Tooltip,
  Legend,
  ChartOptions,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  LineElement,
  LineController,
  PointElement,
  Title,
  Tooltip,
  Legend
);

interface ConversionData {
  labels: string[];
  inquiry: number[];
  deal: number[];
  rates?: number[];
  avgRate?: number;
}

interface Props {
  data?: ConversionData;
}

export default function InquiryDealChart({ data }: Props) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<ChartJS | null>(null);

  useEffect(() => {
    if (!data || !chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current;

    const options: ChartOptions<'bar' | 'line'> = {
      responsive: true,
      maintainAspectRatio: false,
      interaction: {
        mode: 'index' as const,
        intersect: false,
      },
      plugins: {
        legend: {
          position: 'top' as const,
          labels: {
            padding: 15,
            font: { size: 11, weight: 'normal' as const },
            usePointStyle: true,
            pointStyle: 'circle',
          },
        },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 12,
          titleFont: { size: 13, weight: 'bold' },
          bodyFont: { size: 12 },
          callbacks: {
            label: (context) => {
              const label = context.dataset.label || '';
              const value = context.parsed.y;

              if (label === 'Conversion Rate') {
                return `${label}: ${value}%`;
              }

              return `${label}: ${value}`;
            },
            footer: (tooltipItems) => {
              const index = tooltipItems[0].dataIndex;
              const inquiries = data.inquiry[index];
              const deals = data.deal[index];

              if (inquiries > 0) {
                const rate = ((deals / inquiries) * 100).toFixed(1);
                return `Conversion: ${rate}%`;
              }

              return '';
            },
          },
        },
      },
      scales: {
        y: {
          type: 'linear' as const,
          display: true,
          position: 'left' as const,
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
          },
          ticks: {
            font: { size: 11 },
            stepSize: 1,
          },
          title: {
            display: true,
            text: 'Count',
            font: { size: 11, weight: 'bold' as const },
          },
        },
        y1: {
          type: 'linear' as const,
          display: true,
          position: 'right' as const,
          beginAtZero: true,
          max: 100,
          grid: {
            drawOnChartArea: false,
          },
          ticks: {
            font: { size: 11 },
            callback: (value) => `${value}%`,
          },
          title: {
            display: true,
            text: 'Rate (%)',
            font: { size: 11, weight: 'bold' as const },
          },
        },
        x: {
          grid: {
            display: false,
          },
          ticks: {
            font: { size: 11 },
          },
        },
      },
    };

    const datasets: any[] = [
      {
        type: 'bar' as const,
        label: 'Inquiry',
        data: data.inquiry,
        backgroundColor: 'rgba(59, 130, 246, 0.7)',
        borderColor: 'rgb(59, 130, 246)',
        borderWidth: 2,
        borderRadius: 6,
        yAxisID: 'y',
      },
      {
        type: 'bar' as const,
        label: 'Deal',
        data: data.deal,
        backgroundColor: 'rgba(34, 197, 94, 0.7)',
        borderColor: 'rgb(34, 197, 94)',
        borderWidth: 2,
        borderRadius: 6,
        yAxisID: 'y',
      },
    ];

    // Add conversion rate line if available
    if (data.rates && data.rates.length > 0) {
      datasets.push({
        type: 'line' as const,
        label: 'Conversion Rate',
        data: data.rates,
        borderColor: 'rgb(168, 85, 247)',
        backgroundColor: 'rgba(168, 85, 247, 0.1)',
        borderWidth: 3,
        tension: 0.4,
        pointRadius: 5,
        pointHoverRadius: 7,
        pointBackgroundColor: 'rgb(168, 85, 247)',
        pointBorderColor: '#fff',
        pointBorderWidth: 2,
        yAxisID: 'y1',
      });
    }

    chartInstance.current = new ChartJS(ctx, {
      type: 'bar',
      data: {
        labels: data.labels,
        datasets,
      },
      options,
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
      }
    };
  }, [data]);

  if (!data || !data.inquiry || data.inquiry.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
            <svg
              className="w-8 h-8 text-gray-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <p className="text-gray-500 font-medium">Tidak ada data conversion</p>
          <p className="text-sm text-gray-400 mt-1">Data akan muncul setelah ada inquiries</p>
        </div>
      </div>
    );
  }

  const totalInquiries = data.inquiry.reduce((a, b) => a + b, 0);
  const totalDeals = data.deal.reduce((a, b) => a + b, 0);
  const overallRate = totalInquiries > 0 ? ((totalDeals / totalInquiries) * 100).toFixed(1) : 0;

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1" style={{ minHeight: '250px' }}>
        <canvas ref={chartRef}></canvas>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-3 gap-3 mt-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-xs text-gray-500 font-medium mb-1">Total Inquiries</div>
          <div className="text-lg font-bold text-blue-600">{totalInquiries}</div>
        </div>

        <div className="text-center">
          <div className="text-xs text-gray-500 font-medium mb-1">Total Deals</div>
          <div className="text-lg font-bold text-green-600">{totalDeals}</div>
        </div>

        <div className="text-center">
          <div className="text-xs text-gray-500 font-medium mb-1">Conversion</div>
          <div className="text-lg font-bold text-purple-600">{overallRate}%</div>
        </div>
      </div>

      {/* Conversion Rate Indicator */}
      {data.avgRate !== undefined && (
        <div className="mt-3 pt-3 border-t border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 font-medium">Average Conversion Rate</span>
            <span className="text-sm font-bold text-purple-600">{data.avgRate}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-gradient-to-r from-purple-500 to-purple-600 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(data.avgRate, 100)}%` }}
            ></div>
          </div>

          {/* Performance indicator */}
          <div className="mt-2 text-center">
            {data.avgRate >= 50 ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Excellent Performance
              </span>
            ) : data.avgRate >= 30 ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                  />
                </svg>
                Good Performance
              </span>
            ) : data.avgRate >= 15 ? (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-yellow-600">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                Needs Improvement
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                Critical - Action Required
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
