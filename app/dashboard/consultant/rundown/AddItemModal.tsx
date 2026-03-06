// app/dashboard/consultant/rundown/AddItemModal.tsx

'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import {
  X,
  Clock,
  FileText,
  Hotel,
  Bus,
  UtensilsCrossed,
  MapPin,
  Ticket,
  Loader2,
  Link as LinkIcon,
} from 'lucide-react';

// Import types dari types/data.ts
import {
  RundownItem as RundownItemType,
  RundownCategory as RundownCategoryType,
  Hotel as HotelType,
  Bus as BusType,
  RentalCar as RentalCarType,
  Resto as RestoType,
  TouristSpot as TouristSpotType,
  AttractionTicket as AttractionTicketType,
  Package as PackageType,
} from '@/types/data';

// Type untuk item yang bisa diedit (tanpa properti sistem)
type EditableRundownItem = Omit<RundownItemType, 'id' | 'dayId' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};

// Union type untuk semua jenis reference
type ReferenceItem =
  | (HotelType & { type: 'HOTEL' })
  | (BusType & { type: 'TRANSPORT' })
  | (RentalCarType & { type: 'TRANSPORT' })
  | (RestoType & { type: 'RESTO' })
  | (TouristSpotType & { type: 'TOURIST_SPOT' })
  | (AttractionTicketType & { type: 'ATTRACTION' })
  | (PackageType & { type: 'ATTRACTION' });

// Type untuk simplify display
type SimpleReferenceItem = {
  id: number;
  displayName: string;
  info?: string;
  type: string;
};

type Props = {
  open: boolean;
  onClose: () => void;
  onSave: (item: EditableRundownItem) => void;
  initialData?: EditableRundownItem;
  isEditMode?: boolean;
};

