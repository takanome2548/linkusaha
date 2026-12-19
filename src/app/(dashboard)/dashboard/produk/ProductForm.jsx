
'use client';

import { useState } from 'react';

const inputStyle = {
  width: '100%',
  minHeight: 40,
  padding: '9px 11px',
  fontSize: 13,
  borderRadius: 8,
};

const labelStyle = {
  display: 'block',
  fontSize: 12,
  fontWeight: 600,
  marginBottom: 6,
};

const helperStyle = {
  fontSize: 11,
  lineHeight: 1.5,
  marginTop: 5,
};

function createDenomination() {
  return {
    name: '',
    price: '',
    is_active: true,
    is_available: true,
  };
}

function createFormField(index = 0) {
  return {
    label: '',
    field_name: `field_${Date.now()}_${index + 1}`,
    placeholder: '',
    is_required: true,
  };
}

export default function ProductForm({
  action,
  product = null,
  categories = [],
  submitLabel,
}) {
  const [productType, setProductType] = useState(
    product?.product_type || 'regular'
  );

  const [price, setPrice] = useState(
    product?.price != null
      ? String(product.price)
      : ''
  );

  const [denominations, setDenominations] = useState(
    product?.denominations?.length
      ? product.denominations.map((item) => ({
          name: item.name || '',
          price:
            item.price != null
              ? String(item.price)
              : '',
          is_active: item.is_active ?? true,
          is_available: item.is_available ?? true,
        }))
      : [createDenomination()]
  );

  const [formFields, setFormFields] = useState(
    product?.form_fields?.length
      ? product.form_fields.map((item) => ({
          label: item.label || '',
          field_name: item.field_name || '',
          placeholder: item.placeholder || '',
          is_required: item.is_required ?? true,
        }))
      : []
  );

  function updateDenomination(index, field, value) {
    setDenominations((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  function addDenomination() {
    setDenominations((current) => [
      ...current,
      createDenomination(),
    ]);
  }

  function removeDenomination(index) {
    setDenominations((current) =>
      current.filter(
        (_, itemIndex) => itemIndex !== index
      )
    );
  }

  function updateFormField(index, field, value) {
    setFormFields((current) =>
      current.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      )
    );
  }

  function addFormField() {
    setFormFields((current) => [
      ...current,
      createFormField(current.length),
    ]);
  }

  function removeFormField(index) {
    setFormFields((current) =>
      current.filter(
        (_, itemIndex) => itemIndex !== index
      )
    );
  }

  const lowestPrice = denominations.reduce(
    (lowest, item) => {
      const value = Number(item.price);

      if (
        item.price === '' ||
        !Number.isSafeInteger(value) ||
        value < 0
      ) {
        return lowest;
      }

      return lowest === null
        ? value
        : Math.min(lowest, value);
    },
    null
  );

  const sectionStyle = {
    border: '1px solid var(--line)',
    borderRadius: 10,
    padding: 14,
    display: 'grid',
    gap: 12,
    background: 'var(--panel, #fff)',
  };

  const itemStyle = {
    border: '1px solid var(--line)',
    borderRadius: 9,
    padding: 12,
    display: 'grid',
    gap: 11,
    background: 'var(--surface, #fff)',
  };

  const compactButtonStyle = {
    minHeight: 32,
    padding: '6px 11px',
    fontSize: 12,
    borderRadius: 7,
  };

  return (
    <form
      action={action}
      style={{
        display: 'grid',
        gap: 15,
      }}
    >
      {product?.id && (
        <input
          type="hidden"
          name="id"
          value={product.id}
        />
      )}

      <input
        type="hidden"
        name="product_type"
        value={productType}
      />

      <input
        type="hidden"
        name="denominations_json"
        value={JSON.stringify(
          productType === 'denomination'
            ? denominations.map((item, index) => ({
                ...item,
                sort_order: index,
              }))
            : []
        )}
      />

      <input
        type="hidden"
        name="form_fields_json"
        value={JSON.stringify(
          productType === 'denomination'
            ? formFields
            : []
        )}
      />

      {/* =====================================
          INFORMASI UTAMA
      ===================================== */}

      <div style={sectionStyle}>
        <div>
          <strong style={{ fontSize: 13 }}>
            Informasi produk
          </strong>

          <p
            className="muted"
            style={{
              ...helperStyle,
              marginBottom: 0,
            }}
          >
            Atur nama, jenis, harga, kategori, dan informasi dasar produk.
          </p>
        </div>

        <div className="field">
          <label style={labelStyle}>
            Jenis produk
          </label>

          <select
            style={inputStyle}
            value={productType}
            onChange={(event) =>
              setProductType(event.target.value)
            }
          >
            <option value="regular">
              Produk biasa
            </option>

            <option value="denomination">
              Produk denominasi
            </option>
          </select>

          <small
            className="muted"
            style={helperStyle}
          >
            Produk biasa memiliki satu harga. Produk denominasi memiliki beberapa pilihan nominal dengan harga berbeda.
          </small>
        </div>

        <div className="grid-auto">
          <div className="field">
            <label style={labelStyle}>
              Nama produk *
            </label>

            <input
              style={inputStyle}
              name="name"
              defaultValue={product?.name || ''}
              required
              maxLength={120}
              placeholder="Contoh: Diamond Mobile Legends"
            />
          </div>

          {productType === 'regular' ? (
            <div className="field">
              <label style={labelStyle}>
                Harga (Rupiah) *
              </label>

              <input
                style={inputStyle}
                name="price"
                type="number"
                min="0"
                step="1"
                value={price}
                onChange={(event) =>
                  setPrice(event.target.value)
                }
                required
                placeholder="22000"
              />
            </div>
          ) : (
            <div className="field">
              <label style={labelStyle}>
                Harga terendah
              </label>

              <input
                style={inputStyle}
                value={
                  lowestPrice === null
                    ? ''
                    : lowestPrice.toLocaleString('id-ID')
                }
                readOnly
                placeholder="Otomatis dari nominal"
              />

              <small
                className="muted"
                style={helperStyle}
              >
                Mengikuti harga nominal termurah.
              </small>
            </div>
          )}

          <div className="field">
            <label style={labelStyle}>
              Urutan tampil
            </label>

            <input
              style={inputStyle}
              name="sort_order"
              type="number"
              min="0"
              defaultValue={product?.sort_order ?? 0}
            />
          </div>
        </div>

        {/* KATEGORI UNIVERSAL */}
        <div className="field">
          <label
            htmlFor={`product-category-${product?.id || 'new'}`}
            style={labelStyle}
          >
            Kategori produk
          </label>

          <select
            id={`product-category-${product?.id || 'new'}`}
            style={inputStyle}
            name="category_id"
            defaultValue={product?.category_id || ''}
          >
            <option value="">
              Tanpa kategori
            </option>

            {categories.map((category) => (
              <option
                key={category.id}
                value={category.id}
              >
                {category.name}
                {!category.is_active
                  ? ' (Nonaktif)'
                  : ''}
              </option>
            ))}
          </select>

          <small
            className="muted"
            style={helperStyle}
          >
            Kategori digunakan untuk mengelompokkan produk dan menampilkan filter kategori pada website. Pengaturan ini berlaku untuk semua jenis usaha.
          </small>

          {categories.length === 0 && (
            <small
              style={{
                ...helperStyle,
                display: 'block',
                color: '#b7791f',
              }}
            >
              Belum ada kategori. Tambahkan kategori terlebih dahulu pada bagian Kategori Produk.
            </small>
          )}
        </div>

        <div className="field">
          <label style={labelStyle}>
            Deskripsi
          </label>

          <textarea
            style={{
              ...inputStyle,
              minHeight: 78,
              resize: 'vertical',
            }}
            name="description"
            defaultValue={product?.description || ''}
            maxLength={5000}
            placeholder="Deskripsi singkat produk"
          />
        </div>

        <div className="field">
          <label style={labelStyle}>
            Foto produk
          </label>

          <input
            style={{
              ...inputStyle,
              padding: '7px 9px',
            }}
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp"
          />

          <small
            className="muted"
            style={helperStyle}
          >
            JPG, PNG atau WebP. Maksimal 5 MB.
            {product?.image_path
              ? ' Foto lama tetap digunakan jika tidak memilih foto baru.'
              : ''}
          </small>
        </div>
      </div>

      {/* =====================================
          PILIHAN NOMINAL
      ===================================== */}

      {productType === 'denomination' && (
        <section style={sectionStyle}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <strong style={{ fontSize: 13 }}>
                Pilihan nominal
              </strong>

              <p
                className="muted"
                style={{
                  ...helperStyle,
                  marginBottom: 0,
                }}
              >
                Pelanggan hanya dapat memilih satu nominal per pesanan.
              </p>
            </div>

            <span
              className="notice success"
              style={{
                fontSize: 11,
                padding: '4px 8px',
              }}
            >
              {denominations.length} nominal
            </span>
          </div>

          {denominations.map((item, index) => (
            <div
              key={index}
              style={itemStyle}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <strong style={{ fontSize: 12 }}>
                  Nominal {index + 1}
                </strong>

                {denominations.length > 1 && (
                  <button
                    type="button"
                    className="btn outline"
                    style={{
                      ...compactButtonStyle,
                      color: '#a5322b',
                    }}
                    onClick={() =>
                      removeDenomination(index)
                    }
                  >
                    Hapus
                  </button>
                )}
              </div>

              <div className="grid-auto">
                <div className="field">
                  <label style={labelStyle}>
                    Nama nominal *
                  </label>

                  <input
                    style={inputStyle}
                    value={item.name}
                    onChange={(event) =>
                      updateDenomination(
                        index,
                        'name',
                        event.target.value
                      )
                    }
                    maxLength={120}
                    placeholder="Contoh: 86 Diamonds"
                    required
                  />
                </div>

                <div className="field">
                  <label style={labelStyle}>
                    Harga (Rupiah) *
                  </label>

                  <input
                    style={inputStyle}
                    type="number"
                    min="0"
                    step="1"
                    value={item.price}
                    onChange={(event) =>
                      updateDenomination(
                        index,
                        'price',
                        event.target.value
                      )
                    }
                    placeholder="20000"
                    required
                  />
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 16,
                  fontSize: 12,
                }}
              >
                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={item.is_active}
                    onChange={(event) =>
                      updateDenomination(
                        index,
                        'is_active',
                        event.target.checked
                      )
                    }
                  />
                  Aktif
                </label>

                <label
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 5,
                  }}
                >
                  <input
                    type="checkbox"
                    checked={item.is_available}
                    onChange={(event) =>
                      updateDenomination(
                        index,
                        'is_available',
                        event.target.checked
                      )
                    }
                  />
                  Tersedia
                </label>
              </div>
            </div>
          ))}

          <button
            type="button"
            className="btn outline"
            onClick={addDenomination}
            style={{
              ...compactButtonStyle,
              justifySelf: 'start',
            }}
          >
            + Tambah nominal
          </button>
        </section>
      )}

      {/* =====================================
          INPUT PELANGGAN
      ===================================== */}

      {productType === 'denomination' && (
        <section style={sectionStyle}>
          <div>
            <strong style={{ fontSize: 13 }}>
              Input data pelanggan
            </strong>

            <p
              className="muted"
              style={{
                ...helperStyle,
                marginBottom: 0,
              }}
            >
              Tentukan informasi yang harus diisi pelanggan saat memesan.
            </p>
          </div>

          {!formFields.length && (
            <div
              className="empty"
              style={{
                padding: 14,
                fontSize: 12,
              }}
            >
              Belum ada input pelanggan. Tambahkan field jika produk membutuhkan data akun pelanggan.
            </div>
          )}

          {formFields.map((item, index) => (
            <div
              key={index}
              style={itemStyle}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <strong style={{ fontSize: 12 }}>
                  Input {index + 1}
                </strong>

                <button
                  type="button"
                  className="btn outline"
                  style={{
                    ...compactButtonStyle,
                    color: '#a5322b',
                  }}
                  onClick={() =>
                    removeFormField(index)
                  }
                >
                  Hapus
                </button>
              </div>

              <div className="grid-auto">
                <div className="field">
                  <label style={labelStyle}>
                    Label input *
                  </label>

                  <input
                    style={inputStyle}
                    value={item.label}
                    onChange={(event) =>
                      updateFormField(
                        index,
                        'label',
                        event.target.value
                      )
                    }
                    maxLength={100}
                    placeholder="Contoh: User ID"
                    required
                  />
                </div>

                <div className="field">
                  <label style={labelStyle}>
                    Nama field *
                  </label>

                  <input
                    style={inputStyle}
                    value={item.field_name}
                    onChange={(event) =>
                      updateFormField(
                        index,
                        'field_name',
                        event.target.value
                      )
                    }
                    maxLength={60}
                    placeholder="user_id"
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label style={labelStyle}>
                  Placeholder
                </label>

                <input
                  style={inputStyle}
                  value={item.placeholder}
                  onChange={(event) =>
                    updateFormField(
                      index,
                      'placeholder',
                      event.target.value
                    )
                  }
                  maxLength={150}
                  placeholder="Masukkan User ID kamu"
                />
              </div>

              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: 12,
                }}
              >
                <input
                  type="checkbox"
                  checked={item.is_required}
                  onChange={(event) =>
                    updateFormField(
                      index,
                      'is_required',
                      event.target.checked
                    )
                  }
                />
                Wajib diisi pelanggan
              </label>
            </div>
          ))}

          <button
            type="button"
            className="btn outline"
            onClick={addFormField}
            style={{
              ...compactButtonStyle,
              justifySelf: 'start',
            }}
          >
            + Tambah input pelanggan
          </button>
        </section>
      )}

      {/* =====================================
          STATUS PRODUK
      ===================================== */}

      <div
        style={{
          border: '1px solid var(--line)',
          borderRadius: 9,
          padding: 12,
          display: 'grid',
          gap: 12,
          fontSize: 12,
        }}
      >
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <input
            type="checkbox"
            name="is_active"
            defaultChecked={
              product?.is_active ?? true
            }
          />
          Tampilkan produk
        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 7,
          }}
        >
          <input
            type="checkbox"
            name="is_available"
            defaultChecked={
              product?.is_available ?? true
            }
          />
          Tersedia
        </label>

        <div
          style={{
            borderTop: '1px solid var(--line)',
            paddingTop: 11,
          }}
        >
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            <input
              type="checkbox"
              name="is_featured"
              defaultChecked={
                product?.is_featured ?? false
              }
            />

            <span>Jadikan produk unggulan</span>
          </label>

          <small
            className="muted"
            style={{
              ...helperStyle,
              display: 'block',
            }}
          >
            Produk akan diberi ikon api dan pita HOT PRODUCT pada gambar di website usaha.
          </small>
        </div>
      </div>

      <button
        className="btn"
        type="submit"
        style={{
          justifySelf: 'start',
          minHeight: 36,
          padding: '8px 16px',
          fontSize: 12,
        }}
      >
        {submitLabel ||
          (
            product
              ? 'Simpan perubahan'
              : 'Tambah produk'
          )}
      </button>
    </form>
  );
}
