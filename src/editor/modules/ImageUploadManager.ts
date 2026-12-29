export type ImageUploadMode = 'base64' | 'backend';

export interface ImageUploadConfig {
  mode: ImageUploadMode;
  /** Pre-production backend upload endpoint URL */
  endpoint?: string;
  method?: 'POST' | 'PUT';
  fieldName?: string;
  headers?: Record<string, string>;
  /** Max image width in px for client-side optimization (optional) */
  maxWidth?: number;
  /** Quality 0.1 - 1.0 when converting to WebP/JPEG */
  quality?: number;
  /** Custom response parser returning final CDN/preprod URL */
  parseResponse?: (payload: unknown) => string;
  /** Optional custom uploader overriding fetch */
  customUploader?: (file: File, onProgress: (pct: number) => void) => Promise<string>;
}

export interface ImageUploadResult {
  url: string;
  mode: ImageUploadMode;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}

export function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file as Base64'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageAsset(
  file: File,
  config: ImageUploadConfig,
  onProgress?: (percent: number) => void
): Promise<ImageUploadResult> {
  onProgress?.(10);

  if (config.mode === 'base64') {
    const dataUrl = await readFileAsBase64(file);
    onProgress?.(100);
    return {
      url: dataUrl,
      mode: 'base64',
      fileName: file.name,
      mimeType: file.type || 'image/png',
      sizeBytes: file.size,
    };
  }

  if (config.customUploader) {
    const url = await config.customUploader(file, (pct) => onProgress?.(pct));
    onProgress?.(100);
    return {
      url,
      mode: 'backend',
      fileName: file.name,
      mimeType: file.type || 'image/png',
      sizeBytes: file.size,
    };
  }

  if (!config.endpoint) {
    throw new Error('Backend upload mode requires an endpoint URL or customUploader.');
  }

  const formData = new FormData();
  formData.append(config.fieldName || 'file', file, file.name);
  onProgress?.(35);

  const response = await fetch(config.endpoint, {
    method: config.method || 'POST',
    headers: config.headers,
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Upload failed with HTTP ${response.status}`);
  }

  onProgress?.(80);
  const payload = (await response.json()) as Record<string, unknown>;
  const resolvedUrl = config.parseResponse
    ? config.parseResponse(payload)
    : String(payload.url || payload.secure_url || payload.location || (payload.data as Record<string, unknown> | undefined)?.url || '');

  if (!resolvedUrl) {
    throw new Error('Upload response did not contain a valid image URL.');
  }

  onProgress?.(100);
  return {
    url: resolvedUrl,
    mode: 'backend',
    fileName: file.name,
    mimeType: file.type || 'image/png',
    sizeBytes: file.size,
  };
}
