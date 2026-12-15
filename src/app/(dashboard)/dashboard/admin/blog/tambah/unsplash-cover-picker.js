
'use client';

import { useState } from 'react';

import {
  searchUnsplashPhotos,
  trackUnsplashSelection,
} from '@/lib/actions/blog-unsplash';

import { generateBlogWithAI } from '@/lib/actions/blog-ai';

export default function UnsplashCoverPicker({
  title,
  excerpt,
  content,
  image,
  onImageChange,
  onCreditChange,
}) {
  const [photos, setPhotos] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [selectedId, setSelectedId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function searchImages() {
    setLoading(true);
    setError('');
    setMessage('');
    setPhotos([]);

    try {
      let searchQuery = query.trim();

      if (!searchQuery) {
        const aiResult = await generateBlogWithAI({
          task: 'cover_keywords',
          title,
          excerpt,
          content,
        });

        if (!aiResult.success) {
          throw new Error(aiResult.error);
        }

        searchQuery = aiResult.data.value;
        setQuery(searchQuery);
      }

      const result = await searchUnsplashPhotos(searchQuery);

      if (!result.success) {
        throw new Error(result.error);
      }

      setPhotos(result.photos);

      if (result.photos.length === 0) {
        setMessage('Tidak ditemukan gambar. Coba kata kunci lain.');
      }
    } catch (err) {
      setError(err.message || 'Gagal mencari gambar.');
    } finally {
      setLoading(false);
    }
  }

  async function choosePhoto(photo) {
    setSelectedId(photo.id);
    setError('');
    setMessage('');

    try {
      const tracked = await trackUnsplashSelection(
        photo.id,
        photo.downloadLocation
      );

      if (!tracked.success) {
        throw new Error(tracked.error);
      }

      onImageChange(photo.imageUrl);

      onCreditChange({
        name: photo.photographer,
        profileUrl: photo.photographerUrl,
        photoUrl: photo.photoUrl,
      });

      setMessage('Gambar berhasil dipilih sebagai cover.');
    } catch (err) {
      setError(err.message || 'Gagal memilih gambar.');
    } finally {
      setSelectedId('');
    }
  }

  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div>
        <label
          htmlFor="unsplash-query"
          style={{
            display: 'block',
            marginBottom: 8,
            fontSize: 12,
            fontWeight: 700,
          }}
        >
          Kata Kunci Gambar
        </label>

        <input
          id="unsplash-query"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              searchImages();
            }
          }}
          placeholder="Kosongkan untuk rekomendasi AI..."
          style={inputStyle}
        />

        <p style={hintStyle}>
          Kosongkan agar AI menentukan kata kunci dari judul dan isi artikel.
        </p>
      </div>

      <button
        type="button"
        onClick={searchImages}
        disabled={loading}
        style={{
          ...searchButton,
          opacity: loading ? 0.6 : 1,
        }}
      >
        {loading ? 'Mencari gambar...' : '✦ Cari Gambar Unsplash'}
      </button>

      {error && (
        <div style={errorStyle}>
          {error}
        </div>
      )}

      {message && (
        <div style={successStyle}>
          {message}
        </div>
      )}

      {image && (
        <div style={{ display: 'grid', gap: 7 }}>
          <strong style={{ fontSize: 11 }}>
            Cover Terpilih
          </strong>

          <img
            src={image}
            alt="Cover artikel terpilih"
            style={{
              width: '100%',
              aspectRatio: '16 / 9',
              objectFit: 'cover',
              borderRadius: 10,
              border: '1px solid var(--line)',
            }}
          />
        </div>
      )}

      {photos.length > 0 && (
        <div>
          <strong style={{ fontSize: 12 }}>
            Hasil Pencarian ({photos.length})
          </strong>

          <div className="unsplash-grid">
            {photos.map((photo) => (
              <div
                key={photo.id}
                className="unsplash-photo"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.description}
                />

                <div className="unsplash-photo-info">
                  <span title={photo.photographer}>
                    {photo.photographer}
                  </span>

                  <button
                    type="button"
                    disabled={Boolean(selectedId)}
                    onClick={() => choosePhoto(photo)}
                  >
                    {selectedId === photo.id
                      ? 'Memilih...'
                      : 'Gunakan'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style jsx>{`
        .unsplash-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 9px;
          margin-top: 12px;
        }

        .unsplash-photo {
          overflow: hidden;
          border: 1px solid var(--line);
          border-radius: 10px;
          background: var(--panel);
        }

        .unsplash-photo img {
          display: block;
          width: 100%;
          aspect-ratio: 16 / 10;
          object-fit: cover;
        }

        .unsplash-photo-info {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 5px;
          padding: 8px;
        }

        .unsplash-photo-info span {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          font-size: 10px;
          color: var(--muted);
        }

        .unsplash-photo-info button {
          flex-shrink: 0;
          padding: 6px 9px;
          border: 0;
          border-radius: 6px;
          background: #16845b;
          color: white;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        @media (max-width: 420px) {
          .unsplash-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}

const inputStyle = {
  width: '100%',
  minHeight: 40,
  boxSizing: 'border-box',
  padding: '0 12px',
  border: '1px solid var(--line)',
  borderRadius: 8,
  background: 'var(--panel)',
  color: 'inherit',
  fontSize: 12,
};

const hintStyle = {
  margin: '6px 0 0',
  fontSize: 10,
  lineHeight: 1.6,
  color: 'var(--muted)',
};

const searchButton = {
  width: '100%',
  minHeight: 40,
  border: 0,
  borderRadius: 8,
  background: '#16845b',
  color: '#fff',
  fontSize: 12,
  fontWeight: 700,
  cursor: 'pointer',
};

const errorStyle = {
  padding: 10,
  borderRadius: 8,
  background: '#fef2f2',
  color: '#b91c1c',
  fontSize: 11,
};

const successStyle = {
  padding: 10,
  borderRadius: 8,
  background: '#effaf4',
  color: '#13764f',
  fontSize: 11,
};
