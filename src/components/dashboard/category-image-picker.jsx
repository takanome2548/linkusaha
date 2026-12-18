
'use client';

import { useState } from 'react';
import {
  Search,
  Image as ImageIcon,
  CheckCircle2,
  LoaderCircle,
  X,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

function normalizeResult(item) {
  const source =
    item.source_type === 'wikimedia'
      ? 'wikimedia'
      : 'google-play';

  return {
    id: item.id,
    title: item.title || 'Gambar game',
    imageUrl: item.image_url || '',
    source,
    sourceLabel: item.source || (
      source === 'wikimedia'
        ? 'Wikimedia Commons'
        : 'Google Play Store'
    ),
    credit: item.credit || '',
    license: item.license || '',
    sourceUrl: item.source_url || '',
  };
}

export default function CategoryImagePicker() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  async function handleSearch() {
    const keyword = query.trim();

    if (keyword.length < 2) {
      setError('Masukkan minimal 2 karakter nama game.');
      return;
    }

    setLoading(true);
    setError('');
    setResults([]);
    setSelected(null);
    setSearched(true);

    try {
      const response = await fetch(
        `/api/category-images?q=${encodeURIComponent(keyword)}`,
        {
          method: 'GET',
          cache: 'no-store',
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || 'Gagal mencari gambar.'
        );
      }

      const items = Array.isArray(data.results)
        ? data.results
        : [];

      const normalized = items
        .map(normalizeResult)
        .filter((item) => item.imageUrl);

      setResults(normalized);

      if (normalized.length === 0) {
        setError(
          'Tidak ada gambar ditemukan. Coba nama game lainnya.'
        );
      }
    } catch (err) {
      setError(
        err.message || 'Terjadi kesalahan saat mencari gambar.'
      );
    } finally {
      setLoading(false);
    }
  }

  function selectImage(item) {
    setSelected(item);
  }

  function clearSelection() {
    setSelected(null);
  }

  return (
    <div
      style={{
        display: 'grid',
        gap: 14,
        padding: 16,
        border: '1px solid var(--line)',
        borderRadius: 14,
        background: 'var(--surface, #fff)',
      }}
    >
      <div>
        <strong style={{ fontSize: 14 }}>
          Gambar kategori otomatis
        </strong>

        <p
          className="muted"
          style={{
            margin: '5px 0 0',
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          Cari ikon atau logo game dari Google Play Store dan
          Wikimedia Commons. Pilih gambar yang paling sesuai.
        </p>
      </div>

      {/* PENCARIAN TANPA FORM BERSARANG */}

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              handleSearch();
            }
          }}
          placeholder="Contoh: Mobile Legends"
          maxLength={80}
          aria-label="Cari gambar game"
          style={{
            flex: '1 1 180px',
            minWidth: 0,
          }}
        />

        <button
          type="button"
          className="btn"
          disabled={loading}
          onClick={handleSearch}
        >
          {loading ? (
            <LoaderCircle size={16} />
          ) : (
            <Search size={16} />
          )}

          {loading ? 'Mencari...' : 'Cari gambar'}
        </button>
      </div>

      {error && (
        <div
          role="status"
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: 8,
            padding: 11,
            borderRadius: 9,
            background: '#fff4ed',
            color: '#a34b19',
            fontSize: 12,
            lineHeight: 1.6,
          }}
        >
          <AlertCircle size={16} style={{ flexShrink: 0 }} />
          {error}
        </div>
      )}

      {selected && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '76px minmax(0, 1fr) auto',
            alignItems: 'center',
            gap: 12,
            padding: 12,
            border: '1px solid #16845b',
            borderRadius: 12,
            background: '#f0faf5',
          }}
        >
          <img
            src={selected.imageUrl}
            alt={selected.title}
            style={{
              width: 76,
              height: 76,
              objectFit: 'cover',
              borderRadius: 10,
              background: '#e5e7eb',
            }}
          />

          <div style={{ minWidth: 0 }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                color: '#16845b',
                fontSize: 12,
                fontWeight: 700,
              }}
            >
              <CheckCircle2 size={15} />
              Gambar dipilih
            </div>

            <strong
              style={{
                display: 'block',
                marginTop: 4,
                fontSize: 13,
                overflowWrap: 'anywhere',
              }}
            >
              {selected.title}
            </strong>

            <span
              className="muted"
              style={{
                display: 'block',
                marginTop: 4,
                fontSize: 11,
              }}
            >
              {selected.sourceLabel}
            </span>

            {selected.license && (
              <span
                className="muted"
                style={{
                  display: 'block',
                  marginTop: 3,
                  fontSize: 11,
                }}
              >
                Lisensi: {selected.license}
              </span>
            )}
          </div>

          <button
            type="button"
            className="btn outline"
            onClick={clearSelection}
            aria-label="Batalkan pilihan gambar"
            title="Batalkan pilihan"
            style={{
              padding: 8,
              minWidth: 36,
            }}
          >
            <X size={16} />
          </button>
        </div>
      )}

      {results.length > 0 && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 10,
            }}
          >
            <strong style={{ fontSize: 13 }}>
              Hasil pencarian
            </strong>

            <span className="muted" style={{ fontSize: 11 }}>
              {results.length} gambar ditemukan
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fill, minmax(125px, 1fr))',
              gap: 10,
            }}
          >
            {results.map((item) => {
              const isSelected = selected?.id === item.id;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectImage(item)}
                  aria-pressed={isSelected}
                  style={{
                    position: 'relative',
                    display: 'grid',
                    gap: 7,
                    padding: 9,
                    minWidth: 0,
                    textAlign: 'left',
                    border: isSelected
                      ? '2px solid #16845b'
                      : '1px solid var(--line)',
                    borderRadius: 11,
                    background: isSelected
                      ? '#f0faf5'
                      : 'var(--surface, #fff)',
                    cursor: 'pointer',
                  }}
                >
                  <div
                    style={{
                      width: '100%',
                      aspectRatio: '1 / 1',
                      overflow: 'hidden',
                      borderRadius: 8,
                      background: '#f1f2f3',
                    }}
                  >
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'contain',
                      }}
                    />
                  </div>

                  <strong
                    style={{
                      fontSize: 12,
                      lineHeight: 1.4,
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {item.title}
                  </strong>

                  <span
                    className="muted"
                    style={{
                      fontSize: 10,
                      lineHeight: 1.4,
                    }}
                  >
                    {item.sourceLabel}
                  </span>

                  {item.license && (
                    <span
                      className="muted"
                      style={{
                        fontSize: 10,
                        lineHeight: 1.4,
                      }}
                    >
                      {item.license}
                    </span>
                  )}

                  {item.sourceUrl && (
                    <span
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 4,
                        fontSize: 10,
                        color: 'var(--green)',
                      }}
                    >
                      <ExternalLink size={11} />
                      Informasi sumber
                    </span>
                  )}

                  {isSelected && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 13,
                        right: 13,
                        display: 'grid',
                        placeItems: 'center',
                        width: 25,
                        height: 25,
                        borderRadius: 20,
                        color: '#fff',
                        background: '#16845b',
                      }}
                    >
                      <CheckCircle2 size={16} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {searched && results.length > 0 && (
        <p
          className="muted"
          style={{
            margin: 0,
            fontSize: 11,
            lineHeight: 1.6,
          }}
        >
          Pastikan gambar sesuai dan periksa hak penggunaannya.
          Gambar Google Play tidak otomatis bebas digunakan
          secara komersial.
        </p>
      )}

      {/* DATA UNTUK SERVER ACTION */}

      {selected && (
        <>
          <input
            type="hidden"
            name="image_url"
            value={selected.imageUrl}
          />

          <input
            type="hidden"
            name="image_source"
            value={selected.source}
          />

          <input
            type="hidden"
            name="image_credit"
            value={selected.credit}
          />

          <input
            type="hidden"
            name="image_license"
            value={selected.license}
          />

          <input
            type="hidden"
            name="image_source_url"
            value={selected.sourceUrl}
          />
        </>
      )}

      {!selected && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: 'var(--muted)',
            fontSize: 12,
          }}
        >
          <ImageIcon size={15} />
          Belum memilih gambar otomatis.
        </div>
      )}
    </div>
  );
}
