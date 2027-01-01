'use client';

import TagPicker from './tag-picker';
import { EQUIPMENT_CATEGORIES } from '@/lib/equipment-list';

interface EquipmentPickerProps {
  value: string;
  onChange: (value: string) => void;
}

// Sélecteur de matériel et logiciels de studio (src/lib/equipment-list.ts),
// voir TagPicker pour le fonctionnement (popup, catégories repliables,
// descriptif).
export default function EquipmentPicker({ value, onChange }: EquipmentPickerProps) {
  return (
    <TagPicker
      value={value}
      onChange={onChange}
      categories={EQUIPMENT_CATEGORIES}
      title="Équipement & logiciels"
      placeholder="Choisir du matériel..."
    />
  );
}
