
'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import { createClient } from '@/lib/supabase/client';

import {
  createDefaultDesignConfig,
  validateDesignConfig,
} from '@/lib/website-builder/preset-engine';

import {
  createDefaultContentConfig,
  normalizeContentConfig,
  validateContentConfig,
} from '@/lib/website-builder/content-config';

const SAVE_DELAY = 1000;
const STORAGE_BUCKET = 'business-assets';

// ==========================================
// STORAGE IMAGE HELPERS
// ==========================================

function isHttpUrl(value) {
  return (
    typeof value === 'string' &&
    /^https?:\/\//i.test(value.trim())
  );
}

function getStoragePublicUrl(supabase, path) {
  if (!path || typeof path !== 'string') return '';

  const cleanPath = path.trim();

  if (!cleanPath) return '';

  if (isHttpUrl(cleanPath)) {
    return cleanPath;
  }

  let storagePath = cleanPath.replace(/^\/+/, '');

  if (storagePath.startsWith(`${STORAGE_BUCKET}/`)) {
    storagePath = storagePath.slice(
      STORAGE_BUCKET.length + 1
    );
  }

  if (
    storagePath.includes('/storage/v1/object/public/')
  ) {
    return cleanPath;
  }

  const { data } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(storagePath);

  return data?.publicUrl || '';
}

function resolveBusinessImages(supabase, business) {
  if (!business) return null;

  return {
    ...business,
    logo_url: getStoragePublicUrl(
      supabase,
      business.logo_path
    ),
    cover_url: getStoragePublicUrl(
      supabase,
      business.cover_path
    ),
  };
}

function resolveContentImage(supabase, value, fallback) {
  if (isHttpUrl(value)) {
    return value.trim();
  }

  if (value) {
    const resolved = getStoragePublicUrl(supabase, value);

    if (resolved) return resolved;
  }

  return fallback || '';
}

// ==========================================
// INITIAL CONTENT
// ==========================================

function createInitialContent(business, supabase) {
  const content = createDefaultContentConfig();

  const logoUrl = getStoragePublicUrl(
    supabase,
    business.logo_path
  );

  const coverUrl = getStoragePublicUrl(
    supabase,
    business.cover_path
  );

  content.business = {
    ...content.business,
    name: business.name || content.business.name,
    description: business.description || '',
    logo: logoUrl,
    cover: coverUrl,
    whatsapp: business.whatsapp_number || '',
    address: business.address || '',
    googleMapsUrl: business.google_maps_url || '',
    instagramUrl: business.instagram_url || '',
    facebookUrl: business.facebook_url || '',
    tiktokUrl: business.tiktok_url || '',
  };

  content.sections.location = {
    ...content.sections.location,
    address: business.address || '',
    googleMapsUrl: business.google_maps_url || '',
  };

  content.sections.contact = {
    ...content.sections.contact,
    whatsapp: business.whatsapp_number || '',
  };

  return content;
}

// ==========================================
// HYDRATE EXISTING DRAFT
// ==========================================

function hydrateDraftContent(rawContent, business, supabase) {
  const normalizedContent = normalizeContentConfig(rawContent);

  const content = {
    ...normalizedContent,
    business: {
      ...normalizedContent.business,
    },
    sections: {
      ...normalizedContent.sections,
    },
  };

  const databaseLogo = getStoragePublicUrl(
    supabase,
    business.logo_path
  );

  const databaseCover = getStoragePublicUrl(
    supabase,
    business.cover_path
  );

  const currentLogo = content.business.logo;
  const currentCover = content.business.cover;

  // Database menjadi sumber utama gambar bisnis.
  content.business.logo =
    databaseLogo ||
    resolveContentImage(supabase, currentLogo, '');

  content.business.cover =
    databaseCover ||
    resolveContentImage(supabase, currentCover, '');

  // Sinkronisasi data bisnis.
  content.business.name =
    content.business.name ||
    business.name ||
    '';

  content.business.description =
    content.business.description ||
    business.description ||
    '';

  content.business.whatsapp =
    content.business.whatsapp ||
    business.whatsapp_number ||
    '';

  content.business.address =
    content.business.address ||
    business.address ||
    '';

  content.business.googleMapsUrl =
    content.business.googleMapsUrl ||
    business.google_maps_url ||
    '';

  content.business.instagramUrl =
    content.business.instagramUrl ||
    business.instagram_url ||
    '';

  content.business.facebookUrl =
    content.business.facebookUrl ||
    business.facebook_url ||
    '';

  content.business.tiktokUrl =
    content.business.tiktokUrl ||
    business.tiktok_url ||
    '';

  return content;
}

