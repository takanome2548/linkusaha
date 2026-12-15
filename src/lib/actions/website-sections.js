
'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { randomUUID } from 'node:crypto';

import { createClient } from '@/lib/supabase/server';
import { isValidImageSignature } from '@/lib/utils/format';

import {
  normalizeContentConfig,
} from '@/lib/website-builder/content-config';

const STORAGE_BUCKET = 'business-assets';
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const MIME_EXT = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// ==========================================
// HELPERS
// ==========================================

function redirectWithError(path, message) {
  redirect(`${path}?error=${encodeURIComponent(message)}`);
}

function redirectWithMessage(path, message) {
  redirect(`${path}?message=${encodeURIComponent(message)}`);
}

function getText(formData, field) {
  return String(formData.get(field) || '').trim();
}

function isOwnedStoragePath(path, businessId) {
  return (
    typeof path === 'string' &&
    path.startsWith(`${businessId}/`)
  );
}

function getSectionRoute(section) {
  return section === 'gallery'
    ? '/dashboard/galeri'
    : '/dashboard/testimoni';
}

function revalidateWebsite(business) {
  revalidatePath('/dashboard/galeri');
  revalidatePath('/dashboard/testimoni');
  revalidatePath('/dashboard/website');
  revalidatePath(`/${business.slug}`);
}

// ==========================================
// AUTHENTICATION & BUSINESS
// ==========================================

async function getOwnedBusiness(supabase) {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect('/login');
  }

  const { data: business, error } = await supabase
    .from('businesses')
    .select('id, slug')
    .eq('owner_id', user.id)
    .maybeSingle();

  if (error || !business) {
    redirect('/dashboard');
  }

  return business;
}

// ==========================================
// LOAD WEBSITE DRAFT
// ==========================================

async function getWebsiteDraft(supabase, businessId) {
  const { data, error } = await supabase
    .from('business_website_configs')
    .select('draft_config, draft_revision')
    .eq('business_id', businessId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  if (!data) {
    throw new Error('Konfigurasi website tidak ditemukan.');
  }

  const rawConfig = data.draft_config;

  if (
    !rawConfig ||
    typeof rawConfig !== 'object' ||
    rawConfig.version !== 1
  ) {
    throw new Error('Konfigurasi website tidak valid.');
  }

  return {
    content: normalizeContentConfig(rawConfig.content),
    revision: Number(data.draft_revision),
  };
}

// ==========================================
// UPLOAD IMAGE
// ==========================================

async function uploadSectionImage(
  supabase,
  businessId,
  section,
  file
) {
  if (
    !file ||
    typeof file.arrayBuffer !== 'function' ||
    file.size <= 0
  ) {
    return {
      path: null,
      error: null,
    };
  }

  if (
    file.size > MAX_IMAGE_SIZE ||
    !MIME_EXT[file.type]
  ) {
    return {
      path: null,
      error: 'Foto harus JPG, PNG, atau WebP maksimal 5 MB.',
    };
  }

  const bytes = Buffer.from(await file.arrayBuffer());

  if (!isValidImageSignature(bytes, file.type)) {
    return {
      path: null,
      error: 'Format isi gambar tidak valid.',
    };
  }

  const path =
    `${businessId}/${section}/${randomUUID()}.${MIME_EXT[file.type]}`;

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    return {
      path: null,
      error: error.message,
    };
  }

  return {
    path,
    error: null,
  };
}

// ==========================================
// DELETE STORAGE IMAGE
// ==========================================

