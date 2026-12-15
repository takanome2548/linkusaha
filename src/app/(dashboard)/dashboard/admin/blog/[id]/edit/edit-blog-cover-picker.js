
'use client';

import { useState } from 'react';
import UnsplashCoverPicker from '../../tambah/unsplash-cover-picker';

export default function EditBlogCoverPicker({
  title,
  excerpt,
  content,
  initialImage = '',
  initialCredit = '',
  initialCreditUrl = '',
  initialUnsplashUrl = '',
}) {
  const [image, setImage] = useState(initialImage);
  const [credit, setCredit] = useState({
    name: initialCredit,
    profileUrl: initialCreditUrl,
    photoUrl: initialUnsplashUrl,
  });

  function handleImageChange(value) {
    setImage(value);
  }

  function handleCreditChange(value) {
    setCredit({
      name: value?.name || '',
      profileUrl: value?.profileUrl || '',
      photoUrl: value?.photoUrl || '',
    });
  }

  function handleManualImageChange(value) {
    setImage(value);

    // Kredit Unsplash dihapus jika URL diganti secara manual.
    setCredit({
      name: '',
      profileUrl: '',
      photoUrl: '',
    });
  }

  return (
    <div>
      <input
        type="hidden"
        name="cover_credit"
        value={credit.name}
      />

      <input
        type="hidden"
        name="cover_credit_url"
        value={credit.profileUrl}
      />

      <input
        type="hidden"
        name="cover_unsplash_url"
        value={credit.photoUrl}
      />

      {image && (
        <div style={{ marginBottom: 14 }}>
          <img
            src={image}
            alt="Preview cover artikel"
            style={{
              display: 'block',
              width: '100%',
              aspectRatio: '16 / 9',
              objectFit: 'cover',
              borderRadius: 9,
              background: 'var(--line)',
            }}
          />
        </div>
      )}

      <label
        htmlFor="cover_image"
        style={{
          display: 'block',
          marginBottom: 8,
          fontSize: 12,
          fontWeight: 700,
        }}
      >
        URL Gambar
      </label>

      <input
        id="cover_image"
        name="cover_image"
        type="url"
        value={image}
        onChange={(event) =>
          handleManualImageChange(event.target.value)
        }
        placeholder="https://..."
        style={{
          display: 'block',
          width: '100%',
          minHeight: 42,
          boxSizing: 'border-box',
          padding: '0 13px',
          border: '1px solid var(--line)',
          borderRadius: 9,
          background: 'var(--panel)',
          color: 'inherit',
          fontSize: 13,
          outline: 'none',
        }}
      />

      <p
        style={{
          margin: '7px 0 14px',
          color: 'var(--muted)',
          fontSize: 11,
          lineHeight: 1.6,
        }}
      >
        Kamu bisa menggunakan URL gambar sendiri atau memilih
        gambar dari Unsplash.
      </p>

      <UnsplashCoverPicker
        title={title}
        excerpt={excerpt}
        content={content}
        image={image}
        onImageChange={handleImageChange}
        onCreditChange={handleCreditChange}
      />

      {credit.name && (
        <p
          style={{
            margin: '12px 0 0',
            color: 'var(--muted)',
            fontSize: 11,
            lineHeight: 1.6,
          }}
        >
          Foto oleh {credit.name}. Kredit Unsplash akan disimpan
          bersama artikel.
        </p>
      )}
    </div>
  );
}