export default function AddItemModal({
  open,
  onClose,
  onSave,
  initialData,
  isEditMode = false,
}: Props) {
  const [form, setForm] = useState<EditableRundownItem>(
    initialData || {
      time: undefined,
      title: '',
      notes: undefined,
      order: 0,
      category: 'FREE_TEXT' as RundownCategoryType,
      referenceId: undefined,
      referenceType: undefined,
    }
  );

  const [refs, setRefs] = useState<SimpleReferenceItem[]>([]);
  const [loadingRefs, setLoadingRefs] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Use refs to track previous values and avoid cascading renders
  const prevCategoryRef = useRef<RundownCategoryType>('FREE_TEXT');
  const isMounted = useRef(false);

  // Helper to convert reference item to simple display item
  const convertToSimpleReference = (
    item: any,
    category: RundownCategoryType
  ): SimpleReferenceItem => {
    let displayName = '';
    let info = '';

    switch (category) {
      case 'HOTEL':
        displayName = item.name || `Hotel ${item.id}`;
        info = [item.city, item.price && `Rp ${item.price.toLocaleString('id-ID')}`]
          .filter(Boolean)
          .join(' • ');
        break;

      case 'TRANSPORT':
        if (item.provider) {
          displayName = item.provider;
          info = [item.city, item.seatCount && `${item.seatCount} seat`]
            .filter(Boolean)
            .join(' • ');
        } else if (item.brand) {
          displayName = `${item.brand} ${item.model || ''}`.trim();
          info = [
            item.city,
            item.pricePerDay && `Rp ${item.pricePerDay.toLocaleString('id-ID')}/hari`,
          ]
            .filter(Boolean)
            .join(' • ');
        }
        break;

      case 'RESTO':
        displayName = item.name || `Resto ${item.id}`;
        info = [item.city, item.price && `Rp ${item.price.toLocaleString('id-ID')}`]
          .filter(Boolean)
          .join(' • ');
        break;

      case 'TOURIST_SPOT':
        displayName = item.name || `Tourist Spot ${item.id}`;
        info = [item.city, item.ticket && `Tiket: Rp ${item.ticket.toLocaleString('id-ID')}`]
          .filter(Boolean)
          .join(' • ');
        break;

      case 'ATTRACTION':
        displayName = item.name || `Attraction ${item.id}`;
        info = [item.location, item.price && `Rp ${item.price.toLocaleString('id-ID')}`]
          .filter(Boolean)
          .join(' • ');
        break;

      default:
        displayName = item.name || item.title || `Item ${item.id}`;
        break;
    }

    return {
      id: item.id,
      displayName,
      info,
      type: category,
    };
  };

  // Separate effect for fetching references
  useEffect(() => {
    if (!open) return;

    const fetchReferences = async () => {
      if (form.category === 'FREE_TEXT') {
        if (refs.length > 0) {
          setRefs([]);
        }
        return;
      }

      // Skip if category hasn't changed
      if (form.category === prevCategoryRef.current && refs.length > 0) {
        return;
      }

      setLoadingRefs(true);
      try {
        // Map category to API endpoint
        const categoryMap: Record<RundownCategoryType, string> = {
          HOTEL: 'hotels',
          TRANSPORT: 'transports', // atau bisa buses dan rental-cars terpisah
          RESTO: 'restaurants',
          TOURIST_SPOT: 'tourist-spots',
          ATTRACTION: 'attractions',
          FREE_TEXT: '',
        };

        const endpoint = categoryMap[form.category];
        if (!endpoint) {
          setRefs([]);
          return;
        }

        const response = await fetch(`/api/reference/${endpoint}`);

        if (!response.ok) {
          throw new Error('Failed to fetch references');
        }

        const result = await response.json();
        const items = result.data || result || [];

        if (Array.isArray(items)) {
          // Convert to simple display items
          const simpleItems = items.map((item: any) =>
            convertToSimpleReference(item, form.category)
          );
          setRefs(simpleItems);
          prevCategoryRef.current = form.category;
        } else {
          setRefs([]);
        }
      } catch (error) {
        console.error('Error fetching references:', error);
        setRefs([]);
      } finally {
        setLoadingRefs(false);
      }
    };

    const timer = setTimeout(() => {
      fetchReferences();
    }, 0);

    return () => clearTimeout(timer);
  }, [form.category, open, refs.length]);

  // Separate effect for resetting form when modal closes
  useEffect(() => {
    if (!open && !initialData) {
      setTimeout(() => {
        setForm({
          time: undefined,
          title: '',
          notes: undefined,
          order: 0,
          category: 'FREE_TEXT' as RundownCategoryType,
          referenceId: undefined,
          referenceType: undefined,
        });
        setErrors({});
      }, 0);
    }

    if (open && initialData && !isMounted.current) {
      isMounted.current = true;
      setForm(initialData);
    }

    if (!open) {
      isMounted.current = false;
    }
  }, [open, initialData]);

  const validate = useCallback((): boolean => {
    const newErrors: Record<string, string> = {};

    if (!form.title.trim()) {
      newErrors.title = 'Judul aktivitas wajib diisi';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [form.title]);

  const handleSubmit = useCallback(() => {
    if (!validate()) return;

    // Prepare data for save
    const itemToSave: EditableRundownItem = {
      time: form.time || undefined,
      title: form.title,
      notes: form.notes || undefined,
      order: form.order,
      category: form.category,
      referenceId: form.referenceId || undefined,
      referenceType: form.referenceType || undefined,
    };

    // Include ID if in edit mode
    if (isEditMode && form.id) {
      itemToSave.id = form.id;
    }

    onSave(itemToSave);
    onClose();
  }, [validate, onSave, form, onClose, isEditMode]);

  const handleCategoryChange = useCallback(
    (category: RundownCategoryType) => {
      setForm({
        ...form,
        category,
        referenceId: undefined,
        referenceType: undefined,
      });
    },
    [form]
  );

  const categoryOptions = [
    { value: 'FREE_TEXT' as RundownCategoryType, label: 'Free Text', icon: <FileText size={16} /> },
    { value: 'HOTEL' as RundownCategoryType, label: 'Hotel', icon: <Hotel size={16} /> },
    { value: 'TRANSPORT' as RundownCategoryType, label: 'Transport', icon: <Bus size={16} /> },
    {
      value: 'RESTO' as RundownCategoryType,
      label: 'Restaurant',
      icon: <UtensilsCrossed size={16} />,
    },
    {
      value: 'TOURIST_SPOT' as RundownCategoryType,
      label: 'Tourist Spot',
      icon: <MapPin size={16} />,
    },
    { value: 'ATTRACTION' as RundownCategoryType, label: 'Attraction', icon: <Ticket size={16} /> },
  ];

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white rounded-xl w-full max-w-lg shadow-2xl animate-in zoom-in-95 duration-200">
        {/* HEADER */}
        <div className="flex items-center justify-between px-6 py-4 border-b bg-gradient-to-r from-indigo-50 to-purple-50">
          <h3 className="text-lg font-semibold text-gray-900">
            {isEditMode ? 'Edit Activity' : 'Add Activity'}
          </h3>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white transition-colors text-gray-500 hover:text-gray-700"
          >
            <X size={20} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="px-6 py-5 space-y-4 max-h-[70vh] overflow-y-auto">
          {/* TIME */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
              <Clock size={16} className="text-gray-400" />
              Waktu (Optional)
            </label>
            <input
              type="time"
              value={form.time || ''}
              onChange={(e) => setForm({ ...form, time: e.target.value || undefined })}
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
            />
          </div>

          {/* CATEGORY */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Kategori</label>
            <div className="grid grid-cols-2 gap-2">
              {categoryOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => handleCategoryChange(option.value)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg border-2 text-sm font-medium transition-all ${
                    form.category === option.value
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-700'
                  }`}
                >
                  {option.icon}
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* TITLE */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Judul Aktivitas <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="Contoh: Check-in Hotel, Makan siang, dst."
              className={`w-full border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent ${
                errors.title ? 'border-red-300 bg-red-50' : 'border-gray-300'
              }`}
            />
            {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
          </div>

          {/* REFERENCE */}
          {form.category !== 'FREE_TEXT' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                <LinkIcon size={16} className="text-gray-400" />
                Reference (Optional)
              </label>
              {loadingRefs ? (
                <div className="flex items-center justify-center py-4 text-gray-500">
                  <Loader2 className="animate-spin mr-2" size={16} />
                  <span className="text-sm">Loading references...</span>
                </div>
              ) : refs.length > 0 ? (
                <div className="space-y-2">
                  <select
                    value={form.referenceId ?? ''}
                    onChange={(e) => {
                      const value = e.target.value;
                      const selectedItem = value
                        ? refs.find((r) => r.id.toString() === value)
                        : null;

                      setForm({
                        ...form,
                        referenceId: value ? Number(value) : undefined,
                        referenceType: value ? form.category.toLowerCase() : undefined,
                      });
                    }}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                  >
                    <option value="">-- Pilih reference --</option>
                    {refs.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.displayName}
                      </option>
                    ))}
                  </select>

                  {form.referenceId && (
                    <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded-lg border border-gray-200">
                      {(() => {
                        const selected = refs.find((r) => r.id === form.referenceId);
                        return selected ? (
                          <>
                            <div className="font-medium text-gray-700">{selected.displayName}</div>
                            {selected.info && <div className="mt-1">{selected.info}</div>}
                          </>
                        ) : null;
                      })()}
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-sm text-gray-500 italic py-2 px-4 bg-gray-50 rounded-lg border border-gray-200">
                  Tidak ada reference tersedia untuk kategori ini
                </div>
              )}
            </div>
          )}

          {/* NOTES */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Keterangan (Optional)
            </label>
            <textarea
              value={form.notes || ''}
              onChange={(e) => setForm({ ...form, notes: e.target.value || undefined })}
              rows={4}
              placeholder="Tambahkan detail atau catatan penting..."
              className="w-full border border-gray-300 rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
            />
          </div>
        </div>

        {/* FOOTER */}
        <div className="flex justify-end gap-3 px-6 py-4 border-t bg-gray-50">
          <button
            onClick={onClose}
            className="px-5 py-2.5 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors text-sm font-medium"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-5 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium shadow-sm hover:shadow-md"
          >
            {isEditMode ? 'Save Changes' : 'Add Activity'}
          </button>
        </div>
      </div>
    </div>
  );
}