// ==========================================
// DRAFT PAYLOAD
// ==========================================

function createDraftPayload(design, content) {
  return {
    version: 1,
    design,
    content,
  };
}

function parseDraftConfig(rawConfig) {
  if (
    !rawConfig ||
    typeof rawConfig !== 'object' ||
    Array.isArray(rawConfig)
  ) {
    return null;
  }

  if (rawConfig.version !== 1) return null;

  const normalizedContent = normalizeContentConfig(
    rawConfig.content
  );

  if (
    !validateDesignConfig(rawConfig.design) ||
    !validateContentConfig(normalizedContent)
  ) {
    return null;
  }

  return {
    design: rawConfig.design,
    content: normalizedContent,
  };
}

// ==========================================
// ERROR HELPERS
// ==========================================

function isRevisionConflict(error) {
  const message = String(
    error?.message || error?.details || ''
  );

  return message.includes('DRAFT_REVISION_CONFLICT');
}

function getErrorMessage(error) {
  if (isRevisionConflict(error)) {
    return (
      'Draft telah berubah di tempat lain. ' +
      'Muat ulang draft terbaru sebelum melanjutkan.'
    );
  }

  return (
    error?.message ||
    'Terjadi kesalahan saat menyimpan konfigurasi website.'
  );
}

// ==========================================
// MAIN HOOK
// ==========================================

