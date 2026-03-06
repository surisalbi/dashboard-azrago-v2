// app/dashboard/sales/inquiry/AddInquiryModal.tsx

'use client';

import { useEffect, useState } from 'react';
import { X, Building, ChevronRight, Check, ArrowLeft } from 'lucide-react';
import StepSelectLead from './StepSelectedLead';
import StepInquiryForm from './StepInquiryForm';
import { toast } from 'sonner';

// Import types dari types/data.ts
import { Lead as LeadType, ApiResponse } from '@/types/data';

interface AddInquiryModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
}

export default function AddInquiryModal({ open, onClose, onSave }: AddInquiryModalProps) {
  const [leads, setLeads] = useState<LeadType[]>([]);
  const [selectedLead, setSelectedLead] = useState<LeadType | null>(null);
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Get sales ID from localStorage or session
  const getSalesId = (): number => {
    try {
      // Coba dari localStorage
      const storedUser = localStorage.getItem('user');
      if (storedUser) {
        const user = JSON.parse(storedUser);
        if (user?.id) return Number(user.id);
      }

      // Coba dari sessionStorage
      const sessionUser = sessionStorage.getItem('user');
      if (sessionUser) {
        const user = JSON.parse(sessionUser);
        if (user?.id) return Number(user.id);
      }

      // Fallback to userId from localStorage (legacy)
      const userId = localStorage.getItem('userId');
      if (userId) return Number(userId);

      return 0;
    } catch (error) {
      console.error('Error getting sales ID:', error);
      return 0;
    }
  };

  const salesId = getSalesId();

  useEffect(() => {
    if (open) {
      setStep(1);
      setSelectedLead(null);
      setLeads([]);
      setSubmitting(false);
      fetchLeads();
    }
  }, [open]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/sales/leads');

      if (!res.ok) {
        throw new Error('Gagal memuat data leads');
      }

      const result: ApiResponse<LeadType[]> = await res.json();

      if (result.success && result.data) {
        // Filter leads yang belum memiliki inquiry atau masih dalam status aktif
        const activeLeads = result.data.filter(
          (lead) =>
            !lead.finalStatus ||
            lead.finalStatus === 'HOLD' ||
            lead.leadStatus === 'HOT' ||
            lead.leadStatus === 'WARM'
        );

        setLeads(activeLeads);

        if (activeLeads.length === 0) {
          toast.info('Tidak ada lead yang tersedia untuk dibuat inquiry');
        }
      } else {
        throw new Error(result.message || 'Gagal memuat data leads');
      }
    } catch (err: any) {
      console.error('Fetch leads error:', err);
      toast.error(err.message || 'Gagal memuat data leads');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setStep(1);
    setSelectedLead(null);
    setSubmitting(false);
    onClose();
  };

  // Update handleSuccess untuk menggunakan onSave
  const handleSuccess = async (inquiryData: any) => {
    setSubmitting(true);
    try {
      await onSave(inquiryData);
      // onSave akan menutup modal di parent component
    } catch (error) {
      // Error sudah di-handle di parent component
      setSubmitting(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-6xl bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-300">
        {/* HEADER */}
        <div className="px-8 py-5 flex justify-between items-center bg-gradient-to-r from-blue-600 to-indigo-600">
          <div className="flex items-center gap-4">
            <div className="p-2.5 bg-white/20 backdrop-blur-sm rounded-xl shadow-sm">
              <Building className="text-white" size={26} />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white tracking-tight">Buat Inquiry Baru</h2>
              <p className="text-sm text-blue-100 mt-1">
                Buat inquiry baru dari lead yang tersedia
              </p>
            </div>
          </div>

          <button
            onClick={handleClose}
            className="hover:bg-white/20 transition-all rounded-full p-2.5"
            aria-label="Tutup modal"
          >
            <X size={24} className="text-white" />
          </button>
        </div>

        {/* STEP INDICATOR - Improved Design */}
        <div className="px-8 py-5 border-b border-gray-100 bg-gradient-to-b from-gray-50 to-white">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8 lg:gap-6">
            {/* STEP 1 */}
            <div className="flex items-center gap-4 w-full lg:w-auto">
              <div className="relative">
                <div
                  className={`
                    w-14 h-14 flex items-center justify-center rounded-full text-base font-bold
                    transition-all duration-300 border-2 shadow-lg
                    ${
                      step === 1
                        ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-blue-700 shadow-blue-200'
                        : 'bg-white text-gray-500 border-gray-300 shadow-gray-200'
                    }
                    ${step > 1 ? 'bg-gradient-to-br from-green-500 to-emerald-500 text-white border-green-600 shadow-green-200' : ''}
                  `}
                >
                  {step > 1 ? <Check size={24} className="font-bold" /> : '1'}
                </div>
                {step === 1 && (
                  <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
                    <div className="w-3 h-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full animate-pulse shadow-lg"></div>
                  </div>
                )}
              </div>

              <div className="space-y-2 flex-1">
                <span
                  className={`text-base font-bold block transition-all duration-300 ${
                    step === 1 ? 'text-blue-700' : step > 1 ? 'text-green-600' : 'text-gray-500'
                  }`}
                >
                  Pilih Lead
                </span>
                <span className="text-xs text-gray-500 block">
                  Pilih lead dari database untuk inquiry
                </span>
              </div>
            </div>

            {/* CONNECTOR LINE - Desktop */}
            <div className="hidden lg:block flex-1 relative">
              <div className="absolute inset-0 flex items-center">
                <div
                  className={`h-1 w-full rounded-full transition-all duration-500 ${
                    step >= 2
                      ? 'bg-gradient-to-r from-green-400 to-emerald-400 shadow-sm'
                      : 'bg-gradient-to-r from-gray-200 to-gray-300'
                  }`}
                />
              </div>
              <div className="relative flex justify-center">
                <div
                  className={`w-8 h-8 rounded-full border-2 flex items-center justify-center transition-all duration-300 shadow-sm ${
                    step >= 2
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 border-green-600 shadow-green-300'
                      : 'bg-white border-gray-300 shadow-gray-200'
                  }`}
                >
                  {step >= 2 && <ChevronRight size={16} className="text-white" />}
                </div>
              </div>
            </div>

            {/* MOBILE SEPARATOR */}
            <div className="lg:hidden w-full">
              <div className="h-px bg-gradient-to-r from-gray-200 to-gray-300"></div>
            </div>

            {/* STEP 2 */}
            <div className="flex items-center gap-4 w-full lg:w-auto">
              <div className="relative">
                <div
                  className={`
                    w-14 h-14 flex items-center justify-center rounded-full text-base font-bold
                    transition-all duration-300 border-2 shadow-lg
                    ${
                      step === 2
                        ? 'bg-gradient-to-br from-blue-600 to-indigo-600 text-white border-blue-700 shadow-blue-200'
                        : 'bg-white text-gray-500 border-gray-300 shadow-gray-200'
                    }
                  `}
                >
                  2
                </div>
                {step === 2 && (
                  <div className="absolute -bottom-3 left-1/2 transform -translate-x-1/2">
                    <div className="w-3 h-3 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full animate-pulse shadow-lg"></div>
                  </div>
                )}
              </div>

              <div className="space-y-2 flex-1">
                <span
                  className={`text-base font-bold block transition-all duration-300 ${
                    step === 2 ? 'text-blue-700' : 'text-gray-500'
                  }`}
                >
                  Detail Inquiry
                </span>
                <span className="text-xs text-gray-500 block">
                  Lengkapi detail inquiry yang diperlukan
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* PROGRESS BAR */}
        <div className="px-8 py-2 bg-gradient-to-r from-gray-50 to-blue-50">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-blue-600 to-indigo-600 h-2 rounded-full transition-all duration-500"
              style={{ width: step === 1 ? '50%' : '100%' }}
            ></div>
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>Step {step} dari 2</span>
            <span>{step === 1 ? 'Pilih Lead' : 'Detail Inquiry'}</span>
          </div>
        </div>

        {/* BODY AREA */}
        <div className="overflow-y-auto flex-1 p-6 md:p-8 bg-gradient-to-b from-white to-gray-50">
          {loading && step === 1 ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="relative mb-6">
                <div className="w-24 h-24 border-4 border-blue-100 rounded-full"></div>
                <div className="absolute top-0 left-0 w-24 h-24 border-4 border-gradient-to-r from-blue-600 to-indigo-600 border-t-transparent rounded-full animate-spin"></div>
              </div>
              <p className="text-xl font-semibold text-gray-800 mb-2">Memuat Data Leads</p>
              <p className="text-sm text-gray-500">Menyiapkan data leads yang tersedia...</p>
              <div className="mt-4 text-xs text-gray-400">
                <p>• Filtering leads aktif</p>
                <p>• Loading data dari server</p>
                <p>• Memvalidasi data</p>
              </div>
            </div>
          ) : step === 1 ? (
            <>
              <div className="mb-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl shadow-sm">
                    <Building size={24} className="text-white" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">Pilih Lead untuk Inquiry</h3>
                    <p className="text-sm text-gray-600">
                      Pilih salah satu lead dari daftar di bawah untuk dibuatkan inquiry. Data akan
                      otomatis terisi.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                    <div className="text-sm font-medium text-blue-700 mb-1">Total Leads</div>
                    <div className="text-2xl font-bold text-gray-900">{leads.length}</div>
                    <div className="text-xs text-gray-500">Lead tersedia</div>
                  </div>
                  <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4">
                    <div className="text-sm font-medium text-indigo-700 mb-1">Lead Terpilih</div>
                    <div className="text-2xl font-bold text-gray-900">{selectedLead ? 1 : 0}</div>
                    <div className="text-xs text-gray-500">Siap untuk inquiry</div>
                  </div>
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4">
                    <div className="text-sm font-medium text-blue-700 mb-1">Sales ID</div>
                    <div className="text-2xl font-bold text-gray-900">{salesId}</div>
                    <div className="text-xs text-gray-500">Anda sebagai sales</div>
                  </div>
                </div>
              </div>
              <StepSelectLead
                leads={leads}
                selectedLead={selectedLead}
                setSelectedLead={setSelectedLead}
                next={() => {
                  if (!selectedLead) {
                    toast.warning('Pilih lead terlebih dahulu');
                    return;
                  }
                  setStep(2);
                }}
              />
            </>
          ) : step === 2 && selectedLead ? (
            <>
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-xl shadow-sm">
                      <Building size={24} className="text-white" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">Detail Inquiry</h3>
                      <p className="text-sm text-gray-600">
                        Lengkapi detail inquiry untuk lead yang dipilih:{' '}
                        <span className="font-semibold text-blue-600">
                          {selectedLead.companyName || selectedLead.picName}
                        </span>
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={() => setStep(1)}
                    className="px-4 py-2 border border-blue-200 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors font-medium flex items-center gap-2 text-sm"
                  >
                    <ArrowLeft size={16} />
                    Ubah Lead
                  </button>
                </div>

                {/* Lead Info Card */}
                <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-bold text-gray-900 text-lg">Lead yang Dipilih</h4>
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-3 py-1 text-xs font-medium rounded-full ${
                          selectedLead.leadStatus === 'HOT'
                            ? 'bg-red-100 text-red-800'
                            : selectedLead.leadStatus === 'WARM'
                              ? 'bg-orange-100 text-orange-800'
                              : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {selectedLead.leadStatus}
                      </span>
                      <span className="text-xs text-gray-500">Lead ID: {selectedLead.id}</span>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <div className="text-xs text-gray-500 mb-1">PIC</div>
                      <div className="font-semibold text-gray-900">{selectedLead.picName}</div>
                      <div className="text-sm text-gray-600">{selectedLead.picPosition || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Perusahaan</div>
                      <div className="font-semibold text-gray-900">
                        {selectedLead.companyName || '-'}
                      </div>
                      <div className="text-sm text-gray-600">{selectedLead.clientType || '-'}</div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 mb-1">Kontak</div>
                      <div className="font-semibold text-gray-900">{selectedLead.contact}</div>
                      <div className="text-sm text-gray-600">{selectedLead.email || '-'}</div>
                    </div>
                  </div>
                </div>
              </div>
              <StepInquiryForm
                selectedLead={selectedLead}
                salesId={salesId.toString()}
                onSave={handleSuccess}
                back={() => setStep(1)}
                submitting={submitting}
              />
            </>
          ) : (
            <div className="text-center py-16">
              <div className="w-24 h-24 bg-gradient-to-br from-red-100 to-pink-100 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <X size={48} className="text-gradient-to-r from-red-500 to-pink-500" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Terjadi Kesalahan</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">
                Data lead tidak ditemukan atau terjadi kesalahan saat memuat data.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all font-medium shadow-sm"
                >
                  Kembali ke Pilih Lead
                </button>
                <button
                  onClick={handleClose}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                >
                  Tutup Modal
                </button>
              </div>
            </div>
          )}
        </div>

        {/* FOOTER */}
        <div className="px-6 md:px-8 py-5 border-t border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50/50 backdrop-blur-sm">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-sm text-gray-600">
              {step === 1 ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                    <span className="font-medium text-gray-800">{leads.length}</span>
                    <span className="text-gray-600">lead tersedia</span>
                  </div>
                  {selectedLead && (
                    <div className="flex items-center gap-1">
                      <div className="w-2 h-2 rounded-full bg-green-500"></div>
                      <span className="font-medium text-blue-600">1 lead terpilih</span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 bg-white border border-blue-200 rounded-lg shadow-sm">
                    <span className="text-gray-800 font-medium">Sales ID:</span>
                    <span className="ml-2 font-bold text-blue-600">{salesId || 'Not found'}</span>
                  </div>
                  <div className="text-sm text-gray-500">Step {step} dari 2 • Detail Inquiry</div>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <button
                onClick={handleClose}
                className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium flex items-center justify-center gap-2 shadow-sm"
              >
                <X size={16} />
                Batalkan
              </button>

              {step === 1 ? (
                <button
                  onClick={() => {
                    if (!selectedLead) {
                      toast.warning('Pilih lead terlebih dahulu');
                      return;
                    }
                    setStep(2);
                  }}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium flex items-center justify-center gap-2 shadow-lg hover:shadow-xl disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed disabled:shadow-none"
                  disabled={!selectedLead}
                >
                  Lanjut ke Detail Inquiry
                  <ChevronRight size={20} />
                </button>
              ) : (
                <button
                  onClick={() => setStep(1)}
                  className="px-6 py-3 border-2 border-blue-300 text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors font-medium flex items-center justify-center gap-2 shadow-sm"
                >
                  <ArrowLeft size={16} />
                  Kembali ke Pilih Lead
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
