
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
  validateContentConfig,
} from '@/lib/website-builder/content-config';

const SAVE_DELAY = 1000;

function createInitialContent(business) {
  const content = createDefaultContentConfig();

  content.business = {
    ...content.business,
    name: business.name || content.business.name,
    description: business.description || '',
    logo: business.logo_path || null,
    cover: business.cover_path || null,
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

  if (
    !validateDesignConfig(rawConfig.design) ||
    !validateContentConfig(rawConfig.content)
  ) {
    return null;
  }

  return {
    design: rawConfig.design,
    content: rawConfig.content,
  };
}

export function useWebsiteDraft() {
  const [designConfig, setDesignConfig] = useState(() =>
    createDefaultDesignConfig()
  );

  const [contentConfig, setContentConfig] = useState(() =>
    createDefaultContentConfig()
  );

  const [businessId, setBusinessId] = useState(null);

  const [saveStatus, setSaveStatus] = useState('loading');

  const [publishStatus, setPublishStatus] = useState('idle');

  const [publishedAt, setPublishedAt] = useState(null);

  const [loadError, setLoadError] = useState('');

  const [isLoaded, setIsLoaded] = useState(false);

  const saveTimerRef = useRef(null);
  const saveQueueRef = useRef(Promise.resolve());
  const revisionRef = useRef(0);
  const isMountedRef = useRef(false);
  const supabaseRef = useRef(null);

  if (!supabaseRef.current) {
    supabaseRef.current = createClient();
  }

  const supabase = supabaseRef.current;

  // ==========================================
  // LOAD BUSINESS & DRAFT
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    async function loadDraft() {
      try {
        setSaveStatus('loading');
        setLoadError('');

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

        setBusinessId(business.id);

        const {
          data: existingRow,
          error: selectError,
        } = await supabase
          .from('business_website_configs')
          .select('id, draft_config, published_at')
          .eq('business_id', business.id)
          .maybeSingle();

        if (selectError) throw selectError;

        if (cancelled) return;

        if (existingRow) {
          const parsed = parseDraftConfig(
            existingRow.draft_config
          );

          if (parsed) {
            setDesignConfig(parsed.design);
            setContentConfig(parsed.content);
          } else {
            const defaultDesign = createDefaultDesignConfig();
            const defaultContent = createInitialContent(business);

            setDesignConfig(defaultDesign);
            setContentConfig(defaultContent);
          }

          setPublishedAt(existingRow.published_at || null);

          setIsLoaded(true);
          setSaveStatus('saved');
          return;
        }

        // FIRST-TIME CONFIGURATION

        const defaultDesign = createDefaultDesignConfig();
        const defaultContent = createInitialContent(business);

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
            .select('draft_config, published_at')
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

          setDesignConfig(retryDraft.design);
          setContentConfig(retryDraft.content);
          setPublishedAt(retryRow.published_at || null);
        } else {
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
          setLoadError(
            error?.message ||
            'Gagal memuat konfigurasi website.'
          );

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

    const revision = ++revisionRef.current;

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
      saveQueueRef.current = saveQueueRef.current
        .catch(() => {})
        .then(async () => {
          const { error } = await supabase
            .from('business_website_configs')
            .update({
              draft_config: payload,
            })
            .eq('business_id', businessId);

          if (error) throw error;

          if (
            isMountedRef.current &&
            revision === revisionRef.current
          ) {
            setSaveStatus('saved');
          }
        })
        .catch((error) => {
          console.error('Website draft save error:', error);

          if (
            isMountedRef.current &&
            revision === revisionRef.current
          ) {
            setSaveStatus('error');
          }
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
    supabase,
  ]);

  // ==========================================
  // PUBLISH WEBSITE
  // ==========================================

  const publishWebsite = useCallback(async () => {
    if (!businessId) {
      throw new Error('Bisnis belum siap untuk dipublikasikan.');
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
      // Batalkan timer autosave yang belum berjalan.
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }

      // Pastikan penyimpanan sebelumnya selesai.
      const currentRevision = ++revisionRef.current;

      const savePromise = saveQueueRef.current
        .catch(() => {})
        .then(async () => {
          const { error } = await supabase
            .from('business_website_configs')
            .update({
              draft_config: payload,
            })
            .eq('business_id', businessId);

          if (error) throw error;
        });

      saveQueueRef.current = savePromise;

      await savePromise;

      if (isMountedRef.current) {
        setSaveStatus('saved');
      }

      // Panggil fungsi publikasi di database.
      const { error: publishError } = await supabase.rpc(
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
        setPublishStatus('error');
      }

      throw error;
    }
  }, [
    businessId,
    designConfig,
    contentConfig,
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
    isLoaded,

    saveStatus,
    loadError,

    publishWebsite,
    publishStatus,
    publishedAt,
  };
}
