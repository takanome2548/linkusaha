
'use client';

import { useState } from 'react';
import Link from 'next/link';

import { createBlogPost } from '@/lib/actions/blog';
import { generateBlogWithAI } from '@/lib/actions/blog-ai';

import UnsplashCoverPicker from './unsplash-cover-picker';

import {
  Sparkles,
  WandSparkles,
  LoaderCircle,
  PenLine,
  Bot,
  Image as ImageIcon,
  Search,
  CheckCircle2,
  AlertCircle,
  FileText,
  ArrowLeft,
} from 'lucide-react';

const INITIAL_FORM = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  meta_title: '',
  meta_description: '',
  category_id: '',
  cover_image: '',
  cover_credit: '',
  cover_credit_url: '',
  cover_unsplash_url: '',
  status: 'draft',
};

const STYLE_OPTIONS = [
  { value: 'editorial', label: 'Editorial', description: 'Profesional dan informatif' },
  { value: 'education', label: 'Edukasi', description: 'Mudah dipahami pembaca' },
  { value: 'guide', label: 'Panduan', description: 'Praktis dan sistematis' },
  { value: 'news', label: 'Berita', description: 'Ringkas dan aktual' },
];

const LENGTH_OPTIONS = [
  { value: 'short', label: 'Pendek', description: '± 500 kata' },
  { value: 'medium', label: 'Sedang', description: '± 1.000 kata' },
  { value: 'long', label: 'Panjang', description: '± 1.500 kata' },
];

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function FieldLabel({ children, optional = false }) {
  return (
    <label className="blog-field-label">
      {children}
      {optional && <span className="blog-optional">Opsional</span>}
    </label>
  );
}

function AiButton({
  onClick,
  loading,
  children = 'Buat dengan AI',
  disabled = false,
}) {
  return (
    <button
      type="button"
      className="blog-ai-button"
      onClick={onClick}
      disabled={loading || disabled}
    >
      {loading ? (
        <>
          <LoaderCircle size={15} className="blog-spin" />
          Memproses...
        </>
      ) : (
        <>
          <Sparkles size={15} />
          {children}
        </>
      )}
    </button>
  );
}

