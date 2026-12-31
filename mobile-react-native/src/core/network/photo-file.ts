import type { ImagePickerAsset } from 'expo-image-picker';
import { Platform } from 'react-native';

/** Normalized image file metadata returned by expo-image-picker. */
export interface PhotoFile {
  uri: string;
  name: string;
  type: string;
}

function mimeFromName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  if (lower.endsWith('.heic')) return 'image/heic';
  return 'image/jpeg';
}

export function photoFileFromAsset(asset: ImagePickerAsset): PhotoFile {
  const fallbackName = asset.uri.split('/').pop() || `photo_${Date.now()}.jpg`;
  const name = asset.fileName || fallbackName;
  const type = asset.mimeType || mimeFromName(name);
  return {
    uri:
      Platform.OS === 'android' && !asset.uri.startsWith('file://') && !asset.uri.startsWith('content://') && !asset.uri.startsWith('http')
        ? `file://${asset.uri}`
        : asset.uri,
    name,
    type,
  };
}

export function appendPayloadToFormData(
  form: FormData,
  payload: Record<string, unknown>,
): void {
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    form.append(key, String(value));
  }
}
