
'use client';

import { useEffect, useState } from 'react';
import {
  ImagePlus,
  Save,
  QrCode,
  LoaderCircle,
  Trash2,
} from 'lucide-react';

import {
  saveQrisSettings,
  deleteQrisSettings,
} from '@/lib/actions/payment-settings';

const theme = {
  ink: '#17211d',
  muted: '#68756e',
  green: '#16845b',
  greenDark: '#106b49',
  mint: '#eaf6ef',
  line: '#e7ece8',
  surface: '#ffffff',
  bg: '#f7faf8',
  danger: '#dc3545',
  dangerDark: '#b42332',
};

const fieldStyle = {
  width: '100%',
  minWidth: 0,
  boxSizing: 'border-box',
  padding: '12px 13px',
  border: `1px solid ${theme.line}`,
  borderRadius: 11,
  background: theme.surface,
  color: theme.ink,
  fontSize: 13,
  outline: 'none',
};

function FormField({ label, children }) {
  return (
    <div style={{ minWidth: 0 }}>
      <label
        style={{
          display: 'block',
          marginBottom: 8,
          color: theme.ink,
          fontSize: 13,
          fontWeight: 700,
        }}
      >
        {label}
      </label>

      {children}
    </div>
  );
}

export default function QrisSettingsForm({ initialData = {} }) {
  const [preview, setPreview] = useState(initialData.imageUrl || '');
  const [fileName, setFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    return () => {
      if (preview?.startsWith('blob:')) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
    ];

    if (!allowedTypes.includes(file.type)) {
      alert('Format gambar harus JPG, PNG, atau WEBP.');
      event.target.value = '';
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran gambar maksimal 5 MB.');
      event.target.value = '';
      return;
    }

    setFileName(file.name);
    setPreview(URL.createObjectURL(file));
  }

  function handleDeleteClick(event) {
    const confirmed = window.confirm(
      'Yakin ingin menghapus gambar QRIS? Pembayaran QRIS juga akan dinonaktifkan.'
    );

    if (!confirmed) {
      event.preventDefault();
      return;
    }

    setDeleting(true);
  }

  return (
    <form
      action={saveQrisSettings}
      onSubmit={() => setLoading(true)}
      style={{
        display: 'grid',
        gap: 20,
        width: '100%',
        minWidth: 0,
      }}
    >
      <div style={{ display: 'grid', gap: 18 }}>
        {/* NAMA PEMILIK */}
        <FormField label="Nama pemilik QRIS">
          <input
            type="text"
            name="account_name"
            defaultValue={initialData.accountName || ''}
            placeholder="Masukkan nama pemilik QRIS"
            style={fieldStyle}
          />
        </FormField>

        {/* UPLOAD DAN PREVIEW */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(min(100%, 250px), 1fr))',
            gap: 18,
            alignItems: 'stretch',
          }}
        >
          {/* UPLOAD */}
          <div style={{ minWidth: 0 }}>
            <FormField label="Upload gambar QRIS">
              <label
                style={{
                  height: 220,
                  minHeight: 220,
                  boxSizing: 'border-box',
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  border: '2px dashed #cbded0',
                  borderRadius: 14,
                  background: theme.bg,
                  cursor: 'pointer',
                }}
              >
                <div
                  style={{
                    width: 46,
                    height: 46,
                    flexShrink: 0,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderRadius: 13,
                    background: theme.mint,
                    color: theme.green,
                    marginBottom: 12,
                  }}
                >
                  <ImagePlus size={23} />
                </div>

                <span
                  style={{
                    color: theme.ink,
                    fontSize: 13,
                    fontWeight: 700,
                  }}
                >
                  Pilih gambar QRIS
                </span>

                <span
                  style={{
                    marginTop: 6,
                    color: theme.muted,
                    fontSize: 11,
                    lineHeight: 1.6,
                  }}
                >
                  JPG, PNG, WEBP
                  <br />
                  Maksimal 5 MB
                </span>

                <input
                  type="file"
                  name="qris_image"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  style={{
                    position: 'absolute',
                    width: 1,
                    height: 1,
                    opacity: 0,
                    overflow: 'hidden',
                  }}
                />
              </label>
            </FormField>

            {fileName && (
              <div
                style={{
                  marginTop: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  background: theme.mint,
                  color: theme.greenDark,
                  fontSize: 11,
                  overflowWrap: 'anywhere',
                }}
              >
                File baru: {fileName}
              </div>
            )}
          </div>

          {/* PREVIEW */}
          <div style={{ minWidth: 0 }}>
            <FormField label="Pratinjau QRIS">
              <div
                style={{
                  height: 220,
                  minHeight: 220,
                  boxSizing: 'border-box',
                  padding: 14,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: `1px solid ${theme.line}`,
                  borderRadius: 14,
                  background: theme.bg,
                  overflow: 'hidden',
                }}
              >
                {preview ? (
                  <img
                    src={preview}
                    alt="Pratinjau QRIS"
                    style={{
                      display: 'block',
                      width: '100%',
                      height: '100%',
                      minHeight: 0,
                      objectFit: 'contain',
                      borderRadius: 8,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      textAlign: 'center',
                      color: theme.muted,
                    }}
                  >
                    <QrCode
                      size={38}
                      strokeWidth={1.4}
                      style={{
                        margin: '0 auto 10px',
                        color: theme.green,
                      }}
                    />

                    <p style={{ margin: 0, fontSize: 12 }}>
                      Belum ada gambar QRIS
                    </p>
                  </div>
                )}
              </div>

              {/* TOMBOL HAPUS DI BAWAH PREVIEW */}
              {initialData.imageUrl && (
                <button
                  type="submit"
                  formAction={deleteQrisSettings}
                  onClick={handleDeleteClick}
                  disabled={loading}
                  style={{
                    width: '100%',
                    minHeight: 43,
                    marginTop: 10,
                    padding: '10px 14px',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    border: `1px solid ${theme.danger}`,
                    borderRadius: 11,
                    background: '#fff5f5',
                    color: theme.danger,
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    opacity: loading ? 0.6 : 1,
                  }}
                >
                  {deleting ? (
                    <>
                      <LoaderCircle
                        size={16}
                        className="animate-spin"
                      />
                      Menghapus QRIS...
                    </>
                  ) : (
                    <>
                      <Trash2 size={16} />
                      Hapus QRIS
                    </>
                  )}
                </button>
              )}
            </FormField>
          </div>
        </div>

        {/* INSTRUKSI */}
        <FormField label="Instruksi pembayaran">
          <textarea
            name="payment_instructions"
            rows={3}
            defaultValue={initialData.instructions || ''}
            placeholder="Silakan scan QRIS dan unggah bukti pembayaran setelah transaksi berhasil."
            style={{
              ...fieldStyle,
              resize: 'vertical',
              lineHeight: 1.7,
            }}
          />
        </FormField>

        {/* STATUS */}
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 11,
            padding: '13px 14px',
            border: `1px solid ${theme.line}`,
            borderRadius: 11,
            background: theme.bg,
            cursor: 'pointer',
          }}
        >
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={initialData.isActive ?? false}
            style={{
              width: 17,
              height: 17,
              flexShrink: 0,
              accentColor: theme.green,
              cursor: 'pointer',
            }}
          />

          <span
            style={{
              color: theme.ink,
              fontSize: 13,
              fontWeight: 600,
            }}
          >
            Aktifkan pembayaran QRIS
          </span>
        </label>
      </div>

      {/* SIMPAN */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
        }}
      >
        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            maxWidth: 280,
            minHeight: 47,
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 9,
            padding: '12px 20px',
            border: 0,
            borderRadius: 12,
            background: loading ? '#8aa99a' : theme.green,
            color: '#ffffff',
            fontSize: 13,
            fontWeight: 700,
            cursor: loading ? 'not-allowed' : 'pointer',
          }}
        >
          {loading ? (
            <>
              <LoaderCircle
                size={17}
                className="animate-spin"
              />
              Menyimpan...
            </>
          ) : (
            <>
              <Save size={17} />
              Simpan Pengaturan QRIS
            </>
          )}
        </button>
      </div>
    </form>
  );
}
