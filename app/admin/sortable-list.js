'use client';

import { useState } from 'react';
import { closestCenter, DndContext, DragOverlay, KeyboardSensor, MouseSensor, TouchSensor, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical } from 'lucide-react';

export function SortableList({ id, items, move, children }) {
  const [activeId, setActiveId] = useState(null);
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );
  const activeItem = items.find(item => item.id === activeId);

  return <DndContext id={id} sensors={sensors} collisionDetection={closestCenter}
    onDragStart={({ active }) => setActiveId(active.id)}
    onDragCancel={() => setActiveId(null)}
    onDragEnd={({ active, over }) => {
      setActiveId(null);
      if (over && active.id !== over.id) move(active.id, over.id);
    }}>
    <SortableContext items={items} strategy={verticalListSortingStrategy}>{children}</SortableContext>
    <DragOverlay dropAnimation={null}>
      {activeItem && <div className="admin-drag-preview"><GripVertical size={19} aria-hidden="true" />{activeItem.label}</div>}
    </DragOverlay>
  </DndContext>;
}

export function SortableEntry({ id, label, disabled, children }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id, disabled });

  return <div ref={setNodeRef} className="admin-sortable-entry" data-dragging={isDragging || undefined}
    style={{ transform: CSS.Translate.toString(transform), transition }}>
    <button ref={setActivatorNodeRef} type="button" className="admin-drag-handle" disabled={disabled}
      {...attributes} {...listeners} aria-label={`Reorder ${label}`} title="Drag to reorder">
      <GripVertical size={20} aria-hidden="true" />
    </button>
    {children}
  </div>;
}
