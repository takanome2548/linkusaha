
'use client';

import { useMemo, useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  X,
  MessageCircle,
  CheckCircle2,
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

// ==========================================
// MAIN COMPONENT
// ==========================================

export function StorefrontClient({
  business,
  products,
  productCategories = [],
  cartEnabled,
  previewMode = false,
  designConfig = {},
  contentConfig = {},
}) {
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [note, setNote] = useState('');
  const [cartError, setCartError] = useState('');
  const [sending, setSending] = useState(false);

  const [liveProducts, setLiveProducts] = useState(products || []);
  const [directBusy, setDirectBusy] = useState('');
  const [directErrors, setDirectErrors] = useState({});

  const contentBusiness = contentConfig?.business || {};
  const contentSections = contentConfig?.sections || {};

  const themeId =
    designConfig?.themeId || business?.theme || 'fresh-green';

  const theme = themes[themeId] || themes['fresh-green'];

  // ==========================================
  // NORMALIZE BUSINESS DATA
  // ==========================================

  // Data yang diedit melalui editor diprioritaskan.
  // Data database menjadi fallback jika konten editor kosong.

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

    tagline: getValue(
      contentBusiness.tagline
    ),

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
  // DIRECT WHATSAPP ORDER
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
        cartEnabled={Boolean(cartEnabled)}
        previewMode={previewMode}
        onAddToCart={add}
        onOrderProduct={orderDirect}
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

      {/* CART DIALOG */}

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
