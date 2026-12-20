'use client';

import { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  X,
  MessageCircle,
  CheckCircle2,
  Gamepad2,
  AlertCircle,
} from 'lucide-react';

import WebsiteRenderer from '@/components/website-builder/website-renderer';

import {
  buildCartMessage,
  buildSingleProductMessage,
  calculateCart,
} from '@/lib/utils/ordering';

import {
  formatRupiah,
  whatsappUrl,
} from '@/lib/utils/format';

// ==========================================
// THEME
// ==========================================

const themes = {
  'ocean-blue': {
    primary: '#2879c7',
    soft: '#edf5fc',
    text: '#174c7d',
  },
  'fresh-green': {
    primary: '#16845b',
    soft: '#eaf6ef',
    text: '#10583d',
  },
  'warm-orange': {
    primary: '#df812e',
    soft: '#fff3e7',
    text: '#874714',
  },
  'soft-purple': {
    primary: '#8766c5',
    soft: '#f3effb',
    text: '#523a82',
  },
  rose: {
    primary: '#d65d83',
    soft: '#fff0f4',
    text: '#8e3552',
  },
};

// ==========================================
// HELPERS
// ==========================================

function getValue(...values) {
  return (
    values.find(
      (value) =>
        value !== undefined &&
        value !== null &&
        String(value).trim() !== ''
    ) || ''
  );
}

function getFieldKey(field) {
  return field.field_name || field.id;
}

function buildDenominationMessage({
  businessName,
  product,
  denomination,
  fields,
  values,
}) {
  const customerDetails = fields
    .map((field) => {
      const value = String(
        values[getFieldKey(field)] || ''
      ).trim();

      if (!value) return null;

      return `${field.label}: ${value}`;
    })
    .filter(Boolean);

  return [
    `Halo ${businessName}, saya ingin memesan:`,
    '',
    `Produk: ${product.name}`,
    `Nominal: ${denomination.name}`,
    `Harga: ${formatRupiah(denomination.price)}`,
    '',
    'Data pelanggan:',
    ...(customerDetails.length
      ? customerDetails
      : ['Tidak ada data tambahan']),
    '',
    'Mohon konfirmasi pesanan saya. Terima kasih.',
  ].join('\n');
}

// ==========================================
// MAIN COMPONENT
// ==========================================

