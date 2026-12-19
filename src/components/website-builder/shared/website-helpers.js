
export function readText(value, fallback = '') {
  if (typeof value !== 'string') return fallback;

  const normalized = value.trim();
  return normalized || fallback;
}

export function getImage(value) {
  if (!value) return '';

  if (typeof value === 'string') {
    return value.trim();
  }

  if (typeof value === 'object') {
    return (
      value.url ||
      value.image_url ||
      value.image_path ||
      value.path ||
      value.src ||
      ''
    );
  }

  return '';
}

export function getStorageImageUrl(value, business) {
  const image = getImage(value);

  if (!image) return '';

  // URL eksternal, data URL, blob URL.
  if (/^(https?:\/\/|data:|blob:)/i.test(image)) {
    return image;
  }

  // Path absolut lokal atau URL relatif yang memang sudah berupa URL.
  if (image.startsWith('/')) {
    return image;
  }

  // Ambil konfigurasi Supabase dari environment.
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!supabaseUrl) {
    console.warn(
      'NEXT_PUBLIC_SUPABASE_URL belum dikonfigurasi.'
    );

    return '';
  }

  // Storage path bucket business-assets.
  const bucket = 'business-assets';

  // Hilangkan slash di awal dan akhir.
  const storagePath = image.replace(/^\/+|\/+$/g, '');

  if (!storagePath) return '';

  // Encode setiap segmen path agar karakter khusus aman.
  const encodedPath = storagePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');

  const normalizedSupabaseUrl = supabaseUrl.replace(/\/+$/, '');

  return (
    `${normalizedSupabaseUrl}/storage/v1/object/public/` +
    `${bucket}/${encodedPath}`
  );
}

export function getButtonUrl(button) {
  if (!button || typeof button !== 'object') return '';

  return button.url || button.href || button.link || '';
}

export function isExternalUrl(url) {
  return /^https?:\/\//i.test(String(url || ''));
}

export function getItemId(item, index = 0) {
  if (item && typeof item === 'object' && item.id) {
    return String(item.id);
  }

  return `item-${index}`;
}

export function getWhatsAppUrl(phoneNumber, message = '') {
  if (!phoneNumber) return '';

  const phone = String(phoneNumber).replace(/\D/g, '');

  if (!phone) return '';

  // Normalisasi nomor Indonesia.
  const normalizedPhone = phone.startsWith('0')
    ? `62${phone.slice(1)}`
    : phone.startsWith('8')
      ? `62${phone}`
      : phone;

  const query = message
    ? `?text=${encodeURIComponent(message)}`
    : '';

  return `https://wa.me/${normalizedPhone}${query}`;
}

export function formatCurrency(value, currency = 'IDR') {
  const amount = Number(value);

  if (!Number.isFinite(amount)) return 'Rp0';

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}
