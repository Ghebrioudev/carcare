export interface FuelTypeOption {
  value: string;
  label: string;
}

export const fuelTypeOptions: FuelTypeOption[] = [
  { value: 'gasoline', label: 'Essence' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'electric', label: 'Électrique' },
  { value: 'hybrid', label: 'Hybride' },
  { value: 'lpg', label: 'GPL' },
];

export function fuelTypeLabel(value: string): string {
  for (const option of fuelTypeOptions) {
    if (option.value === value) return option.label;
  }
  return value;
}
