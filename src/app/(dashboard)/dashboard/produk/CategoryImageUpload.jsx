
'use client';

import {
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  UploadCloud,
  ImagePlus,
  X,
  CheckCircle2,
} from 'lucide-react';

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
];

const dropzoneStyle = {
  position: 'relative',
  display: 'grid',
  placeItems: 'center',
  width: '100%',
  minHeight: 155,
  padding: 18,
  border: '1.5px dashed #b9cec0',
  borderRadius: 13,
  background: '#f8fcf9',
  cursor: 'pointer',
  textAlign: 'center',
  overflow: 'hidden',
  transition: 'border-color 0.2s, background 0.2s',
};

const uploadIconStyle = {
  display: 'grid',
  placeItems: 'center',
  width: 46,
  height: 46,
  margin: '0 auto 10px',
  borderRadius: 12,
  background: '#e8f5ec',
  color: '#16845b',
};

export default function CategoryImageUpload({
  name = 'image',
  id = 'category-image',
  existingImageUrl = '',
  helperText = 'JPG, PNG atau WebP. Maksimal 5 MB.',
}) {
  const inputRef = useRef(null);
  const previewRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState(
    existingImageUrl || ''
  );

  const [selectedFileName, setSelectedFileName] =
    useState('');

  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  const hasPreview = Boolean(previewUrl);
  const hasSelectedFile = Boolean(selectedFileName);

  // ==========================================
  // CLEANUP PREVIEW URL
  // ==========================================

  useEffect(() => {
    return () => {
      if (previewRef.current) {
        URL.revokeObjectURL(previewRef.current);
        previewRef.current = null;
      }
    };
  }, []);

  // ==========================================
  // CREATE PREVIEW
  // ==========================================

  function updatePreview(file) {
    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }

    const url = URL.createObjectURL(file);

    previewRef.current = url;

    setPreviewUrl(url);
    setSelectedFileName(file.name);
    setError('');
  }

  // ==========================================
  // VALIDATE FILE
  // ==========================================

  function validateFile(file) {
    if (!file) {
      return 'Pilih gambar terlebih dahulu.';
    }

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return 'Format gambar harus JPG, PNG, atau WebP.';
    }

    if (file.size > MAX_IMAGE_SIZE) {
      return 'Ukuran gambar maksimal 5 MB.';
    }

    return '';
  }

  // ==========================================
  // FILE INPUT CHANGE
  // ==========================================

  function handleInputChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateFile(file);

    if (validationError) {
      event.target.value = '';
      setError(validationError);
      return;
    }

    updatePreview(file);
  }

  // ==========================================
  // DRAG EVENTS
  // ==========================================

  function handleDragOver(event) {
    event.preventDefault();
    event.stopPropagation();

    setDragging(true);
  }

  function handleDragLeave(event) {
    event.preventDefault();
    event.stopPropagation();

    if (
      event.currentTarget.contains(event.relatedTarget)
    ) {
      return;
    }

    setDragging(false);
  }

  function handleDrop(event) {
    event.preventDefault();
    event.stopPropagation();

    setDragging(false);

    const file = event.dataTransfer?.files?.[0];

    if (!file || !inputRef.current) {
      return;
    }

    const validationError = validateFile(file);

    if (validationError) {
      setError(validationError);
      return;
    }

    // Masukkan file hasil drag-and-drop ke input
    // agar ikut terkirim melalui FormData.
    try {
      const transfer = new DataTransfer();

      transfer.items.add(file);

      inputRef.current.files = transfer.files;

      updatePreview(file);
    } catch (dropError) {
      console.error(
        'Gagal memproses file drag-and-drop:',
        dropError
      );

      setError(
        'Browser tidak dapat membaca file. Silakan pilih gambar secara manual.'
      );
    }
  }

  // ==========================================
  // REMOVE SELECTED FILE
  // ==========================================

  function clearSelectedFile(event) {
    event.preventDefault();
    event.stopPropagation();

    if (inputRef.current) {
      inputRef.current.value = '';
    }

    if (previewRef.current) {
      URL.revokeObjectURL(previewRef.current);
      previewRef.current = null;
    }

    setPreviewUrl(existingImageUrl || '');
    setSelectedFileName('');
    setError('');
  }

  // ==========================================
  // KEYBOARD ACCESSIBILITY
  // ==========================================

  function handleKeyDown(event) {
    if (
      event.key === 'Enter' ||
      event.key === ' '
    ) {
      event.preventDefault();
      inputRef.current?.click();
    }
  }

  // ==========================================
  // RENDER
  // ==========================================

  return (
    <div
      style={{
        display: 'grid',
        gap: 8,
        width: '100%',
        minWidth: 0,
      }}
    >
      <div style={{ position: 'relative' }}>
        <label
          htmlFor={id}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          tabIndex={0}
          onKeyDown={handleKeyDown}
          style={{
            ...dropzoneStyle,

            borderColor: dragging
              ? '#16845b'
              : error
                ? '#dc6660'
                : '#b9cec0',

            background: dragging
              ? '#edf8f0'
              : error
                ? '#fffafa'
                : hasPreview
                  ? '#ffffff'
                  : '#f8fcf9',

            boxShadow: dragging
              ? '0 0 0 3px rgba(22, 132, 91, 0.08)'
              : 'none',

            outline: 'none',
          }}
        >
          {/* HIDDEN FILE INPUT */}

          <input
            ref={inputRef}
            id={id}
            name={name}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleInputChange}
            style={{
              position: 'absolute',
              width: 1,
              height: 1,
              padding: 0,
              margin: -1,
              overflow: 'hidden',
              clip: 'rect(0, 0, 0, 0)',
              whiteSpace: 'nowrap',
              border: 0,
            }}
          />

          {/* IMAGE PREVIEW */}

          {hasPreview ? (
            <div
              style={{
                display: 'grid',
                justifyItems: 'center',
                gap: 9,
                width: '100%',
                minWidth: 0,
              }}
            >
              <img
                src={previewUrl}
                alt="Preview foto kategori"
                style={{
                  display: 'block',
                  width: '100%',
                  maxWidth: 230,
                  height: 112,
                  borderRadius: 9,
                  objectFit: 'contain',
                  background: '#f4f7f5',
                }}
              />

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexWrap: 'wrap',
                  gap: 6,
                  color: '#16845b',
                }}
              >
                <CheckCircle2 size={15} />

                <span
                  style={{
                    fontSize: 11,
                    fontWeight: 650,
                  }}
                >
                  {hasSelectedFile
                    ? 'Foto siap diunggah'
                    : 'Foto kategori saat ini'}
                </span>
              </div>

              {selectedFileName ? (
                <span
                  style={{
                    maxWidth: '100%',
                    overflow: 'hidden',
                    color: '#7b8780',
                    fontSize: 11,
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {selectedFileName}
                </span>
              ) : null}

              <span
                style={{
                  color: '#77877c',
                  fontSize: 11,
                }}
              >
                Klik atau seret foto lain untuk mengganti
              </span>
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                justifyItems: 'center',
                width: '100%',
              }}
            >
              <div style={uploadIconStyle}>
                {dragging ? (
                  <ImagePlus size={23} />
                ) : (
                  <UploadCloud size={23} />
                )}
              </div>

              <strong
                style={{
                  color: '#344d3d',
                  fontSize: 12,
                  fontWeight: 700,
                }}
              >
                {dragging
                  ? 'Lepaskan foto di sini'
                  : 'Seret dan lepaskan foto di sini'}
              </strong>

              <span
                style={{
                  color: '#89958d',
                  fontSize: 11,
                  marginTop: 5,
                }}
              >
                atau{' '}
                <span
                  style={{
                    color: '#16845b',
                    fontWeight: 700,
                    textDecoration: 'underline',
                    textUnderlineOffset: 3,
                  }}
                >
                  pilih file
                </span>
              </span>

              <span
                style={{
                  color: '#a0aaa3',
                  fontSize: 10,
                  marginTop: 9,
                }}
              >
                JPG · PNG · WebP · Maks. 5 MB
              </span>
            </div>
          )}
        </label>

        {/* CLEAR SELECTED FILE */}

        {hasSelectedFile && (
          <button
            type="button"
            onClick={clearSelectedFile}
            title="Batalkan pilihan foto baru"
            aria-label="Batalkan pilihan foto baru"
            style={{
              position: 'absolute',
              top: 9,
              right: 9,
              zIndex: 2,
              display: 'grid',
              placeItems: 'center',
              width: 29,
              height: 29,
              padding: 0,
              border: '1px solid #f0d6d4',
              borderRadius: 8,
              background: '#ffffff',
              color: '#bd4540',
              cursor: 'pointer',
              boxShadow: '0 2px 6px rgba(0,0,0,0.07)',
            }}
          >
            <X size={15} />
          </button>
        )}
      </div>

      {/* HELPER TEXT */}

      <small
        style={{
          color: '#89948d',
          fontSize: 11,
          lineHeight: 1.5,
        }}
      >
        {helperText}
      </small>

      {/* VALIDATION ERROR */}

      {error ? (
        <span
          role="alert"
          style={{
            color: '#b33c35',
            fontSize: 11,
            lineHeight: 1.5,
          }}
        >
          {error}
        </span>
      ) : null}
    </div>
  );
}
