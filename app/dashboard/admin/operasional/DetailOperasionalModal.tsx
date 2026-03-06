'use client';

import React, { useEffect, useState } from 'react';
import { Building, Calendar, Hash, Mail, MapPin, Phone, User, Users, X } from 'lucide-react';
import FormInput from '@/components/ui/FormInput';

interface Lead {
  id: string;
  companyName: string | null;
  picName: string;
  picPosition: string | null;
  contact: string;
  email: string | null;
  location: string | null;
  clientType: string | null;
  leadSource: string | null;
  visitType: string | null;
  destination: string | null;
  estimatedPax: number | null;
  estimatedDuration: number | null;
  estimatedDate: string | null;
  specialRequest: string | null;
  inquiryDate: string | null;
  proposalDate: string | null;
  packageName: string | null;
  estimatedPrice: number | null;
  proposalLink: string | null;
  leadStatus: string | null;
  statusReason: string | null;
  lastStatusUpdate: string | null;
  internalNotes: string | null;
  nextActionDeadline: string | null;
  finalStatus: string | null;
  finalReason: string | null;
  finalDate: string | null;
  user: {
    fullname: string;
    username: string;
    role: string;
  } | null;
  inquiries: Inquiry[];
}

interface Inquiry {
  id: string;
  accommodationTypes: string | null;
  transportTypes: string | null;
  mealNeeds: string | null;
  activities: string | null;
  additionalNeeds: string | null;
  pax: number | null;
  durationDays: number | null;
  durationNights: number | null;
  costing?: {
    items: CostingItem[];
    subtotal: number;
    tax: number;
    total: number;
  };
  paymentStatus?: {
    dpPaid: boolean;
    fullyPaid: boolean;
    invoiceUrl: string | null;
  };
}

interface CostingItem {
  id: string;
  title: string;
  qty: number;
  price: number;
}

interface Props {
  selectedLead: string | null;
  onClose: () => void;
}

