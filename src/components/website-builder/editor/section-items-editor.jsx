
'use client';

import {
  addSectionItem,
  updateSectionItem,
  removeSectionItem,
  reorderSectionItems,
} from '@/lib/website-builder/content-config';

const ITEM_GROUPS = {
  about: [
    {
      field: 'highlights',
      title: 'Keunggulan usaha',
      addLabel: 'Tambah keunggulan',
      fields: [
        { key: 'title', label: 'Judul keunggulan', placeholder: 'Contoh: Bahan berkualitas' },
        { key: 'description', label: 'Penjelasan', multiline: true },
      ],
      initial: { title: '', description: '' },
    },
  ],

  header: [
    {
      field: 'navigation',
      title: 'Navigasi website',
      addLabel: 'Tambah menu',
      fields: [
        { key: 'label', label: 'Nama menu', placeholder: 'Contoh: Tentang Kami' },
        { key: 'url', label: 'Tujuan tautan', placeholder: '#about' },
      ],
      initial: { label: '', url: '' },
    },
  ],

  gallery: [
    {
      field: 'images',
      title: 'Foto galeri',
      addLabel: 'Tambah foto',
      fields: [
        { key: 'image', label: 'URL gambar', placeholder: 'https://...' },
        { key: 'alt', label: 'Teks alternatif gambar' },
        { key: 'caption', label: 'Caption foto' },
      ],
      initial: { image: '', alt: '', caption: '' },
    },
  ],

  testimonials: [
    {
      field: 'items',
      title: 'Daftar testimoni',
      addLabel: 'Tambah testimoni',
      fields: [
        { key: 'name', label: 'Nama pelanggan' },
        { key: 'role', label: 'Keterangan pelanggan', placeholder: 'Contoh: Pelanggan' },
        { key: 'quote', label: 'Isi testimoni', multiline: true },
        { key: 'rating', label: 'Rating (1–5)', type: 'number' },
      ],
      initial: { name: '', role: '', quote: '', rating: 5 },
    },
  ],

  contact: [
    {
      field: 'socialLinks',
      title: 'Media sosial',
      addLabel: 'Tambah media sosial',
      fields: [
        { key: 'platform', label: 'Platform', placeholder: 'Instagram' },
        { key: 'label', label: 'Teks yang ditampilkan', placeholder: '@namausaha' },
        { key: 'url', label: 'URL profil', placeholder: 'https://...' },
      ],
      initial: { platform: '', label: '', url: '' },
    },
  ],

  footer: [
    {
      field: 'columns',
      title: 'Kolom footer',
      addLabel: 'Tambah kolom',
      fields: [
        { key: 'title', label: 'Judul kolom' },
        { key: 'description', label: 'Deskripsi kolom', multiline: true },
      ],
      initial: { title: '', description: '' },
    },
    {
      field: 'links',
      title: 'Tautan footer',
      addLabel: 'Tambah tautan',
      fields: [
        { key: 'label', label: 'Nama tautan' },
        { key: 'url', label: 'Tujuan tautan', placeholder: 'https://... atau #section' },
      ],
      initial: { label: '', url: '' },
    },
    {
      field: 'socialLinks',
      title: 'Media sosial footer',
      addLabel: 'Tambah media sosial',
      fields: [
        { key: 'platform', label: 'Platform' },
        { key: 'label', label: 'Teks yang ditampilkan' },
        { key: 'url', label: 'URL profil', placeholder: 'https://...' },
      ],
      initial: { platform: '', label: '', url: '' },
    },
  ],
};

function Field({ definition, value, onChange }) {
  const commonProps = {
    value: value ?? '',
    onChange: (event) => onChange(event.target.value),
    placeholder: definition.placeholder || '',
  };

  return (
    <label className="sectionItemField">
      <span>{definition.label}</span>
      {definition.multiline ? (
        <textarea {...commonProps} rows={3} />
      ) : (
        <input
          {...commonProps}
          type={definition.type || 'text'}
          min={definition.type === 'number' ? 1 : undefined}
          max={definition.type === 'number' ? 5 : undefined}
        />
      )}
    </label>
  );
}

export default function SectionItemsEditor({
  type,
  instanceId,
  contentConfig,
  setContentConfig,
}) {
  const groups = ITEM_GROUPS[type] || [];

  if (!groups.length) return null;

  const update = (callback) => {
    setContentConfig((current) => callback(current));
  };

  return (
    <div className="sectionItemsEditor">
      {groups.map((group) => {
        const items =
          contentConfig?.sections?.[instanceId]?.[group.field] || [];

        return (
          <section className="sectionItemsGroup" key={group.field}>
            <div className="sectionItemsHeading">
              <div>
                <h4>{group.title}</h4>
                <p>{items.length} item</p>
              </div>

              <button
                type="button"
                onClick={() =>
                  update((current) =>
                    addSectionItem(
                      current,
                      instanceId,
                      group.field,
                      group.initial,
                      type
                    )
                  )
                }
              >
                + {group.addLabel}
              </button>
            </div>

            {items.length === 0 && (
              <p className="sectionItemsEmpty">
                Belum ada item. Tambahkan konten untuk ditampilkan di website.
              </p>
            )}

            {items.map((item, index) => (
              <div className="sectionItemCard" key={item.id || index}>
                <div className="sectionItemCardHeader">
                  <strong>
                    {group.title} {index + 1}
                  </strong>

                  <div className="sectionItemActions">
                    <button
                      type="button"
                      aria-label="Pindahkan ke atas"
                      title="Pindahkan ke atas"
                      disabled={index === 0}
                      onClick={() => {
                        const next = [...items];
                        [next[index - 1], next[index]] = [
                          next[index],
                          next[index - 1],
                        ];

                        update((current) =>
                          reorderSectionItems(
                            current,
                            instanceId,
                            group.field,
                            next.map((entry) => entry.id),
                            type
                          )
                        );
                      }}
                    >
                      ↑
                    </button>

                    <button
                      type="button"
                      aria-label="Pindahkan ke bawah"
                      title="Pindahkan ke bawah"
                      disabled={index === items.length - 1}
                      onClick={() => {
                        const next = [...items];
                        [next[index], next[index + 1]] = [
                          next[index + 1],
                          next[index],
                        ];

                        update((current) =>
                          reorderSectionItems(
                            current,
                            instanceId,
                            group.field,
                            next.map((entry) => entry.id),
                            type
                          )
                        );
                      }}
                    >
                      ↓
                    </button>

                    <button
                      type="button"
                      className="sectionItemDelete"
                      onClick={() => {
                        if (!window.confirm('Hapus item ini?')) return;

                        update((current) =>
                          removeSectionItem(
                            current,
                            instanceId,
                            group.field,
                            item.id,
                            type
                          )
                        );
                      }}
                    >
                      Hapus
                    </button>
                  </div>
                </div>

                <div className="sectionItemFields">
                  {group.fields.map((field) => (
                    <Field
                      key={field.key}
                      definition={field}
                      value={item[field.key]}
                      onChange={(value) =>
                        update((current) =>
                          updateSectionItem(
                            current,
                            instanceId,
                            group.field,
                            item.id,
                            { [field.key]: value },
                            type
                          )
                        )
                      }
                    />
                  ))}
                </div>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