export function StorefrontClient({
  business,
  products,
  productCategories = [],
  businessBanners = [],
  cartEnabled,
  previewMode = false,
  designConfig = {},
  contentConfig = {},
}) {
  // ==========================================
  // CART STATE
  // ==========================================

  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [cartError, setCartError] = useState('');
  const [sending, setSending] = useState(false);

  // ==========================================
  // PRODUCT STATE
  // ==========================================

  const [liveProducts, setLiveProducts] = useState(
    products || []
  );

  const [directBusy, setDirectBusy] = useState('');
  const [directErrors, setDirectErrors] = useState({});

  // ==========================================
  // DENOMINATION STATE
  // ==========================================

  const [denominationProduct, setDenominationProduct] =
    useState(null);

  const [selectedDenominationId, setSelectedDenominationId] =
    useState('');

  const [denominationValues, setDenominationValues] =
    useState({});

  const [denominationError, setDenominationError] =
    useState('');

  const [denominationSending, setDenominationSending] =
    useState(false);

  // ==========================================
  // BUSINESS CONTENT
  // ==========================================

  const contentBusiness = contentConfig?.business || {};
  const contentSections = contentConfig?.sections || {};

  const themeId =
    designConfig?.themeId || business?.theme || 'fresh-green';

  const theme = themes[themeId] || themes['fresh-green'];

  // ==========================================
  // NORMALIZE BUSINESS DATA
  // ==========================================

  const storefrontBusiness = {
    ...business,

    name: getValue(
      contentBusiness.name,
      business.name,
      'Nama Usaha'
    ),

    description: getValue(
      contentBusiness.description,
      business.description
    ),

    tagline: getValue(contentBusiness.tagline),

    logo_url: getValue(
      contentBusiness.logo,
      business.logo_url
    ),

    cover_url: getValue(
      contentBusiness.cover,
      business.cover_url
    ),

    whatsapp_number: getValue(
      contentBusiness.whatsapp,
      business.whatsapp_number,
      business.whatsapp
    ),

    address: getValue(
      contentSections.location?.address,
      contentBusiness.address,
      business.address
    ),

    google_maps_url: getValue(
      contentSections.location?.googleMapsUrl,
      contentBusiness.googleMapsUrl,
      business.google_maps_url,
      business.maps
    ),

    instagram_url: getValue(
      contentBusiness.instagramUrl,
      business.instagram_url
    ),

    facebook_url: getValue(
      contentBusiness.facebookUrl,
      business.facebook_url
    ),

    tiktok_url: getValue(
      contentBusiness.tiktokUrl,
      business.tiktok_url
    ),

    theme: themeId,
  };

  // ==========================================
  // CART CALCULATION
  // ==========================================

  const total = useMemo(
    () => calculateCart(cart),
    [cart]
  );

  const cartQuantity = cart.reduce(
    (quantity, item) => quantity + item.quantity,
    0
  );

  // ==========================================
  // CART
  // ==========================================

  function add(product) {
    if (previewMode) return;

    setCartError('');

    const found = cart.find(
      (item) => item.id === product.id
    );

    if (found) {
      setCart((current) =>
        current.map((item) =>
          item.id === product.id
            ? {
                ...item,
                quantity: Math.min(99, item.quantity + 1),
              }
            : item
        )
      );

      return;
    }

    if (cart.length >= 30) {
      setCartError('Keranjang maksimal 30 jenis produk.');
      setCartOpen(true);
      return;
    }

    setCart((current) => [
      ...current,
      {
        ...product,
        quantity: 1,
      },
    ]);
  }

  function change(id, delta) {
    if (previewMode) return;

    setCart((current) =>
      current
        .map((item) =>
          item.id === id
            ? {
                ...item,
                quantity: Math.min(
                  99,
                  item.quantity + delta
                ),
              }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  function removeFromCart(id) {
    if (previewMode) return;

    setCart((current) =>
      current.filter((item) => item.id !== id)
    );

    setCartError('');
  }

  // ==========================================
  // OPEN DENOMINATION MODAL
  // ==========================================

  function openDenomination(product) {
    if (previewMode || !product) return;

    setDenominationProduct(product);
    setSelectedDenominationId('');
    setDenominationValues({});
    setDenominationError('');
    setDenominationSending(false);
  }

  // ==========================================
  // CLOSE DENOMINATION MODAL
  // ==========================================

  function closeDenomination() {
    if (denominationSending) return;

    setDenominationProduct(null);
    setSelectedDenominationId('');
    setDenominationValues({});
    setDenominationError('');
  }

  // ==========================================
  // UPDATE CUSTOMER FIELD
  // ==========================================

  function updateDenominationField(field, value) {
    const key = getFieldKey(field);

    setDenominationValues((current) => ({
      ...current,
      [key]: value,
    }));

    setDenominationError('');
  }

  // ==========================================
  // DENOMINATION WHATSAPP ORDER
  // ==========================================

  async function submitDenomination() {
    if (
      previewMode ||
      !denominationProduct ||
      denominationSending
    ) {
      return;
    }

    const product = denominationProduct;

    const selectedDenomination = (
      product.denominations || []
    ).find(
      (item) => item.id === selectedDenominationId
    );

    if (!selectedDenomination) {
      setDenominationError(
        'Silakan pilih nominal yang ingin dipesan.'
      );
      return;
    }

    if (
      !selectedDenomination.is_active ||
      !selectedDenomination.is_available
    ) {
      setDenominationError(
        'Nominal tersebut sedang tidak tersedia.'
      );
      return;
    }

    const fields = product.form_fields || [];

    const missingField = fields.find((field) => {
      if (!field.is_required) return false;

      const value = String(
        denominationValues[getFieldKey(field)] || ''
      ).trim();

      return !value;
    });

    if (missingField) {
      setDenominationError(
        `Kolom "${missingField.label}" wajib diisi.`
      );
      return;
    }

    if (!storefrontBusiness.whatsapp_number) {
      setDenominationError(
        'Nomor WhatsApp usaha belum tersedia.'
      );
      return;
    }

    // Buka tab langsung dari interaksi pengguna
    // agar tidak diblokir browser.
    const whatsappTab = window.open(
      'about:blank',
      '_blank'
    );

    if (!whatsappTab) {
      setDenominationError(
        'Izinkan pop-up pada browser untuk membuka WhatsApp.'
      );
      return;
    }

    whatsappTab.opener = null;

    setDenominationSending(true);
    setDenominationError('');

    try {
      const params = new URLSearchParams({
        ids: product.id,
        denomination_id: selectedDenomination.id,
      });

      const response = await fetch(
        `/api/storefront/${encodeURIComponent(
          business.slug
        )}/availability?${params.toString()}`,
        {
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        throw new Error(
          'Produk atau nominal sudah tidak tersedia. Silakan periksa kembali.'
        );
      }

      const result = await response.json();

      const freshProduct = result.product;
      const freshDenomination = result.denomination;

      if (
        !freshProduct ||
        !freshProduct.is_active ||
        !freshProduct.is_available ||
        freshProduct.product_type !== 'denomination'
      ) {
        throw new Error(
          'Produk sudah tidak tersedia. Silakan pilih produk lain.'
        );
      }

      if (
        !freshDenomination ||
        !freshDenomination.is_active ||
        !freshDenomination.is_available
      ) {
        throw new Error(
          'Nominal yang dipilih baru saja habis atau dinonaktifkan.'
        );
      }

      // Periksa perubahan harga.
      if (
        Number(freshDenomination.price) !==
        Number(selectedDenomination.price)
      ) {
        setLiveProducts((current) =>
          current.map((item) => {
            if (item.id !== product.id) return item;

            return {
              ...item,
              ...freshProduct,
              denominations: (
                item.denominations || []
              ).map((nominal) =>
                nominal.id === freshDenomination.id
                  ? {
                      ...nominal,
                      ...freshDenomination,
                      price: Number(freshDenomination.price),
                    }
                  : nominal
              ),
            };
          })
        );

        throw new Error(
          'Harga nominal baru saja berubah. Harga terbaru sudah diperbarui. Silakan periksa dan pesan kembali.'
        );
      }

      const message = buildDenominationMessage({
        businessName: storefrontBusiness.name,
        product: freshProduct,
        denomination: {
          ...freshDenomination,
          price: Number(freshDenomination.price),
        },
        fields,
        values: denominationValues,
      });

      whatsappTab.location.href = whatsappUrl(
        storefrontBusiness.whatsapp_number,
        message
      );

      setDenominationProduct(null);
      setSelectedDenominationId('');
      setDenominationValues({});
      setDenominationError('');
    } catch (error) {
      whatsappTab.close();

      setDenominationError(
        error.message ||
          'Terjadi kesalahan saat memeriksa pesanan. Silakan coba lagi.'
      );
    } finally {
      setDenominationSending(false);
    }
  }

  // ==========================================
  // DIRECT WHATSAPP ORDER - REGULAR PRODUCT
  // ==========================================

  async function orderDirect(product) {
    if (previewMode) return;
    if (directBusy) return;

    const tab = window.open('about:blank', '_blank');

    if (!tab) {
      setDirectErrors((current) => ({
        ...current,
        [product.id]:
          'Izinkan pop-up untuk membuka WhatsApp.',
      }));

      return;
    }

    tab.opener = null;

    setDirectBusy(product.id);

    setDirectErrors((current) => ({
      ...current,
      [product.id]: '',
    }));

    try {
      const response = await fetch(
        `/api/storefront/${business.slug}/availability?ids=${encodeURIComponent(
          product.id
        )}`,
        {
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        throw new Error(
          'Tidak dapat memeriksa produk. Coba lagi.'
        );
      }

      const result = await response.json();
      const fresh = result.products?.[0];

      if (
        !fresh ||
        !fresh.is_active ||
        !fresh.is_available
      ) {
        tab.close();

        setLiveProducts((current) =>
          current.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  is_active: false,
                  is_available: false,
                }
              : item
          )
        );

        setDirectErrors((current) => ({
          ...current,
          [product.id]:
            'Produk sudah tidak tersedia. Silakan pilih produk lain.',
        }));

        return;
      }

      if (
        Number(fresh.price) !== Number(product.price)
      ) {
        tab.close();

        setLiveProducts((current) =>
          current.map((item) =>
            item.id === product.id
              ? {
                  ...item,
                  ...fresh,
                  price: Number(fresh.price),
                }
              : item
          )
        );

        setDirectErrors((current) => ({
          ...current,
          [product.id]:
            'Harga produk baru saja berubah. Periksa harga terbaru, lalu tekan pesan kembali.',
        }));

        return;
      }

      tab.location.href = whatsappUrl(
        storefrontBusiness.whatsapp_number,
        buildSingleProductMessage(fresh)
      );
    } catch (error) {
      tab.close();

      setDirectErrors((current) => ({
        ...current,
        [product.id]:
          error.message || 'Terjadi kesalahan. Coba lagi.',
      }));
    } finally {
      setDirectBusy('');
    }
  }

  // ==========================================
  // CART WHATSAPP ORDER
  // ==========================================

  async function sendCart() {
    if (previewMode) return;
    if (!cart.length || sending) return;

    if (
      cart.some(
        (item) =>
          !item.is_active ||
          !item.is_available ||
          item.quantity < 1
      )
    ) {
      setCartError(
        'Ada produk yang tidak tersedia. Periksa keranjang terlebih dahulu.'
      );

      return;
    }

    const whatsappTab = window.open(
      'about:blank',
      '_blank'
    );

    if (!whatsappTab) {
      setCartError(
        'Izinkan pop-up untuk membuka WhatsApp.'
      );

      return;
    }

    whatsappTab.opener = null;

    setSending(true);
    setCartError('');

    try {
      const ids = cart
        .map((item) => item.id)
        .join(',');

      const response = await fetch(
        `/api/storefront/${business.slug}/availability?ids=${encodeURIComponent(
          ids
        )}`,
        {
          cache: 'no-store',
        }
      );

      if (!response.ok) {
        throw new Error(
          'Tidak dapat memeriksa ketersediaan produk. Coba lagi.'
        );
      }

      const result = await response.json();

      const fresh = new Map(
        (result.products || []).map((item) => [
          item.id,
          item,
        ])
      );

      const missing = cart.filter(
        (item) => !fresh.has(item.id)
      );

      const changed = cart.filter(
        (item) =>
          fresh.has(item.id) &&
          Number(fresh.get(item.id).price) !==
            Number(item.price)
      );

      const unavailable = cart.filter(
        (item) =>
          fresh.has(item.id) &&
          (
            !fresh.get(item.id).is_available ||
            !fresh.get(item.id).is_active
          )
      );

      if (
        missing.length ||
        unavailable.length ||
        changed.length
      ) {
        setCart((current) =>
          current.map((item) => {
            if (!fresh.has(item.id)) {
              return {
                ...item,
                is_active: false,
                is_available: false,
              };
            }

            return {
              ...item,
              ...fresh.get(item.id),
              price: Number(
                fresh.get(item.id).price
              ),
            };
          })
        );

        whatsappTab.close();

        setCartError(
          'Ada produk yang berubah, tidak tersedia, atau harganya diperbarui. Periksa keranjang sebelum mengirim kembali.'
        );

        return;
      }

      const message = buildCartMessage({
        businessName: storefrontBusiness.name,
        items: cart,
        customerName,
        note,
      });

      whatsappTab.location.href = whatsappUrl(
        storefrontBusiness.whatsapp_number,
        message
      );
    } catch (error) {
      whatsappTab.close();

      setCartError(
        error.message || 'Terjadi kesalahan. Coba lagi.'
      );
    } finally {
      setSending(false);
    }
  }

  // ==========================================
  // DENOMINATION MODAL DATA
  // ==========================================

  const denominationOptions =
    denominationProduct?.denominations || [];

  const denominationFields =
    denominationProduct?.form_fields || [];

  const selectedDenomination =
    denominationOptions.find(
      (item) => item.id === selectedDenominationId
    );

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div
      className="storefront"
      style={{
        '--store-primary': theme.primary,
        '--store-soft': theme.soft,
        '--store-text': theme.text,
      }}
    >
      {/* PREVIEW BANNER */}

      {previewMode && (
        <div className="store-preview-banner">
          <div>
            <strong>
              <CheckCircle2 size={17} />
              Mode Pratinjau
            </strong>

            <span>
              Website ini belum ditampilkan secara publik.
            </span>
          </div>

          <a href="/dashboard">
            Kembali ke dashboard
          </a>
        </div>
      )}

      {/* SHARED WEBSITE RENDERER */}

      <WebsiteRenderer
        business={storefrontBusiness}
        designConfig={designConfig}
        contentConfig={contentConfig}
        products={liveProducts}
        productCategories={productCategories}
        businessBanners={businessBanners}
        cartEnabled={Boolean(cartEnabled)}
        previewMode={previewMode}
        onAddToCart={add}
        onOrderProduct={orderDirect}
        onOrderDenomination={openDenomination}
      />

      {/* CART FLOATING BUTTON */}

      {!previewMode &&
        cartEnabled &&
        cart.length > 0 && (
          <button
            type="button"
            className="btn cart-fab"
            style={{
              background: theme.primary,
            }}
            onClick={() => setCartOpen(true)}
          >
            <ShoppingBag size={18} />

            Keranjang ({cartQuantity}) ·{' '}
            {formatRupiah(total)}
          </button>
        )}

      {/* ======================================
          DENOMINATION CHECKOUT MODAL
      ====================================== */}

      {!previewMode && denominationProduct && (
        <div
          role="presentation"
          onClick={(event) => {
            if (
              event.target === event.currentTarget
            ) {
              closeDenomination();
            }
          }}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 10000,
            background: 'rgba(15, 23, 42, 0.62)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 16,
            overflowY: 'auto',
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="denomination-modal-title"
            style={{
              width: '100%',
              maxWidth: 520,
              maxHeight: 'min(90vh, 760px)',
              overflowY: 'auto',
              background: '#fff',
              borderRadius: 18,
              boxShadow: '0 24px 70px rgba(0,0,0,.22)',
              padding: 22,
              color: '#172033',
            }}
          >
            {/* MODAL HEADER */}

            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 14,
                marginBottom: 18,
              }}
            >
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 7,
                    color: theme.text,
                    fontSize: 11,
                    fontWeight: 800,
                    letterSpacing: '.08em',
                    marginBottom: 6,
                  }}
                >
                  <Gamepad2 size={15} />
                  PILIH NOMINAL
                </div>

                <h2
                  id="denomination-modal-title"
                  style={{
                    fontSize: 19,
                    fontWeight: 800,
                    lineHeight: 1.35,
                    margin: 0,
                  }}
                >
                  {denominationProduct.name}
                </h2>

                {denominationProduct.description && (
                  <p
                    style={{
                      fontSize: 12,
                      color: '#64748b',
                      lineHeight: 1.6,
                      margin: '5px 0 0',
                    }}
                  >
                    {denominationProduct.description}
                  </p>
                )}
              </div>

              <button
                type="button"
                aria-label="Tutup"
                disabled={denominationSending}
                onClick={closeDenomination}
                style={{
                  width: 34,
                  height: 34,
                  flexShrink: 0,
                  border: '1px solid #e2e8f0',
                  borderRadius: 10,
                  background: '#fff',
                  color: '#64748b',
                  display: 'grid',
                  placeItems: 'center',
                  cursor: 'pointer',
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* DENOMINATION OPTIONS */}

            <div style={{ marginBottom: 20 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 750,
                  marginBottom: 10,
                }}
              >
                Pilih nominal
              </div>

              {denominationOptions.length === 0 ? (
                <div
                  style={{
                    padding: 16,
                    textAlign: 'center',
                    background: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    borderRadius: 12,
                    color: '#64748b',
                    fontSize: 13,
                  }}
                >
                  Belum ada nominal yang tersedia.
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns:
                      'repeat(auto-fit, minmax(135px, 1fr))',
                    gap: 9,
                  }}
                >
                  {denominationOptions.map((item) => {
                    const selected =
                      selectedDenominationId === item.id;

                    const available =
                      item.is_active && item.is_available;

                    return (
                      <button
                        key={item.id}
                        type="button"
                        disabled={
                          !available || denominationSending
                        }
                        onClick={() => {
                          setSelectedDenominationId(item.id);
                          setDenominationError('');
                        }}
                        style={{
                          textAlign: 'left',
                          padding: '12px 13px',
                          borderRadius: 11,
                          border: selected
                            ? `2px solid ${theme.primary}`
                            : '1px solid #e2e8f0',
                          background: selected
                            ? theme.soft
                            : available
                              ? '#fff'
                              : '#f8fafc',
                          color: available
                            ? '#172033'
                            : '#94a3b8',
                          cursor: available
                            ? 'pointer'
                            : 'not-allowed',
                          opacity: available ? 1 : 0.72,
                          minHeight: 72,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 13,
                            fontWeight: 750,
                            marginBottom: 5,
                          }}
                        >
                          {item.name}
                        </div>

                        <div
                          style={{
                            fontSize: 12,
                            fontWeight: 700,
                            color: available
                              ? theme.text
                              : '#94a3b8',
                          }}
                        >
                          {formatRupiah(item.price)}
                        </div>

                        {!available && (
                          <div
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              marginTop: 5,
                              color: '#dc2626',
                            }}
                          >
                            Habis
                          </div>
                        )}

                        {selected && available && (
                          <div
                            style={{
                              fontSize: 10,
                              fontWeight: 750,
                              color: theme.primary,
                              marginTop: 5,
                            }}
                          >
                            ✓ Dipilih
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* CUSTOMER INPUT FIELDS */}

            {denominationFields.length > 0 && (
              <div style={{ marginBottom: 20 }}>
                <div
                  style={{
                    fontSize: 13,
                    fontWeight: 750,
                    marginBottom: 10,
                  }}
                >
                  Data pelanggan
                </div>

                <div
                  style={{
                    display: 'grid',
                    gap: 12,
                  }}
                >
                  {denominationFields.map((field) => {
                    const key = getFieldKey(field);

                    return (
                      <div key={field.id}>
                        <label
                          htmlFor={`denomination-field-${field.id}`}
                          style={{
                            display: 'block',
                            fontSize: 12,
                            fontWeight: 700,
                            marginBottom: 6,
                            color: '#334155',
                          }}
                        >
                          {field.label}

                          {field.is_required && (
                            <span
                              style={{
                                color: '#dc2626',
                                marginLeft: 3,
                              }}
                            >
                              *
                            </span>
                          )}
                        </label>

                        <input
                          id={`denomination-field-${field.id}`}
                          type="text"
                          value={
                            denominationValues[key] || ''
                          }
                          placeholder={
                            field.placeholder ||
                            `Masukkan ${field.label}`
                          }
                          required={Boolean(field.is_required)}
                          disabled={denominationSending}
                          onChange={(event) =>
                            updateDenominationField(
                              field,
                              event.target.value
                            )
                          }
                          style={{
                            width: '100%',
                            height: 42,
                            padding: '0 12px',
                            border: '1px solid #dbe3ec',
                            borderRadius: 9,
                            background: '#fff',
                            color: '#172033',
                            fontSize: 13,
                            outlineColor: theme.primary,
                            boxSizing: 'border-box',
                          }}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* SELECTED PRICE */}

            {selectedDenomination && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  padding: '13px 14px',
                  background: theme.soft,
                  borderRadius: 11,
                  marginBottom: 14,
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: 11,
                      color: '#64748b',
                      marginBottom: 3,
                    }}
                  >
                    Total pembayaran
                  </div>

                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 850,
                      color: theme.text,
                    }}
                  >
                    {formatRupiah(
                      selectedDenomination.price
                    )}
                  </div>
                </div>

                <CheckCircle2
                  size={21}
                  color={theme.primary}
                />
              </div>
            )}

            {/* ERROR */}

            {denominationError && (
              <div
                role="alert"
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                  padding: 11,
                  marginBottom: 14,
                  borderRadius: 9,
                  background: '#fef2f2',
                  color: '#b91c1c',
                  fontSize: 12,
                  lineHeight: 1.5,
                }}
              >
                <AlertCircle
                  size={16}
                  style={{ flexShrink: 0, marginTop: 1 }}
                />

                {denominationError}
              </div>
            )}

            {/* SUBMIT */}

            <button
              type="button"
              disabled={
                denominationSending ||
                !selectedDenomination ||
                !selectedDenomination.is_active ||
                !selectedDenomination.is_available
              }
              onClick={submitDenomination}
              style={{
                width: '100%',
                minHeight: 45,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 9,
                border: 0,
                borderRadius: 10,
                background:
                  denominationSending ||
                  !selectedDenomination
                    ? '#94a3b8'
                    : theme.primary,
                color: '#fff',
                fontSize: 13,
                fontWeight: 750,
                cursor:
                  denominationSending ||
                  !selectedDenomination
                    ? 'not-allowed'
                    : 'pointer',
              }}
            >
              <MessageCircle size={17} />

              {denominationSending
                ? 'Memeriksa pesanan...'
                : 'Pesan melalui WhatsApp'}
            </button>

            <p
              style={{
                fontSize: 10,
                lineHeight: 1.5,
                color: '#94a3b8',
                textAlign: 'center',
                margin: '10px 0 0',
              }}
            >
              Harga dan ketersediaan akan diperiksa kembali
              sebelum pesanan diteruskan.
            </p>
          </div>
        </div>
      )}

      {/* ======================================
          CART DIALOG
      ====================================== */}

      {!previewMode &&
        cartEnabled &&
        cartOpen && (
          <div
            className="cart-panel"
            role="dialog"
            aria-modal="true"
            aria-label="Keranjang belanja"
            onClick={(event) => {
              if (
                event.target === event.currentTarget
              ) {
                setCartOpen(false);
              }
            }}
          >
            <div className="cart-content">
              <div className="store-cart-heading">
                <div>
                  <span
                    className="eyebrow"
                    style={{ color: theme.text }}
                  >
                    PESANAN KAMU
                  </span>

                  <h2>Keranjang pesanan</h2>

                  <p className="muted">
                    Periksa pesanan sebelum dikirim.
                  </p>
                </div>

                <button
                  type="button"
                  aria-label="Tutup keranjang"
                  onClick={() => setCartOpen(false)}
                  className="store-cart-close"
                >
                  <X />
                </button>
              </div>

              {cartError && (
                <div
                  className="notice error"
                  role="alert"
                >
                  {cartError}
                </div>
              )}

              {cart.length === 0 ? (
                <div className="empty">
                  <ShoppingBag size={34} />
                  <p>Keranjang masih kosong.</p>
                </div>
              ) : (
                <>
                  <div className="store-cart-items">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="store-cart-item"
                      >
                        <div className="store-cart-item-top">
                          <div>
                            <strong>{item.name}</strong>

                            <div className="muted">
                              {formatRupiah(item.price)} / produk
                            </div>
                          </div>

                          <strong>
                            {formatRupiah(
                              item.price * item.quantity
                            )}
                          </strong>
                        </div>

                        <div className="store-cart-controls">
                          <button
                            type="button"
                            className="btn secondary"
                            aria-label={`Kurangi ${item.name}`}
                            onClick={() =>
                              change(item.id, -1)
                            }
                          >
                            <Minus size={15} />
                          </button>

                          <strong>
                            {item.quantity}
                          </strong>

                          <button
                            type="button"
                            className="btn secondary"
                            aria-label={`Tambah ${item.name}`}
                            disabled={item.quantity >= 99}
                            onClick={() =>
                              change(item.id, 1)
                            }
                          >
                            <Plus size={15} />
                          </button>

                          <button
                            type="button"
                            className="store-cart-remove"
                            onClick={() =>
                              removeFromCart(item.id)
                            }
                          >
                            Hapus
                          </button>
                        </div>

                        {(
                          !item.is_available ||
                          !item.is_active
                        ) && (
                          <p className="notice error">
                            Produk ini sudah tidak tersedia.
                            Hapus dari keranjang untuk melanjutkan.
                          </p>
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="store-cart-form">
                    <div className="field">
                      <label htmlFor="customerName">
                        Nama pelanggan
                      </label>

                      <input
                        id="customerName"
                        value={customerName}
                        onChange={(event) =>
                          setCustomerName(
                            event.target.value
                          )
                        }
                        placeholder="Nama kamu"
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="note">
                        Catatan (opsional)
                      </label>

                      <textarea
                        id="note"
                        value={note}
                        onChange={(event) =>
                          setNote(event.target.value)
                        }
                        placeholder="Contoh: sambal dipisah"
                      />
                    </div>

                    <div className="store-cart-total">
                      <span>Estimasi total</span>
                      <strong>
                        {formatRupiah(total)}
                      </strong>
                    </div>

                    <p className="muted store-cart-disclaimer">
                      Harga dan ketersediaan akhir akan
                      dikonfirmasi oleh pemilik usaha melalui
                      WhatsApp.
                    </p>

                    <button
                      type="button"
                      className="btn store-cart-submit"
                      style={{
                        background: theme.primary,
                      }}
                      disabled={
                        sending ||
                        cart.some(
                          (item) =>
                            !item.is_available ||
                            !item.is_active ||
                            item.quantity < 1
                        )
                      }
                      onClick={sendCart}
                    >
                      <MessageCircle size={17} />

                      {sending
                        ? 'Memeriksa produk...'
                        : 'Kirim pesanan ke WhatsApp'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
    </div>
  );
}