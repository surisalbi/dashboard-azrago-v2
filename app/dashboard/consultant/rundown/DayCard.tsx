// app/dashboard/consultant/rundown/DayCard.tsx

'use client';

import { useState, useCallback, useEffect } from 'react';
import { DndContext, closestCenter, DragEndEvent } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { Plus, Calendar, Edit3, Trash2, Lock, AlertCircle, GripVertical } from 'lucide-react';
import AddItemModal from './AddItemModal';
import RundownItemRow from './RundownItem';
import { toast } from 'sonner';

// Import types dari types/data.ts
import {
  RundownDay as RundownDayType,
  RundownItem as RundownItemType,
  RundownCategory as RundownCategoryType,
} from '@/types/data';

// Type untuk item yang bisa diedit (untuk AddItemModal)
type EditableRundownItem = Omit<RundownItemType, 'id' | 'dayId' | 'createdAt' | 'updatedAt'> & {
  id?: string;
};

type Props = {
  day: RundownDayType;
  isLocked: boolean;
  onReload: () => void;
};

export default function DayCard({ day, isLocked, onReload }: Props) {
  const [openAdd, setOpenAdd] = useState(false);
  const [openEditDay, setOpenEditDay] = useState(false);
  const [localItems, setLocalItems] = useState<RundownItemType[]>(day.items || []);
  const [isDeleting, setIsDeleting] = useState(false);

  // Day edit form
  const [dayForm, setDayForm] = useState({
    title: day.title || '',
    date: day.date ? new Date(day.date).toISOString().split('T')[0] : '',
  });

  // Update localItems when day.items changes
  useEffect(() => {
    setLocalItems(day.items || []);
  }, [day.items]);

  // ===============================
  // UPDATE DAY
  // ===============================
  const handleUpdateDay = useCallback(async () => {
    try {
      const res = await fetch('/api/consultant/rundown/day', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dayId: day.id,
          title: dayForm.title.trim() || null,
          date: dayForm.date || null,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Gagal update day');
      }

      toast.success('Day berhasil diupdate');
      setOpenEditDay(false);
      onReload();
    } catch (err: any) {
      toast.error(err.message);
    }
  }, [day.id, dayForm.title, dayForm.date, onReload]);

  // ===============================
  // DELETE DAY
  // ===============================
  const handleDeleteDay = useCallback(async () => {
    if (!confirm(`Hapus Day ${day.dayNumber}? Semua aktivitas akan terhapus.`)) return;

    setIsDeleting(true);
    try {
      const res = await fetch(`/api/consultant/rundown/day?dayId=${day.id}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.message || 'Gagal hapus day');
      }

      toast.success('Day berhasil dihapus');
      onReload();
    } catch (err: any) {
      toast.error(err.message);
      setIsDeleting(false);
    }
  }, [day.id, day.dayNumber, onReload]);

  // ===============================
  // ADD ITEM
  // ===============================
  const handleAdd = useCallback(
    async (item: EditableRundownItem) => {
      try {
        // Prepare data for API
        const itemData = {
          dayId: day.id,
          time: item.time || null,
          title: item.title,
          notes: item.notes || null,
          order: item.order,
          category: item.category,
          referenceId: item.referenceId || null,
          referenceType: item.referenceType || null,
        };

        const res = await fetch('/api/consultant/rundown/item', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || 'Gagal menambah item');
        }

        toast.success('Activity berhasil ditambahkan');
        onReload();
      } catch (err: any) {
        toast.error(err.message);
      }
    },
    [day.id, onReload]
  );

  // ===============================
  // UPDATE ITEM
  // ===============================
  const handleUpdate = useCallback(
    async (item: EditableRundownItem & { id?: string }) => {
      try {
        // Pastikan item memiliki id
        if (!item.id) {
          throw new Error('Item ID tidak ditemukan');
        }

        // Prepare data for API
        const itemData = {
          itemId: item.id,
          time: item.time || null,
          title: item.title,
          notes: item.notes || null,
          order: item.order,
          category: item.category,
          referenceId: item.referenceId || null,
          referenceType: item.referenceType || null,
        };

        const res = await fetch('/api/consultant/rundown/item', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(itemData),
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || 'Gagal update item');
        }

        toast.success('Activity berhasil diupdate');
        onReload();
      } catch (err: any) {
        toast.error(err.message);
      }
    },
    [onReload]
  );

  // ===============================
  // DELETE ITEM
  // ===============================
  const handleDelete = useCallback(
    async (itemId: string) => {
      if (!confirm('Hapus activity ini?')) return;

      try {
        const res = await fetch(`/api/consultant/rundown/item?itemId=${itemId}`, {
          method: 'DELETE',
        });

        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || 'Gagal hapus item');
        }

        toast.success('Activity berhasil dihapus');
        onReload();
      } catch (err: any) {
        toast.error(err.message);
      }
    },
    [onReload]
  );

  // ===============================
  // DRAG END HANDLER
  // ===============================
  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      const { active, over } = event;

      if (!over || active.id === over.id) return;

      const oldIndex = localItems.findIndex((i) => i.id === active.id);
      const newIndex = localItems.findIndex((i) => i.id === over.id);

      if (oldIndex === -1 || newIndex === -1) return;

      const reordered = arrayMove(localItems, oldIndex, newIndex);

      // Update order for all items
      const updatedItems = reordered.map((item, index) => ({
        ...item,
        order: index,
      }));

      setLocalItems(updatedItems);

      // Update order di backend
      try {
        const res = await fetch('/api/consultant/rundown/item', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dayId: day.id,
            items: updatedItems.map((item) => ({
              id: item.id,
              order: item.order,
            })),
          }),
        });

        if (!res.ok) throw new Error('Gagal reorder');

        toast.success('Urutan berhasil diubah', { duration: 2000 });
      } catch (err: any) {
        toast.error(err.message);
        setLocalItems(day.items || []); // Rollback
      }
    },
    [localItems, day.id, day.items]
  );

  // ===============================
  // HELPER FUNCTIONS
  // ===============================
  const getCategoryLabel = (category: RundownCategoryType): string => {
    const labels: Record<RundownCategoryType, string> = {
      HOTEL: 'Hotel',
      TRANSPORT: 'Transport',
      RESTO: 'Resto',
      TOURIST_SPOT: 'Wisata',
      ATTRACTION: 'Atraksi',
      FREE_TEXT: 'Text',
    };
    return labels[category] || category;
  };

  const formatDate = (dateString: string | Date | null | undefined): string => {
    if (!dateString) return '';
    try {
      const date = typeof dateString === 'string' ? new Date(dateString) : dateString;
      if (isNaN(date.getTime())) return '';
      return date.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  // ===============================
  // LOCKED STATE
  // ===============================
  if (isLocked) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-gray-50 to-gray-100 border-b flex items-center gap-3">
          <Lock size={18} className="text-gray-400" />
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900">
              Day {day.dayNumber}
              {day.title && <span className="text-gray-600 ml-2">— {day.title}</span>}
            </h3>
            {day.date && <p className="text-xs text-gray-500 mt-0.5">{formatDate(day.date)}</p>}
          </div>
          <span className="px-3 py-1 bg-gray-200 text-gray-600 text-xs rounded-full font-medium">
            Locked
          </span>
        </div>

        <div className="divide-y divide-gray-100">
          {(day.items?.length || 0) === 0 ? (
            <div className="px-6 py-8 text-center">
              <AlertCircle className="mx-auto text-gray-300 mb-2" size={32} />
              <p className="text-gray-400 text-sm">Tidak ada aktivitas</p>
            </div>
          ) : (
            day.items?.map((item) => (
              <div key={item.id} className="px-6 py-4">
                <div className="flex items-start gap-3">
                  {item.time && (
                    <span className="text-sm font-semibold text-indigo-600 min-w-[60px]">
                      {item.time}
                    </span>
                  )}
                  <div className="flex-1">
                    <p className="text-sm font-medium text-gray-900">{item.title}</p>
                    {item.notes && (
                      <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.notes}</p>
                    )}
                    <span className="inline-block mt-2 px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                      {getCategoryLabel(item.category)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    );
  }

  // ===============================
  // EDITABLE STATE
  // ===============================
  return (
    <>
      <div className="bg-white rounded-xl shadow-sm border-2 border-gray-200 hover:border-indigo-300 transition-colors overflow-hidden">
        <div className="px-6 py-4 bg-gradient-to-r from-indigo-50 to-purple-50 border-b flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1">
            <GripVertical size={18} className="text-gray-400" />
            <div className="flex-1">
              <h3 className="font-semibold text-gray-900">
                Day {day.dayNumber}
                {day.title && <span className="text-gray-600 ml-2">— {day.title}</span>}
              </h3>
              {day.date && (
                <p className="text-xs text-gray-500 mt-0.5 flex items-center gap-1">
                  <Calendar size={12} />
                  {formatDate(day.date)}
                </p>
              )}
            </div>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setOpenEditDay(true)}
              className="p-2 rounded-lg hover:bg-white transition-colors text-gray-600 hover:text-indigo-600"
              title="Edit day"
            >
              <Edit3 size={16} />
            </button>
            <button
              onClick={handleDeleteDay}
              disabled={isDeleting}
              className="p-2 rounded-lg hover:bg-white transition-colors text-gray-600 hover:text-red-600 disabled:opacity-50"
              title="Delete day"
            >
              <Trash2 size={16} />
            </button>
            <button
              onClick={() => setOpenAdd(true)}
              className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium flex items-center gap-2"
            >
              <Plus size={16} />
              Add Activity
            </button>
          </div>
        </div>

        {localItems.length === 0 ? (
          <div className="px-6 py-12 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
              <AlertCircle className="text-gray-400" size={32} />
            </div>
            <p className="text-gray-500 text-sm mb-1">Belum ada aktivitas</p>
            <p className="text-gray-400 text-xs">
              Klik <strong>Add Activity</strong> untuk menambah aktivitas pertama
            </p>
          </div>
        ) : (
          <DndContext collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext
              items={localItems.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="divide-y divide-gray-100">
                {localItems.map((item) => (
                  <RundownItemRow
                    key={item.id}
                    item={item}
                    onUpdate={handleUpdate}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        )}

        {localItems.length > 0 && (
          <div className="px-6 py-3 bg-gray-50 border-t text-xs text-gray-500 flex items-center justify-between">
            <span>{localItems.length} aktivitas</span>
            <span className="text-gray-400">Drag untuk mengubah urutan</span>
          </div>
        )}
      </div>

      {/* ADD ITEM MODAL */}
      <AddItemModal open={openAdd} onClose={() => setOpenAdd(false)} onSave={handleAdd} />

      {/* EDIT DAY MODAL */}
      {openEditDay && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Edit Day {day.dayNumber}</h3>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Judul Hari (Optional)
                </label>
                <input
                  type="text"
                  value={dayForm.title}
                  onChange={(e) => setDayForm({ ...dayForm, title: e.target.value })}
                  placeholder={`Hari ${day.dayNumber}`}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tanggal (Optional)
                </label>
                <input
                  type="date"
                  value={dayForm.date}
                  onChange={(e) => setDayForm({ ...dayForm, date: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <button
                onClick={() => setOpenEditDay(false)}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
              >
                Cancel
              </button>
              <button
                onClick={handleUpdateDay}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