async function removeSectionImage(
  supabase,
  businessId,
  imagePath
) {
  if (!isOwnedStoragePath(imagePath, businessId)) {
    return;
  }

  const { error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .remove([imagePath]);

  if (error) {
    console.error('Image removal error:', error);
  }
}

// ==========================================
// SAVE SECTION THROUGH RPC
// ==========================================

async function saveSection(
  supabase,
  businessId,
  revision,
  section,
  sectionData
) {
  const { data, error } = await supabase.rpc(
    'update_business_website_section',
    {
      target_business_id: businessId,
      expected_revision: revision,
      target_section: section,
      section_data: sectionData,
    }
  );

  if (error) {
    throw new Error(error.message);
  }

  const newRevision = Number(data);

  if (
    !Number.isSafeInteger(newRevision) ||
    newRevision <= revision
  ) {
    throw new Error('Revision draft dari server tidak valid.');
  }

  return newRevision;
}

// ==========================================
// SAVE GALLERY ITEM
// ==========================================

export async function saveGalleryItem(formData) {
  const supabase = await createClient();
  const business = await getOwnedBusiness(supabase);

  const route = getSectionRoute('gallery');

  const itemId = getText(formData, 'id');
  const caption = getText(formData, 'caption');
  const active = formData.get('is_active') === 'on';
  const file = formData.get('image');

  if (caption.length > 300) {
    redirectWithError(
      route,
      'Keterangan galeri maksimal 300 karakter.'
    );
  }

  let draft;

  try {
    draft = await getWebsiteDraft(supabase, business.id);
  } catch (error) {
    redirectWithError(route, error.message);
  }

  const section = draft.content.sections.gallery;
  const images = [...section.images];

  const existingIndex = itemId
    ? images.findIndex((item) => item.id === itemId)
    : -1;

  if (itemId && existingIndex === -1) {
    redirectWithError(route, 'Foto galeri tidak ditemukan.');
  }

  const existingItem =
    existingIndex >= 0 ? images[existingIndex] : null;

  const upload = await uploadSectionImage(
    supabase,
    business.id,
    'gallery',
    file
  );

  if (upload.error) {
    redirectWithError(route, upload.error);
  }

  const imagePath =
    upload.path || existingItem?.image || null;

  if (!imagePath) {
    redirectWithError(
      route,
      'Silakan pilih foto untuk galeri.'
    );
  }

  const item = {
    id: existingItem?.id || `gallery-${randomUUID()}`,
    image: imagePath,
    caption,
    isActive: active,
  };

  if (existingIndex >= 0) {
    images[existingIndex] = item;
  } else {
    images.push(item);
  }

  const sectionData = {
    ...section,
    images,
  };

  try {
    await saveSection(
      supabase,
      business.id,
      draft.revision,
      'gallery',
      sectionData
    );
  } catch (error) {
    if (upload.path) {
      await removeSectionImage(
        supabase,
        business.id,
        upload.path
      );
    }

    redirectWithError(route, error.message);
  }

  if (
    upload.path &&
    existingItem?.image &&
    existingItem.image !== upload.path
  ) {
    await removeSectionImage(
      supabase,
      business.id,
      existingItem.image
    );
  }

  revalidateWebsite(business);

  redirectWithMessage(
    route,
    'Foto galeri berhasil disimpan.'
  );
}

// ==========================================
// DELETE GALLERY ITEM
// ==========================================

export async function deleteGalleryItem(formData) {
  const supabase = await createClient();
  const business = await getOwnedBusiness(supabase);

  const route = getSectionRoute('gallery');
  const itemId = getText(formData, 'id');

  if (!itemId) {
    redirectWithError(route, 'ID foto tidak valid.');
  }

  let draft;

  try {
    draft = await getWebsiteDraft(supabase, business.id);
  } catch (error) {
    redirectWithError(route, error.message);
  }

  const section = draft.content.sections.gallery;

  const existingItem = section.images.find(
    (item) => item.id === itemId
  );

  if (!existingItem) {
    redirectWithError(route, 'Foto galeri tidak ditemukan.');
  }

  const sectionData = {
    ...section,
    images: section.images.filter(
      (item) => item.id !== itemId
    ),
  };

  try {
    await saveSection(
      supabase,
      business.id,
      draft.revision,
      'gallery',
      sectionData
    );
  } catch (error) {
    redirectWithError(route, error.message);
  }

  await removeSectionImage(
    supabase,
    business.id,
    existingItem.image
  );

  revalidateWebsite(business);

  redirectWithMessage(
    route,
    'Foto galeri berhasil dihapus.'
  );
}

// ==========================================
// SAVE TESTIMONIAL ITEM
// ==========================================

export async function saveTestimonialItem(formData) {
  const supabase = await createClient();
  const business = await getOwnedBusiness(supabase);

  const route = getSectionRoute('testimonials');

  const itemId = getText(formData, 'id');
  const name = getText(formData, 'name');
  const message = getText(formData, 'message');
  const rating = Number(formData.get('rating') || 5);
  const active = formData.get('is_active') === 'on';
  const file = formData.get('image');

  if (!name || name.length > 120) {
    redirectWithError(
      route,
      'Nama pelanggan wajib diisi dan maksimal 120 karakter.'
    );
  }

  if (!message || message.length > 1000) {
    redirectWithError(
      route,
      'Isi testimoni wajib diisi dan maksimal 1.000 karakter.'
    );
  }

  if (
    !Number.isInteger(rating) ||
    rating < 1 ||
    rating > 5
  ) {
    redirectWithError(
      route,
      'Rating harus antara 1 sampai 5.'
    );
  }

  let draft;

  try {
    draft = await getWebsiteDraft(supabase, business.id);
  } catch (error) {
    redirectWithError(route, error.message);
  }

  const section = draft.content.sections.testimonials;
  const items = [...section.items];

  const existingIndex = itemId
    ? items.findIndex((item) => item.id === itemId)
    : -1;

  if (itemId && existingIndex === -1) {
    redirectWithError(route, 'Testimoni tidak ditemukan.');
  }

  const existingItem =
    existingIndex >= 0 ? items[existingIndex] : null;

  const upload = await uploadSectionImage(
    supabase,
    business.id,
    'testimonials',
    file
  );

  if (upload.error) {
    redirectWithError(route, upload.error);
  }

  const image =
    upload.path || existingItem?.image || null;

  const item = {
    id: existingItem?.id || `testimonial-${randomUUID()}`,
    name,
    message,
    rating,
    image,
    isActive: active,
  };

  if (existingIndex >= 0) {
    items[existingIndex] = item;
  } else {
    items.push(item);
  }

  const sectionData = {
    ...section,
    items,
  };

  try {
    await saveSection(
      supabase,
      business.id,
      draft.revision,
      'testimonials',
      sectionData
    );
  } catch (error) {
    if (upload.path) {
      await removeSectionImage(
        supabase,
        business.id,
        upload.path
      );
    }

    redirectWithError(route, error.message);
  }

  if (
    upload.path &&
    existingItem?.image &&
    existingItem.image !== upload.path
  ) {
    await removeSectionImage(
      supabase,
      business.id,
      existingItem.image
    );
  }

  revalidateWebsite(business);

  redirectWithMessage(
    route,
    'Testimoni berhasil disimpan.'
  );
}

// ==========================================
// DELETE TESTIMONIAL ITEM
// ==========================================

export async function deleteTestimonialItem(formData) {
  const supabase = await createClient();
  const business = await getOwnedBusiness(supabase);

  const route = getSectionRoute('testimonials');
  const itemId = getText(formData, 'id');

  if (!itemId) {
    redirectWithError(route, 'ID testimoni tidak valid.');
  }

  let draft;

  try {
    draft = await getWebsiteDraft(supabase, business.id);
  } catch (error) {
    redirectWithError(route, error.message);
  }

  const section = draft.content.sections.testimonials;

  const existingItem = section.items.find(
    (item) => item.id === itemId
  );

  if (!existingItem) {
    redirectWithError(route, 'Testimoni tidak ditemukan.');
  }

  const sectionData = {
    ...section,
    items: section.items.filter(
      (item) => item.id !== itemId
    ),
  };

  try {
    await saveSection(
      supabase,
      business.id,
      draft.revision,
      'testimonials',
      sectionData
    );
  } catch (error) {
    redirectWithError(route, error.message);
  }

  await removeSectionImage(
    supabase,
    business.id,
    existingItem.image
  );

  revalidateWebsite(business);

  redirectWithMessage(
    route,
    'Testimoni berhasil dihapus.'
  );
}
