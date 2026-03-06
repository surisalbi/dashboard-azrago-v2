// app/dashboard/consultant/rundown/RundownItem.tsx

'use client';

import { useState, useCallback } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Edit2, Trash2 } from 'lucide-react';
import AddItemModal from './AddItemModal';

// Import types dari types/data.ts
import {
  RundownItem as RundownItemType,
  RundownCategory as RundownCategoryType,
} from '@/types/data';

type Props = {
  item: RundownItemType;
  onUpdate: (item: RundownItemType) => void;
  onDelete: (itemId: string) => void;
};

export default function RundownItemRow({ item, onUpdate, onDelete }: Props) {
  const [openEdit, setOpenEdit] = useState(false);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  const handleDelete = useCallback(() => {
    if (confirm('Apakah Anda yakin ingin menghapus aktivitas ini?')) {
      onDelete(item.id);
    }
  }, [item.id, onDelete]);

  const handleEdit = useCallback(() => {
    setOpenEdit(true);
  }, []);

  const handleCloseEdit = useCallback(() => {
    setOpenEdit(false);
  }, []);

  const handleSave = useCallback(
    (
      updatedItem: Omit<RundownItemType, 'id' | 'dayId' | 'createdAt' | 'updatedAt'> & {
        id?: string;
      }
    ) => {
      // Konversi ke RundownItemType lengkap
      const fullItem: RundownItemType = {
        id: item.id,
        dayId: item.dayId,
        createdAt: item.createdAt,
        updatedAt: item.updatedAt,
        ...updatedItem,
        order: item.order,
      };
      onUpdate(fullItem);
      setOpenEdit(false);
    },
    [item.id, item.dayId, item.createdAt, item.updatedAt, item.order, onUpdate]
  );

  // Helper function untuk mendapatkan label kategori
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

  return (
    <>
      <div
        ref={setNodeRef}
        style={style}
        className="px-4 py-3 flex items-start gap-3 hover:bg-gray-50 group border-b border-gray-100 last:border-b-0"
      >
        {/* DRAG HANDLE */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-gray-400 hover:text-gray-600 pt-1 opacity-0 group-hover:opacity-100 transition-opacity"
          aria-label="Drag to reorder"
        >
          <GripVertical size={16} />
        </button>

        {/* CONTENT */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start gap-2">
            {item.time && (
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded whitespace-nowrap min-w-[60px] text-center">
                {item.time}
              </span>
            )}
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{item.title}</p>
              {item.notes && (
                <p className="text-xs text-gray-500 mt-1 line-clamp-2">{item.notes}</p>
              )}
              <div className="flex items-center gap-2 mt-1">
                <span className="text-xs text-gray-400">{getCategoryLabel(item.category)}</span>
                {(item.referenceId || item.referenceType) && (
                  <>
                    <span className="text-gray-300">•</span>
                    <span className="text-xs text-gray-400">
                      {item.referenceType && `${item.referenceType}`}
                      {item.referenceId && ` #${item.referenceId}`}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={handleEdit}
            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded transition-colors"
            title="Edit"
            aria-label="Edit activity"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={handleDelete}
            className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Delete"
            aria-label="Delete activity"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* EDIT MODAL */}
      {openEdit && (
        <AddItemModal
          open={openEdit}
          initialData={{
            id: item.id,
            time: item.time || undefined,
            title: item.title,
            notes: item.notes || undefined,
            category: item.category,
            referenceId: item.referenceId || undefined,
            referenceType: item.referenceType || undefined,
            order: item.order,
          }}
          onClose={handleCloseEdit}
          onSave={handleSave}
        />
      )}
    </>
  );
}
