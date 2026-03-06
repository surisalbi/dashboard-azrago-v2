// components/charts/SalesFunnelChart.tsx

'use client';

import { useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  BarController,
  ChartOptions,
  Plugin,
  TooltipItem,
  ChartData,
} from 'chart.js';
import ChartDataLabels, { Context as DataLabelContext } from 'chartjs-plugin-datalabels';

// Register Chart.js components
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  BarController,
  Title,
  Tooltip,
  Legend,
  ChartDataLabels as Plugin // Type assertion untuk plugin
);

interface FunnelData {
  labels: string[];
  values: number[];
  rates?: {
    leadToInquiry?: number;
    inquiryToProposal?: number;
    proposalToNegotiation?: number;
    negotiationToDeal?: number;
    overallConversion?: number;
  };
}

interface Props {
  data?: FunnelData;
}

export default function SalesFunnelChart({ data }: Props) {
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInstance = useRef<ChartJS<'bar'> | null>(null);

  useEffect(() => {
    if (!data || !chartRef.current) return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
      chartInstance.current = null;
    }

    const ctx = chartRef.current.getContext('2d');
    if (!ctx) return;

    // Define colors with proper typing
    const backgroundColor = [
      'rgba(59, 130, 246, 0.85)', // Blue - New Leads
      'rgba(234, 179, 8, 0.85)', // Yellow - Inquiries
      'rgba(249, 115, 22, 0.85)', // Orange - Proposals
      'rgba(168, 85, 247, 0.85)', // Purple - Negotiations
      'rgba(34, 197, 94, 0.85)', // Green - Deals
    ] as const;

    const borderColor = [
      'rgb(59, 130, 246)',
      'rgb(234, 179, 8)',
      'rgb(249, 115, 22)',
      'rgb(168, 85, 247)',
      'rgb(34, 197, 94)',
    ] as const;

    const chartData: ChartData<'bar'> = {
      labels: data.labels,
      datasets: [
        {
          label: 'Sales Pipeline',
          data: data.values,
          backgroundColor: backgroundColor,
          borderColor: borderColor,
          borderWidth: 2,
          borderRadius: 6,
        },
      ],
    };

    const options: ChartOptions<'bar'> = {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: 'rgba(0, 0, 0, 0.8)',
          padding: 12,
          titleFont: { size: 13, weight: 'bold' },
          bodyFont: { size: 12 },
          callbacks: {
            label: (context: TooltipItem<'bar'>) => {
              const value = context.parsed.x || 0;
              const total = data.values[0] || 1;
              const percentage = ((value / total) * 100).toFixed(1);
              return `${value} leads (${percentage}% dari total)`;
            },
          },
        },
        datalabels: {
          anchor: 'end',
          align: 'right',
          offset: 8,
          font: {
            size: 12,
            weight: 'bold',
          },
          formatter: (value: number, context: DataLabelContext) => {
            const index = context.dataIndex;
            const total = data.values[0] || 1;
            const percentage = ((value / total) * 100).toFixed(0);

            // Show conversion rate between stages if available
            if (data.rates && index > 0) {
              const prevValue = data.values[index - 1];
              const conversionRate = prevValue > 0 ? ((value / prevValue) * 100).toFixed(0) : '0';
              return `${value} (${conversionRate}%)`;
            }

            return `${value} (${percentage}%)`;
          },
          color: '#1f2937',
        } as any, // Type assertion karena ada incompatibility type
      },
      scales: {
        x: {
          beginAtZero: true,
          grid: {
            color: 'rgba(0, 0, 0, 0.05)',
          },
          ticks: {
            font: { size: 11 },
          },
        },
        y: {
          grid: {
            display: false,
          },
          ticks: {
            font: { size: 12, weight: 'normal' },
          },
        },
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

  // Check if data is available
  const hasData = data && data.values && data.values.length > 0 && data.values.some((v) => v > 0);

  if (!hasData) {
    return (
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-center h-[300px]">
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
            <p className="text-gray-500 font-medium">Tidak ada data funnel</p>
            <p className="text-sm text-gray-400 mt-1">Data akan muncul setelah ada leads</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 h-full">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Sales Funnel</h3>

      <div style={{ height: '280px', minHeight: '280px' }}>
        <canvas ref={chartRef}></canvas>
      </div>

      {/* Overall Conversion Rate */}
      {data.rates?.overallConversion !== undefined && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 font-medium">Overall Conversion Rate</span>
            <span className="text-lg font-bold text-blue-600">{data.rates.overallConversion}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2.5">
            <div
              className="bg-gradient-to-r from-blue-500 to-green-500 h-2.5 rounded-full transition-all duration-500"
              style={{ width: `${Math.min(data.rates.overallConversion || 0, 100)}%` }}
            ></div>
          </div>
          <p className="text-xs text-gray-500 mt-2">Rasio konversi dari leads awal hingga deal</p>
        </div>
      )}

      {/* Conversion Rates Detail */}
      {data.rates && (
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          {data.rates.leadToInquiry !== undefined && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
              <div className="text-xs text-blue-600 font-medium mb-1">Leads → Inquiry</div>
              <div className="text-lg font-bold text-blue-700">{data.rates.leadToInquiry}%</div>
            </div>
          )}
          {data.rates.inquiryToProposal !== undefined && (
            <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
              <div className="text-xs text-yellow-600 font-medium mb-1">Inquiry → Proposal</div>
              <div className="text-lg font-bold text-yellow-700">
                {data.rates.inquiryToProposal}%
              </div>
            </div>
          )}
          {data.rates.proposalToNegotiation !== undefined && (
            <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
              <div className="text-xs text-orange-600 font-medium mb-1">Proposal → Negotiation</div>
              <div className="text-lg font-bold text-orange-700">
                {data.rates.proposalToNegotiation}%
              </div>
            </div>
          )}
          {data.rates.negotiationToDeal !== undefined && (
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
              <div className="text-xs text-purple-600 font-medium mb-1">Negotiation → Deal</div>
              <div className="text-lg font-bold text-purple-700">
                {data.rates.negotiationToDeal}%
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