export function useWebsiteDraft() {
  const [designConfig, setDesignConfig] = useState(() =>
    createDefaultDesignConfig()
  );

  const [contentConfig, setContentConfig] = useState(() =>
    createDefaultContentConfig()
  );

  const [businessId, setBusinessId] = useState(null);

  const [businessRecord, setBusinessRecord] = useState(null);

  const [saveStatus, setSaveStatus] = useState('loading');

  const [publishStatus, setPublishStatus] = useState('idle');

  const [publishedAt, setPublishedAt] = useState(null);

  const [loadError, setLoadError] = useState('');

  const [isLoaded, setIsLoaded] = useState(false);

  const [conflictError, setConflictError] = useState('');

  const saveTimerRef = useRef(null);
  const saveQueueRef = useRef(Promise.resolve());

  const revisionRef = useRef(1);
  const conflictRef = useRef(false);

  const isMountedRef = useRef(false);
  const supabaseRef = useRef(null);

  if (!supabaseRef.current) {
    supabaseRef.current = createClient();
  }

  const supabase = supabaseRef.current;

  // ==========================================
  // SAVE DRAFT THROUGH REVISION RPC
  // ==========================================

  const enqueueSave = useCallback(
    (payload, targetBusinessId) => {
      const savePromise = saveQueueRef.current
        .catch(() => {})
        .then(async () => {
          if (conflictRef.current) {
            throw new Error('DRAFT_REVISION_CONFLICT');
          }

          const expectedRevision = revisionRef.current;

          const { data, error } = await supabase.rpc(
            'save_business_website_draft',
            {
              target_business_id: targetBusinessId,
              expected_revision: expectedRevision,
              new_draft: payload,
            }
          );

          if (error) throw error;

          const newRevision = Number(data);

          if (
            !Number.isSafeInteger(newRevision) ||
            newRevision <= expectedRevision
          ) {
            throw new Error(
              'Revision draft dari server tidak valid.'
            );
          }

          revisionRef.current = newRevision;

          return newRevision;
        });

      saveQueueRef.current = savePromise;

      return savePromise;
    },
    [supabase]
  );

  // ==========================================
  // LOAD BUSINESS & DRAFT
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadDraft() {
      try {
        setSaveStatus('loading');
        setLoadError('');
        setConflictError('');

        conflictRef.current = false;
        revisionRef.current = 1;

        const {
          data: authData,
          error: authError,
        } = await supabase.auth.getUser();

        if (authError) throw authError;

        const user = authData?.user;

        if (!user) {
          throw new Error(
            'Sesi login tidak ditemukan. Silakan login kembali.'
          );
        }

        const {
          data: business,
          error: businessError,
        } = await supabase
          .from('businesses')
          .select(`
            id,
            name,
            description,
            logo_path,
            cover_path,
            whatsapp_number,
            address,
            google_maps_url,
            instagram_url,
            facebook_url,
            tiktok_url
          `)
          .eq('owner_id', user.id)
          .maybeSingle();

        if (businessError) throw businessError;

        if (!business) {
          throw new Error(
            'Bisnis belum ditemukan. Pastikan akun ini sudah memiliki bisnis.'
          );
        }

        if (cancelled) return;

        const enrichedBusiness = resolveBusinessImages(
          supabase,
          business
        );

        setBusinessId(business.id);
        setBusinessRecord(enrichedBusiness);

        // ======================================
        // LOAD EXISTING DRAFT
        // ======================================

        const {
          data: existingRow,
          error: selectError,
        } = await supabase
          .from('business_website_configs')
          .select(
            'id, draft_config, draft_revision, published_at'
          )
          .eq('business_id', business.id)
          .maybeSingle();

        if (selectError) throw selectError;

        if (cancelled) return;

        if (existingRow) {
          const parsed = parseDraftConfig(
            existingRow.draft_config
          );

          revisionRef.current = Number(
            existingRow.draft_revision
          ) || 1;

          if (parsed) {
            const hydratedContent = hydrateDraftContent(
              parsed.content,
              business,
              supabase
            );

            setDesignConfig(parsed.design);
            setContentConfig(hydratedContent);
          } else {
            const defaultDesign = createDefaultDesignConfig();

            const defaultContent = createInitialContent(
              business,
              supabase
            );

            setDesignConfig(defaultDesign);
            setContentConfig(defaultContent);
          }

          setPublishedAt(existingRow.published_at || null);
          setIsLoaded(true);
          setSaveStatus('saved');

          return;
        }

        // ======================================
        // FIRST-TIME CONFIGURATION
        // ======================================

        const defaultDesign = createDefaultDesignConfig();

        const defaultContent = createInitialContent(
          business,
          supabase
        );

        const initialDraft = createDraftPayload(
          defaultDesign,
          defaultContent
        );

        const {
          error: insertError,
        } = await supabase
          .from('business_website_configs')
          .insert({
            business_id: business.id,
            draft_config: initialDraft,
          });

        if (insertError) {
          const {
            data: retryRow,
            error: retryError,
          } = await supabase
            .from('business_website_configs')
            .select(
              'draft_config, draft_revision, published_at'
            )
            .eq('business_id', business.id)
            .maybeSingle();

          if (retryError || !retryRow) {
            throw insertError;
          }

          const retryDraft = parseDraftConfig(
            retryRow.draft_config
          );

          if (!retryDraft) {
            throw new Error(
              'Konfigurasi draft yang tersimpan tidak valid.'
            );
          }

          revisionRef.current = Number(
            retryRow.draft_revision
          ) || 1;

          const hydratedContent = hydrateDraftContent(
            retryDraft.content,
            business,
            supabase
          );

          setDesignConfig(retryDraft.design);
          setContentConfig(hydratedContent);
          setPublishedAt(retryRow.published_at || null);
        } else {
          revisionRef.current = 1;

          setDesignConfig(defaultDesign);
          setContentConfig(defaultContent);
          setPublishedAt(null);
        }

        if (cancelled) return;

        setIsLoaded(true);
        setSaveStatus('saved');
      } catch (error) {
        console.error('Website draft load error:', error);

        if (!cancelled) {
          setLoadError(getErrorMessage(error));
          setSaveStatus('error');
        }
      }
    }

    loadDraft();

    return () => {
      cancelled = true;
    };
  }, [supabase]);

  // ==========================================
  // AUTOSAVE
  // ==========================================

  useEffect(() => {
    if (!isLoaded || !businessId) return;

    if (conflictRef.current) return;

    const payload = createDraftPayload(
      designConfig,
      contentConfig
    );

    if (
      !validateDesignConfig(payload.design) ||
      !validateContentConfig(payload.content)
    ) {
      setSaveStatus('error');
      return;
    }

    setSaveStatus('saving');

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
    }

    saveTimerRef.current = setTimeout(() => {
      enqueueSave(payload, businessId)
        .then(() => {
          if (
            isMountedRef.current &&
            !conflictRef.current
          ) {
            setSaveStatus('saved');
          }
        })
        .catch((error) => {
          console.error('Website draft save error:', error);

          if (!isMountedRef.current) return;

          if (isRevisionConflict(error)) {
            conflictRef.current = true;
            setConflictError(getErrorMessage(error));
            setSaveStatus('conflict');
            return;
          }

          setSaveStatus('error');
        });
    }, SAVE_DELAY);

    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, [
    designConfig,
    contentConfig,
    businessId,
    isLoaded,
    enqueueSave,
  ]);

  // ==========================================
  // RELOAD LATEST DRAFT
  // ==========================================

  const reloadDraft = useCallback(async () => {
    if (!businessId || !businessRecord) {
      throw new Error('Data bisnis belum tersedia.');
    }

    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }

    try {
      setSaveStatus('loading');

      // Tunggu operasi penyimpanan yang sedang berjalan.
      await saveQueueRef.current.catch(() => {});

      const {
        data: row,
        error,
      } = await supabase
        .from('business_website_configs')
        .select(
          'draft_config, draft_revision, published_at'
        )
        .eq('business_id', businessId)
        .maybeSingle();

      if (error) throw error;

      if (!row) {
        throw new Error('Draft website tidak ditemukan.');
      }

      const parsed = parseDraftConfig(row.draft_config);

      if (!parsed) {
        throw new Error(
          'Draft terbaru tidak dapat dibaca atau tidak valid.'
        );
      }

      const hydratedContent = hydrateDraftContent(
        parsed.content,
        businessRecord,
        supabase
      );

      revisionRef.current = Number(row.draft_revision) || 1;

      conflictRef.current = false;

      setConflictError('');
      setDesignConfig(parsed.design);
      setContentConfig(hydratedContent);
      setPublishedAt(row.published_at || null);
      setSaveStatus('saved');

      return true;
    } catch (error) {
      console.error('Website draft reload error:', error);

      setSaveStatus('error');

      throw error;
    }
  }, [businessId, businessRecord, supabase]);

  // ==========================================
  // PUBLISH WEBSITE
  // ==========================================

  const publishWebsite = useCallback(async () => {
    if (!businessId) {
      throw new Error(
        'Bisnis belum siap untuk dipublikasikan.'
      );
    }

    if (conflictRef.current) {
      throw new Error(
        'Draft mengalami konflik. Muat ulang draft terbaru sebelum memublikasikan.'
      );
    }

    const payload = createDraftPayload(
      designConfig,
      contentConfig
    );

    if (
      !validateDesignConfig(payload.design) ||
      !validateContentConfig(payload.content)
    ) {
      throw new Error(
        'Konfigurasi website tidak valid. Periksa kembali draft Anda.'
      );
    }

    setPublishStatus('publishing');

    try {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }

      // Simpan versi terbaru sebelum publikasi.
      await enqueueSave(payload, businessId);

      if (conflictRef.current) {
        throw new Error('DRAFT_REVISION_CONFLICT');
      }

      if (isMountedRef.current) {
        setSaveStatus('saved');
      }

      const {
        error: publishError,
      } = await supabase.rpc(
        'publish_business_website',
        {
          target_business_id: businessId,
        }
      );

      if (publishError) {
        throw publishError;
      }

      const publicationTime = new Date().toISOString();

      if (isMountedRef.current) {
        setPublishedAt(publicationTime);
        setPublishStatus('success');
      }

      return {
        success: true,
        publishedAt: publicationTime,
      };
    } catch (error) {
      console.error('Website publish error:', error);

      if (isMountedRef.current) {
        if (isRevisionConflict(error)) {
          conflictRef.current = true;
          setConflictError(getErrorMessage(error));
          setSaveStatus('conflict');
        }

        setPublishStatus('error');
      }

      throw error;
    }
  }, [
    businessId,
    designConfig,
    contentConfig,
    enqueueSave,
    supabase,
  ]);

  // ==========================================
  // MOUNT STATUS
  // ==========================================

  useEffect(() => {
    isMountedRef.current = true;

    return () => {
      isMountedRef.current = false;

      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  // ==========================================
  // RETURN
  // ==========================================

  return {
    designConfig,
    setDesignConfig,

    contentConfig,
    setContentConfig,

    businessId,
    businessRecord,

    isLoaded,

    saveStatus,
    loadError,

    conflictError,
    reloadDraft,

    publishWebsite,
    publishStatus,
    publishedAt,
  };
}