export default function DetailOperationalModal({ selectedLead, onClose }: Props) {
  const [dataLead, setDataLead] = useState<Lead | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedLead) return;

    const fetchData = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/admin/operasional/deal-leads/${selectedLead}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });

        if (!res.ok) {
          throw new Error('Gagal mengambil data lead');
        }

        const data = await res.json();
        setDataLead(data);
      } catch (err) {
        console.error('Error fetching lead:', err);
        setError('Gagal memuat data lead');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [selectedLead]);

  // Format tanggal ke format Indonesia
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '';
    return new Date(dateString).toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  // Format rupiah
  const formatRupiah = (amount: number | null) => {
    if (!amount) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  if (!selectedLead) return null;

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl shadow-xl">
          <p className="text-gray-700">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
        <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md">
          <p className="text-red-600 mb-4">{error}</p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    );
  }

  // Ambil inquiry pertama (jika ada multiple inquiry, sesuaikan logic)
  const mainInquiry = dataLead?.inquiries?.[0];
  const costingItems = mainInquiry?.costing?.items || [];
  const costingTotal = mainInquiry?.costing?.total || 0;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-6xl rounded-2xl shadow-xl overflow-hidden">
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gray-50">
          <h2 className="text-lg font-semibold">
            Detail Operasional — {dataLead?.companyName || 'N/A'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-200 transition"
            aria-label="Tutup modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENT BODY */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* INFORMASI PAKET */}
          <div className="grid md:grid-cols-3 gap-4">
            <div className="rounded-xl border bg-gradient-to-br from-blue-50 to-blue-100 p-4">
              <h3 className="font-semibold text-blue-900 mb-2">Durasi</h3>
              <p className="text-2xl font-bold text-blue-700">
                {mainInquiry?.durationDays || 0}D / {mainInquiry?.durationNights || 0}N
              </p>
              <p className="text-sm text-blue-600">Hari / Malam</p>
            </div>

            <div className="rounded-xl border bg-gradient-to-br from-green-50 to-green-100 p-4">
              <h3 className="font-semibold text-green-900 mb-2">Peserta</h3>
              <p className="text-2xl font-bold text-green-700">
                {mainInquiry?.pax || dataLead?.estimatedPax || 0}
              </p>
              <p className="text-sm text-green-600">Orang</p>
            </div>

            <div className="rounded-xl border bg-gradient-to-br from-purple-50 to-purple-100 p-4">
              <h3 className="font-semibold text-purple-900 mb-2">Total Budget</h3>
              <p className="text-2xl font-bold text-purple-700">{formatRupiah(costingTotal)}</p>
              <p className="text-sm text-purple-600">Estimasi Total</p>
            </div>
          </div>

          {/* DETAIL PAKET TOUR */}
          <div className="rounded-xl border bg-gray-50 p-4">
            <h3 className="font-semibold mb-4 text-gray-800">Detail Paket Tour</h3>
            <div className="grid md:grid-cols-2 gap-4">
              {/* Akomodasi */}
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600 text-lg">🏨</span>
                  </div>
                  <h4 className="font-semibold text-gray-800">Akomodasi</h4>
                </div>
                {mainInquiry?.accommodationTypes ? (
                  <div className="space-y-2">
                    {mainInquiry.accommodationTypes.split(',').map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                        <span className="text-gray-700">{item.trim()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Belum ditentukan</p>
                )}
              </div>

              {/* Transportasi */}
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <span className="text-green-600 text-lg">🚌</span>
                  </div>
                  <h4 className="font-semibold text-gray-800">Transportasi</h4>
                </div>
                {mainInquiry?.transportTypes ? (
                  <div className="space-y-2">
                    {mainInquiry.transportTypes.split(',').map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                        <span className="text-gray-700">{item.trim()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Belum ditentukan</p>
                )}
              </div>

              {/* Makan */}
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <span className="text-orange-600 text-lg">🍽️</span>
                  </div>
                  <h4 className="font-semibold text-gray-800">Kebutuhan Makan</h4>
                </div>
                {mainInquiry?.mealNeeds ? (
                  <div className="space-y-2">
                    {mainInquiry.mealNeeds.split(',').map((item, idx) => (
                      <div key={idx} className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-orange-500 rounded-full"></span>
                        <span className="text-gray-700">{item.trim()}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-sm italic">Belum ditentukan</p>
                )}
              </div>

              {/* Aktivitas */}
              <div className="bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                    <span className="text-purple-600 text-lg">🎯</span>
                  </div>
                  <h4 className="font-semibold text-gray-800">Aktivitas</h4>
                </div>
                {mainInquiry?.activities ? (
                  <p className="text-gray-700 text-sm leading-relaxed">{mainInquiry.activities}</p>
                ) : (
                  <p className="text-gray-500 text-sm italic">Belum ditentukan</p>
                )}
              </div>
            </div>

            {/* Kebutuhan Tambahan */}
            {mainInquiry?.additionalNeeds && (
              <div className="mt-4 bg-white p-4 rounded-lg border">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center">
                    <span className="text-yellow-600 text-lg">📝</span>
                  </div>
                  <h4 className="font-semibold text-gray-800">Kebutuhan Tambahan</h4>
                </div>
                <p className="text-gray-700 text-sm leading-relaxed">
                  {mainInquiry.additionalNeeds}
                </p>
              </div>
            )}
          </div>

          {/* RUNDOWN */}
          <div className="rounded-xl border bg-gray-50 p-4">
            <h3 className="font-semibold mb-3 text-gray-800">Rundown Final</h3>
            <ul className="space-y-1 text-gray-700">
              <li>• Day 1 — Check-in Hotel</li>
              <li>• Day 2 — City Tour & Museum</li>
              <li>• Day 3 — Drop Airport</li>
            </ul>
          </div>

          {/* COSTING & VENDOR */}
          <div className="rounded-xl border bg-gray-50 p-4">
            <h3 className="font-semibold mb-3 text-gray-800">Costing & Vendor</h3>
            {dataLead && dataLead.inquiries.length > 0 ? (
              <>
                <div className="space-y-3">
                  {costingItems.map((item, index) => (
                    <div
                      key={item.id}
                      className="p-4 border rounded-lg bg-white shadow-sm hover:shadow-md transition"
                    >
                      <p className="font-medium text-gray-900">
                        {index + 1}. {item.title}
                      </p>
                      <p className="text-gray-700">
                        Quantity: <span className="font-semibold">{item.qty} unit</span>
                      </p>
                      <p className="text-gray-700">
                        Harga Satuan:{' '}
                        <span className="font-semibold">{formatRupiah(item.price)}</span>
                      </p>
                      <p className="text-gray-700">
                        Subtotal:{' '}
                        <span className="font-semibold">{formatRupiah(item.qty * item.price)}</span>
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 mt-4">
                  <p className="font-bold text-lg text-gray-800">
                    Total Costing: {formatRupiah(costingTotal)}
                  </p>
                </div>
              </>
            ) : (
              <p className="text-gray-500 italic">Tidak ada data costing ditemukan.</p>
            )}
          </div>

          {/* DATA INVOICE CLIENT */}
          <div className="flex flex-col rounded-xl border bg-gray-50 p-4 gap-4">
            <h3 className="font-semibold text-gray-800">Data Invoice Client</h3>

            {/* Penerima Invoice & Detail Invoice */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Penerima Invoice */}
              <div className="flex flex-col gap-2 border bg-white p-4 rounded-2xl">
                <p className="font-semibold">Penerima Invoice</p>
                <div className="border-t border-gray-300" />
                <FormInput
                  icon={<Building className="w-4 h-4" />}
                  labelName="Nama Perusahaan/Sekolah"
                  value={dataLead?.companyName || ''}
                />
                <FormInput
                  icon={<User className="w-4 h-4" />}
                  labelName="Nama PIC"
                  value={dataLead?.picName || ''}
                />
                <FormInput
                  icon={<Phone className="w-4 h-4" />}
                  labelName="Nomor Telepon"
                  value={dataLead?.contact || ''}
                />
                <FormInput
                  icon={<Mail className="w-4 h-4" />}
                  labelName="Email"
                  value={dataLead?.email || ''}
                />
              </div>

              {/* Detail Invoice */}
              <div className="flex flex-col gap-2 border bg-white p-4 rounded-2xl">
                <p className="font-semibold">Detail Invoice</p>
                <div className="border-t border-gray-300" />
                <FormInput
                  icon={<Hash className="w-4 h-4" />}
                  labelName="No. Invoice"
                  value={dataLead?.id || ''}
                />
                <FormInput
                  icon={<Calendar className="w-4 h-4" />}
                  labelName="Tanggal Invoice"
                  value={formatDate(dataLead?.inquiryDate || '')}
                />
                <FormInput
                  icon={<Calendar className="w-4 h-4" />}
                  labelName="Jatuh Tempo Pembayaran"
                  value={formatDate(dataLead?.proposalDate || '')}
                />
              </div>
            </div>

            {/* Detail Paket Tour */}
            <div className="flex flex-col gap-2 border bg-white p-4 rounded-2xl">
              <p className="font-semibold">Detail Paket Tour</p>
              <div className="border-t border-gray-300" />
              <FormInput
                icon={<Hash className="w-4 h-4" />}
                labelName="Nama Paket Tour"
                value={dataLead?.packageName || ''}
              />
              <FormInput
                icon={<MapPin className="w-4 h-4" />}
                labelName="Destinasi"
                value={dataLead?.destination || ''}
              />
              <FormInput
                icon={<Calendar className="w-4 h-4" />}
                labelName="Tanggal Keberangkatan"
                value={formatDate(dataLead?.estimatedDate || '')}
              />
              <FormInput
                icon={<Users className="w-4 h-4" />}
                labelName="Estimasi Jumlah Peserta"
                value={dataLead?.estimatedPax?.toString() || ''}
              />
              <FormInput
                icon={<User className="w-4 h-4" />}
                labelName="Nama Sales PIC"
                value={dataLead?.user?.fullname || ''}
              />
              <FormInput
                icon={<Hash className="w-4 h-4" />}
                labelName="No. Prospek/Deal"
                value={dataLead?.id || ''}
              />
            </div>

            {/* Rincian Biaya - Item */}
            <div className="flex flex-col gap-2 border bg-white p-4 rounded-2xl">
              <p className="font-semibold">Rincian Biaya</p>
              <div className="border-t border-gray-300" />
              <div className="w-full overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        No
                      </th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        Deskripsi Layanan
                      </th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        Jumlah Unit
                      </th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        Harga Satuan (Rp)
                      </th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        Subtotal (Rp)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {costingItems.length > 0 ? (
                      costingItems.map((item, index) => (
                        <tr key={item.id}>
                          <td className="py-3 px-4 text-gray-900">{index + 1}</td>
                          <td className="py-3 px-4 text-gray-900">{item.title}</td>
                          <td className="py-3 px-4 text-gray-900">{item.qty}</td>
                          <td className="py-3 px-4 text-gray-900">{formatRupiah(item.price)}</td>
                          <td className="py-3 px-4 text-gray-900">
                            {formatRupiah(item.qty * item.price)}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={5} className="py-4 px-4 text-center text-gray-500">
                          Belum ada data biaya
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Rincian Pembayaran */}
            <div className="flex flex-col gap-2 border bg-white p-4 rounded-2xl">
              <p className="font-semibold">Rincian Pembayaran</p>
              <div className="border-t border-gray-300" />
              <div className="w-full overflow-x-auto">
                <table className="min-w-full border text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        Deskripsi
                      </th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        Tanggal
                      </th>
                      <th className="py-3 px-4 text-left font-semibold text-gray-900 border-b">
                        Nominal (Rp)
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    <tr>
                      <td className="py-3 px-4 font-medium text-gray-900">Total Harga Jual</td>
                      <td className="py-3 px-4 text-gray-900"></td>
                      <td className="py-3 px-4 text-gray-900">{formatRupiah(costingTotal)}</td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-900">Pembayaran DP (50%)</td>
                      <td className="py-3 px-4 text-gray-900">
                        {formatDate(dataLead?.proposalDate || '')}
                      </td>
                      <td className="py-3 px-4 text-gray-900">
                        {formatRupiah(costingTotal * 0.5)}
                      </td>
                    </tr>
                    <tr>
                      <td className="py-3 px-4 text-gray-900">Pelunasan (50%)</td>
                      <td className="py-3 px-4 text-gray-900">-</td>
                      <td className="py-3 px-4 text-gray-900">
                        {formatRupiah(costingTotal * 0.5)}
                      </td>
                    </tr>
                  </tbody>
                  <tfoot className="bg-gray-50 border-t-2">
                    <tr>
                      <td className="py-3 px-4 font-semibold text-gray-900">Sisa Pembayaran</td>
                      <td className="py-3 px-4"></td>
                      <td className="py-3 px-4 font-semibold text-gray-900">
                        {formatRupiah(
                          mainInquiry?.paymentStatus?.fullyPaid ? 0 : costingTotal * 0.5
                        )}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          </div>

          {/* UPLOAD SECTION */}
          <div className="grid md:grid-cols-2 gap-4">
            {/* Upload Invoice DP */}
            <div className="flex flex-col rounded-xl border bg-gray-50 p-4 gap-4">
              <h3 className="font-semibold text-gray-800">Upload Invoice DP 50%</h3>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="border p-2 rounded-lg w-full bg-white hover:border-gray-400 transition cursor-pointer"
              />
              <button className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition">
                Upload Invoice DP
              </button>
            </div>

            {/* Upload Invoice Pelunasan */}
            <div className="flex flex-col rounded-xl border bg-gray-50 p-4 gap-4">
              <h3 className="font-semibold text-gray-800">Upload Invoice Pelunasan</h3>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                className="border p-2 rounded-lg w-full bg-white hover:border-gray-400 transition cursor-pointer"
              />
              <button className="px-4 py-2 rounded-lg bg-green-600 text-white hover:bg-green-700 transition">
                Upload Invoice Pelunasan
              </button>
            </div>
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end px-6 py-4 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-lg border hover:bg-gray-100 transition"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
}