export default function BlogEditorForm({ categories = [] }) {
  const [form, setForm] = useState(INITIAL_FORM);

  const [mode, setMode] = useState('manual');
  const [topic, setTopic] = useState('');
  const [style, setStyle] = useState('education');
  const [length, setLength] = useState('medium');

  const [loadingTask, setLoadingTask] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [coverCredit, setCoverCredit] = useState({
    name: '',
    profileUrl: '',
    photoUrl: '',
  });

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    setError('');
    setSuccess('');
  }

  async function runAi(task, extra = {}) {
    setLoadingTask(task);
    setError('');
    setSuccess('');

    try {
      const result = await generateBlogWithAI({
        task,
        title: form.title,
        slug: form.slug,
        excerpt: form.excerpt,
        content: form.content,
        meta_title: form.meta_title,
        meta_description: form.meta_description,
        topic,
        style,
        length,
        ...extra,
      });

      if (!result?.success) {
        throw new Error(result?.error || 'AI gagal menghasilkan konten.');
      }

      return result.data;
    } catch (err) {
      setError(err.message || 'Terjadi kesalahan saat menghubungi AI.');
      return null;
    } finally {
      setLoadingTask('');
    }
  }

  async function generateFullArticle() {
    if (!topic.trim()) {
      setError('Masukkan topik artikel terlebih dahulu.');
      return;
    }

    const data = await runAi('full', { topic, style, length });

    if (!data) return;

    setForm((previous) => ({
      ...previous,
      title: data.title || previous.title,
      slug: data.slug || slugify(data.title) || previous.slug,
      excerpt: data.excerpt || previous.excerpt,
      content: data.content || previous.content,
      meta_title: data.meta_title || previous.meta_title,
      meta_description: data.meta_description || previous.meta_description,
    }));

    setSuccess('Artikel lengkap dan metadata SEO berhasil dibuat.');
  }

  async function generateField(task, field) {
    const data = await runAi(task);

    if (!data?.value) return;

    updateField(field, data.value);
    setSuccess('Konten berhasil dibuat dengan AI.');
  }

  async function generateSlug() {
    if (!form.title.trim()) {
      setError('Isi judul artikel terlebih dahulu.');
      return;
    }

    const data = await runAi('slug');

    if (!data?.value) return;

    updateField('slug', data.value);
  }

  async function generateSeo() {
    if (!form.title.trim() && !form.content.trim()) {
      setError('Isi judul atau konten artikel terlebih dahulu.');
      return;
    }

    setLoadingTask('seo');
    setError('');
    setSuccess('');

    try {
      const [titleResult, descriptionResult] = await Promise.all([
        generateBlogWithAI({
          task: 'meta_title',
          title: form.title,
          content: form.content,
          excerpt: form.excerpt,
        }),
        generateBlogWithAI({
          task: 'meta_description',
          title: form.title,
          content: form.content,
          excerpt: form.excerpt,
        }),
      ]);

      if (!titleResult?.success) {
        throw new Error(titleResult?.error || 'Gagal membuat SEO title.');
      }

      if (!descriptionResult?.success) {
        throw new Error(
          descriptionResult?.error || 'Gagal membuat SEO description.'
        );
      }

      setForm((previous) => ({
        ...previous,
        meta_title: titleResult.data?.value || previous.meta_title,
        meta_description:
          descriptionResult.data?.value || previous.meta_description,
      }));

      setSuccess('SEO title dan description berhasil dibuat.');
    } catch (err) {
      setError(err.message || 'Gagal membuat metadata SEO.');
    } finally {
      setLoadingTask('');
    }
  }

  function handleCoverCreditChange(credit) {
    const normalized = {
      name: credit?.name || '',
      profileUrl: credit?.profileUrl || '',
      photoUrl: credit?.photoUrl || '',
    };

    setCoverCredit(normalized);

    setForm((previous) => ({
      ...previous,
      cover_credit: normalized.name,
      cover_credit_url: normalized.profileUrl,
      cover_unsplash_url: normalized.photoUrl,
    }));
  }

  function handleCoverChange(imageUrl) {
    updateField('cover_image', imageUrl);
  }

  const isBusy = Boolean(loadingTask);

  return (
    <div className="blog-editor">
      <style jsx>{`
        .blog-editor {
          width: 100%;
          color: var(--ink, #17211d);
        }

        .blog-editor-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          margin-bottom: 22px;
          flex-wrap: wrap;
        }

        .blog-editor-title {
          margin: 0;
          color: var(--ink, #17211d);
          font-size: 21px;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .blog-editor-subtitle {
          color: var(--muted, #68756e);
          font-size: 13px;
          margin: 5px 0 0;
        }

        .blog-back-link {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 10px 14px;
          border: 1px solid var(--green, #16845b);
          border-radius: 9px;
          background: var(--green, #16845b);
          color: #fff;
          text-decoration: none;
          font-size: 12px;
          font-weight: 650;
          transition: all 0.2s ease;
        }

        .blog-back-link:hover {
          background: var(--green-dark, #106b49);
          border-color: var(--green-dark, #106b49);
          color: #fff;
          box-shadow: 0 3px 8px rgba(22, 132, 91, 0.15);
        }

        .blog-mode-panel,
        .blog-panel {
          background: var(--surface, #fff);
          border: 1px solid var(--line, #e7ece8);
          border-radius: 15px;
          padding: 20px;
          margin-bottom: 18px;
        }

        .blog-panel-heading {
          display: flex;
          align-items: center;
          gap: 9px;
          margin: 0 0 5px;
          color: var(--ink, #17211d);
          font-size: 15px;
          font-weight: 750;
        }

        .blog-panel-heading :global(svg) {
          color: var(--green, #16845b);
        }

        .blog-panel-description {
          color: var(--muted, #68756e);
          font-size: 12px;
          line-height: 1.6;
          margin: 0 0 17px;
        }

        .blog-mode-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 11px;
        }

        .blog-mode-card {
          text-align: left;
          border: 1px solid var(--line, #e7ece8);
          background: var(--surface, #fff);
          padding: 15px;
          border-radius: 11px;
          cursor: pointer;
          transition: 0.2s ease;
          color: var(--ink, #17211d);
        }

        .blog-mode-card:hover {
          border-color: var(--green, #16845b);
          background: var(--mint, #eaf6ef);
        }

        .blog-mode-card.active {
          border-color: var(--green, #16845b);
          background: var(--mint, #eaf6ef);
          box-shadow: 0 0 0 2px rgba(22, 132, 91, 0.08);
        }

        .blog-mode-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 34px;
          height: 34px;
          border-radius: 9px;
          background: var(--mint, #eaf6ef);
          color: var(--green, #16845b);
          margin-bottom: 11px;
        }

        .blog-mode-card strong {
          display: block;
          font-size: 13px;
          margin-bottom: 5px;
        }

        .blog-mode-card small {
          display: block;
          color: var(--muted, #68756e);
          font-size: 11px;
          line-height: 1.5;
        }

        .blog-field {
          margin-bottom: 19px;
        }

        .blog-field:last-child {
          margin-bottom: 0;
        }

        .blog-field-label {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          margin-bottom: 8px;
          color: var(--ink, #17211d);
          font-size: 12px;
          font-weight: 700;
        }

        .blog-optional {
          color: var(--muted, #68756e);
          font-size: 10px;
          font-weight: 500;
        }

        .blog-input,
        .blog-textarea,
        .blog-select {
          display: block;
          width: 100%;
          border: 1px solid var(--line, #e7ece8);
          background: var(--surface, #fff);
          color: var(--ink, #17211d);
          border-radius: 9px;
          padding: 11px 12px;
          outline: none;
          font-size: 13px;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .blog-input:focus,
        .blog-textarea:focus,
        .blog-select:focus {
          border-color: var(--green, #16845b);
          box-shadow: 0 0 0 3px rgba(22, 132, 91, 0.1);
        }

        .blog-textarea {
          min-height: 115px;
          resize: vertical;
          line-height: 1.7;
        }

        .blog-content-textarea {
          min-height: 420px;
          font-family: inherit;
        }

        .blog-field-actions {
          display: flex;
          justify-content: flex-end;
          margin-top: 8px;
        }

        .blog-ai-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border: 1px solid #c5e5d4;
          background: var(--mint, #eaf6ef);
          color: var(--green-dark, #106b49);
          border-radius: 8px;
          padding: 8px 11px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
          transition: 0.2s ease;
        }

        .blog-ai-button:hover:not(:disabled) {
          background: #d9efe2;
          border-color: var(--green, #16845b);
          color: var(--green-dark, #106b49);
        }

        .blog-ai-button:disabled {
          opacity: 0.55;
          cursor: not-allowed;
        }

        .blog-ai-primary {
          background: var(--green, #16845b);
          color: #fff;
          border-color: var(--green, #16845b);
          padding: 11px 16px;
          font-size: 12px;
        }

        .blog-ai-primary:hover:not(:disabled) {
          background: var(--green-dark, #106b49);
          border-color: var(--green-dark, #106b49);
          color: #fff;
        }

        .blog-ai-primary:disabled {
          background: #9bcbb3;
          border-color: #9bcbb3;
          color: #fff;
        }

        .blog-ai-settings {
          display: grid;
          grid-template-columns: 1.5fr 1fr 1fr;
          gap: 12px;
          margin: 16px 0;
        }

        .blog-ai-settings label {
          display: block;
          font-size: 11px;
          font-weight: 700;
          color: var(--ink, #17211d);
          margin-bottom: 7px;
        }

        .blog-ai-settings input,
        .blog-ai-settings select {
          width: 100%;
          padding: 10px;
          border: 1px solid var(--line, #e7ece8);
          border-radius: 8px;
          background: var(--surface, #fff);
          font-size: 12px;
          color: var(--ink, #17211d);
        }

        .blog-ai-settings input:focus,
        .blog-ai-settings select:focus {
          outline: none;
          border-color: var(--green, #16845b);
          box-shadow: 0 0 0 3px rgba(22, 132, 91, 0.1);
        }

        .blog-ai-notice {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          background: var(--bg, #f7faf8);
          color: var(--muted, #68756e);
          border: 1px solid var(--line, #e7ece8);
          padding: 11px 12px;
          border-radius: 9px;
          font-size: 11px;
          line-height: 1.6;
          margin-top: 13px;
        }

        .blog-ai-notice :global(svg) {
          flex-shrink: 0;
          color: var(--green, #16845b);
        }

        .blog-ai-error,
        .blog-ai-success {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          border-radius: 9px;
          padding: 12px 14px;
          margin-bottom: 16px;
          font-size: 12px;
          line-height: 1.5;
        }

        .blog-ai-error {
          background: #fef2f2;
          color: #b91c1c;
          border: 1px solid #fecaca;
        }

        .blog-ai-success {
          background: var(--mint, #eaf6ef);
          color: var(--green-dark, #106b49);
          border: 1px solid #c5e5d4;
        }

        .blog-seo-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-bottom: 17px;
        }

        .blog-seo-header h3 {
          margin: 0;
          color: var(--ink, #17211d);
          font-size: 14px;
          font-weight: 750;
        }

        .blog-submit-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          padding: 17px 20px;
          background: var(--surface, #fff);
          border: 1px solid var(--line, #e7ece8);
          border-radius: 14px;
        }

        .blog-submit-actions {
          display: flex;
          align-items: center;
          gap: 9px;
          flex-wrap: wrap;
        }

        .blog-secondary-button,
        .blog-submit-button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border-radius: 9px;
          padding: 10px 15px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          text-decoration: none;
          transition: all 0.2s ease;
        }

        .blog-secondary-button {
          background: var(--surface, #fff);
          color: var(--green, #16845b);
          border: 1px solid var(--green, #16845b);
        }

        .blog-secondary-button:hover {
          background: var(--mint, #eaf6ef);
          color: var(--green-dark, #106b49);
        }

        .blog-submit-button {
          background: var(--green, #16845b);
          color: #fff;
          border: 1px solid var(--green, #16845b);
        }

        .blog-submit-button:hover {
          background: var(--green-dark, #106b49);
          border-color: var(--green-dark, #106b49);
        }

        .blog-submit-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .blog-cover-preview {
          width: 100%;
          max-height: 260px;
          object-fit: cover;
          border-radius: 10px;
          margin-top: 12px;
          border: 1px solid var(--line, #e7ece8);
        }

        .blog-spin {
          animation: blog-spin 1s linear infinite;
        }

        @keyframes blog-spin {
          to {
            transform: rotate(360deg);
          }
        }

        @media (max-width: 700px) {
          .blog-mode-grid {
            grid-template-columns: 1fr;
          }

          .blog-ai-settings {
            grid-template-columns: 1fr;
          }

          .blog-mode-card {
            display: flex;
            align-items: center;
            gap: 12px;
          }

          .blog-mode-icon {
            flex-shrink: 0;
            margin: 0;
          }

          .blog-mode-card strong {
            margin-bottom: 3px;
          }

          .blog-panel,
          .blog-mode-panel {
            padding: 15px;
          }

          .blog-content-textarea {
            min-height: 300px;
          }

          .blog-submit-row {
            align-items: stretch;
          }

          .blog-submit-actions {
            width: 100%;
          }

          .blog-submit-actions > * {
            flex: 1;
          }

          .blog-back-link {
            width: 100%;
          }
        }
      `}</style>

      <div className="blog-editor-header">
        <div>
          <h1 className="blog-editor-title">Tambah Artikel Blog</h1>
          <p className="blog-editor-subtitle">
            Tulis artikel sendiri atau gunakan bantuan AI untuk mempercepat proses.
          </p>
        </div>

        <Link href="/dashboard/admin/blog" className="blog-back-link">
          <ArrowLeft size={16} />
          <span>Manajemen Blog</span>
        </Link>
      </div>

      {error && (
        <div className="blog-ai-error">
          <AlertCircle size={17} />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="blog-ai-success">
          <CheckCircle2 size={17} />
          <span>{success}</span>
        </div>
      )}

      <section className="blog-mode-panel">
        <h2 className="blog-panel-heading">
          <WandSparkles size={18} />
          Metode Penulisan Artikel
        </h2>

        <p className="blog-panel-description">
          Pilih cara yang paling sesuai. Kamu tetap bisa mengedit semua hasil AI
          sebelum menyimpan artikel.
        </p>

        <div className="blog-mode-grid">
          <button
            type="button"
            className={`blog-mode-card ${mode === 'manual' ? 'active' : ''}`}
            onClick={() => setMode('manual')}
          >
            <span className="blog-mode-icon">
              <PenLine size={18} />
            </span>
            <span>
              <strong>Manual</strong>
              <small>Tulis seluruh artikel sendiri.</small>
            </span>
          </button>

          <button
            type="button"
            className={`blog-mode-card ${mode === 'hybrid' ? 'active' : ''}`}
            onClick={() => setMode('hybrid')}
          >
            <span className="blog-mode-icon">
              <Sparkles size={18} />
            </span>
            <span>
              <strong>Hybrid AI</strong>
              <small>Tulis sendiri, lalu bantu dengan AI.</small>
            </span>
          </button>

          <button
            type="button"
            className={`blog-mode-card ${mode === 'full' ? 'active' : ''}`}
            onClick={() => setMode('full')}
          >
            <span className="blog-mode-icon">
              <Bot size={18} />
            </span>
            <span>
              <strong>Full AI</strong>
              <small>Buat artikel lengkap dari sebuah topik.</small>
            </span>
          </button>
        </div>
      </section>

      {mode === 'full' && (
        <section className="blog-panel">
          <h2 className="blog-panel-heading">
            <Bot size={18} />
            Buat Artikel dengan AI
          </h2>

          <p className="blog-panel-description">
            Masukkan topik, pilih gaya penulisan dan panjang artikel. AI akan
            menyiapkan artikel beserta metadata SEO.
          </p>

          <div className="blog-field">
            <FieldLabel>Topik Artikel</FieldLabel>
            <textarea
              className="blog-textarea"
              value={topic}
              onChange={(event) => setTopic(event.target.value)}
              placeholder="Contoh: Tips mengembangkan bisnis UMKM melalui pemasaran digital..."
              disabled={isBusy}
            />
          </div>

          <div className="blog-ai-settings">
            <div>
              <label>Gaya Penulisan</label>
              <select
                value={style}
                onChange={(event) => setStyle(event.target.value)}
                disabled={isBusy}
              >
                {STYLE_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label} — {item.description}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label>Panjang Artikel</label>
              <select
                value={length}
                onChange={(event) => setLength(event.target.value)}
                disabled={isBusy}
              >
                {LENGTH_OPTIONS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label} — {item.description}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ display: 'flex', alignItems: 'end' }}>
              <button
                type="button"
                className="blog-ai-button blog-ai-primary"
                onClick={generateFullArticle}
                disabled={isBusy || !topic.trim()}
                style={{ width: '100%' }}
              >
                {loadingTask === 'full' ? (
                  <>
                    <LoaderCircle size={15} className="blog-spin" />
                    Membuat artikel...
                  </>
                ) : (
                  <>
                    <Sparkles size={15} />
                    Buat Artikel Lengkap
                  </>
                )}
              </button>
            </div>
          </div>

          <div className="blog-ai-notice">
            <Sparkles size={15} />
            <span>
              Hasil AI merupakan draf awal. Periksa kembali fakta, informasi,
              dan gaya bahasa sebelum menerbitkan artikel.
            </span>
          </div>
        </section>
      )}

      <form action={createBlogPost}>
        <section className="blog-panel">
          <h2 className="blog-panel-heading">
            <FileText size={18} />
            Informasi Artikel
          </h2>

          <p className="blog-panel-description">
            Lengkapi informasi utama artikel blog.
          </p>

          <div className="blog-field">
            <FieldLabel>Judul Artikel</FieldLabel>
            <input
              className="blog-input"
              name="title"
              value={form.title}
              onChange={(event) => {
                const title = event.target.value;

                setForm((previous) => ({
                  ...previous,
                  title,
                  slug: previous.slug ? previous.slug : slugify(title),
                }));
              }}
              placeholder="Masukkan judul artikel"
              required
              maxLength={180}
            />

            {mode !== 'manual' && (
              <div className="blog-field-actions">
                <AiButton
                  loading={loadingTask === 'title'}
                  disabled={isBusy}
                  onClick={() => generateField('title', 'title')}
                >
                  Buat Judul
                </AiButton>
              </div>
            )}
          </div>

          <div className="blog-field">
            <FieldLabel>Slug URL</FieldLabel>
            <input
              className="blog-input"
              name="slug"
              value={form.slug}
              onChange={(event) => updateField('slug', event.target.value)}
              placeholder="judul-artikel"
              required
            />

            <div className="blog-field-actions">
              <AiButton
                loading={loadingTask === 'slug'}
                disabled={isBusy || !form.title.trim()}
                onClick={generateSlug}
              >
                Buat Slug
              </AiButton>
            </div>
          </div>

          <div className="blog-field">
            <FieldLabel>Kategori</FieldLabel>
            <select
              className="blog-select"
              name="category_id"
              value={form.category_id}
              onChange={(event) =>
                updateField('category_id', event.target.value)
              }
            >
              <option value="">Tanpa kategori</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="blog-field">
            <FieldLabel>Ringkasan Artikel</FieldLabel>
            <textarea
              className="blog-textarea"
              name="excerpt"
              value={form.excerpt}
              onChange={(event) => updateField('excerpt', event.target.value)}
              placeholder="Tulis ringkasan singkat yang menjelaskan isi artikel..."
              maxLength={350}
            />

            {mode !== 'manual' && (
              <div className="blog-field-actions">
                <AiButton
                  loading={loadingTask === 'excerpt'}
                  disabled={isBusy}
                  onClick={() => generateField('excerpt', 'excerpt')}
                >
                  Buat Ringkasan
                </AiButton>
              </div>
            )}
          </div>

          <div className="blog-field">
            <FieldLabel>Isi Artikel</FieldLabel>
            <textarea
              className="blog-textarea blog-content-textarea"
              name="content"
              value={form.content}
              onChange={(event) => updateField('content', event.target.value)}
              placeholder={`Tulis isi artikel di sini.

Kamu dapat menggunakan format Markdown:
# Judul bagian
## Subjudul
**Teks tebal**
- Daftar poin`}
              required
            />

            {mode !== 'manual' && (
              <div className="blog-field-actions">
                <AiButton
                  loading={loadingTask === 'content'}
                  disabled={isBusy}
                  onClick={() => generateField('content', 'content')}
                >
                  Buat / Kembangkan Isi Artikel
                </AiButton>
              </div>
            )}

            <div className="blog-ai-notice">
              <FileText size={15} />
              <span>
                Isi artikel mendukung Markdown. Gunakan heading dan paragraf
                agar artikel lebih mudah dibaca.
              </span>
            </div>
          </div>
        </section>

        <section className="blog-panel">
          <h2 className="blog-panel-heading">
            <ImageIcon size={18} />
            Gambar Sampul
          </h2>

          <p className="blog-panel-description">
            Cari gambar yang sesuai dengan topik artikel melalui Unsplash.
          </p>

          <UnsplashCoverPicker
            title={form.title}
            excerpt={form.excerpt}
            content={form.content}
            image={form.cover_image}
            onImageChange={handleCoverChange}
            onCreditChange={handleCoverCreditChange}
          />

          <div className="blog-field" style={{ marginTop: 18 }}>
            <FieldLabel optional>URL Gambar Sampul</FieldLabel>
            <input
              className="blog-input"
              name="cover_image"
              type="url"
              value={form.cover_image}
              onChange={(event) =>
                updateField('cover_image', event.target.value)
              }
              placeholder="https://..."
            />
          </div>

          {form.cover_image && (
            <img
              src={form.cover_image}
              alt="Pratinjau gambar sampul artikel"
              className="blog-cover-preview"
            />
          )}

          <input
            type="hidden"
            name="cover_credit"
            value={form.cover_credit}
          />

          <input
            type="hidden"
            name="cover_credit_url"
            value={form.cover_credit_url}
          />

          <input
            type="hidden"
            name="cover_unsplash_url"
            value={form.cover_unsplash_url}
          />

          {coverCredit.name && (
            <div className="blog-ai-notice">
              <CheckCircle2 size={15} />
              <span>Kredit fotografer: {coverCredit.name}</span>
            </div>
          )}
        </section>

        <section className="blog-panel">
          <div className="blog-seo-header">
            <div>
              <h3>Pengaturan SEO</h3>
              <p
                className="blog-panel-description"
                style={{ margin: '5px 0 0' }}
              >
                Optimalkan tampilan artikel di hasil pencarian Google.
              </p>
            </div>

            <AiButton
              loading={loadingTask === 'seo'}
              disabled={
                isBusy || (!form.title.trim() && !form.content.trim())
              }
              onClick={generateSeo}
            >
              <Search size={14} />
              Buat SEO Otomatis
            </AiButton>
          </div>

          <div className="blog-field">
            <FieldLabel>Meta Title</FieldLabel>
            <input
              className="blog-input"
              name="meta_title"
              value={form.meta_title}
              onChange={(event) =>
                updateField('meta_title', event.target.value)
              }
              placeholder="Judul untuk hasil pencarian Google"
              maxLength={70}
            />

            {mode !== 'manual' && (
              <div className="blog-field-actions">
                <AiButton
                  loading={loadingTask === 'meta_title'}
                  disabled={isBusy}
                  onClick={() => generateField('meta_title', 'meta_title')}
                >
                  Buat Meta Title
                </AiButton>
              </div>
            )}
          </div>

          <div className="blog-field">
            <FieldLabel>Meta Description</FieldLabel>
            <textarea
              className="blog-textarea"
              name="meta_description"
              value={form.meta_description}
              onChange={(event) =>
                updateField('meta_description', event.target.value)
              }
              placeholder="Deskripsi singkat untuk hasil pencarian Google"
              maxLength={170}
            />

            {mode !== 'manual' && (
              <div className="blog-field-actions">
                <AiButton
                  loading={loadingTask === 'meta_description'}
                  disabled={isBusy}
                  onClick={() =>
                    generateField('meta_description', 'meta_description')
                  }
                >
                  Buat Meta Description
                </AiButton>
              </div>
            )}
          </div>
        </section>

        <section className="blog-submit-row">
          <div className="blog-field" style={{ margin: 0, minWidth: 180 }}>
            <FieldLabel>Status Artikel</FieldLabel>
            <select
              className="blog-select"
              name="status"
              value={form.status}
              onChange={(event) => updateField('status', event.target.value)}
            >
              <option value="draft">Simpan sebagai Draft</option>
              <option value="published">Terbitkan Artikel</option>
              <option value="archived">Arsipkan</option>
            </select>
          </div>

          <div className="blog-submit-actions">
            <Link
              href="/dashboard/admin/blog"
              className="blog-secondary-button"
            >
              Batal
            </Link>

            <button
              type="submit"
              className="blog-submit-button"
              disabled={isBusy}
            >
              {isBusy ? (
                <>
                  <LoaderCircle size={15} className="blog-spin" />
                  Tunggu...
                </>
              ) : (
                <>
                  <CheckCircle2 size={15} />
                  Simpan Artikel
                </>
              )}
            </button>
          </div>
        </section>
      </form>
    </div>
  );
}
