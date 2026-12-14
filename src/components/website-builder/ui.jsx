
'use client';

import { useId } from 'react';
import styles from './ui.module.css';

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  onClick,
  className = '',
}) {
  return (
    <button
      type={type}
      className={`${styles.button} ${styles[variant]} ${styles[size]} ${className}`}
      disabled={disabled || loading}
      onClick={onClick}
    >
      {loading && <span className={styles.spinner} />}
      {children}
    </button>
  );
}

export function Card({
  children,
  className = '',
  padding = 'md',
}) {
  return (
    <div className={`${styles.card} ${styles[`padding-${padding}`]} ${className}`}>
      {children}
    </div>
  );
}

export function Badge({
  children,
  variant = 'neutral',
  size = 'md',
}) {
  return (
    <span className={`${styles.badge} ${styles[`badge-${variant}`]} ${styles[`badge-${size}`]}`}>
      {children}
    </span>
  );
}

export function Field({
  label,
  description,
  error,
  required = false,
  children,
}) {
  const id = useId();

  return (
    <div className={styles.field}>
      {label && (
        <label className={styles.label} htmlFor={id}>
          {label}
          {required && <span className={styles.required}>*</span>}
        </label>
      )}

      {typeof children === 'function'
        ? children(id)
        : children}

      {error && <span className={styles.error}>{error}</span>}
      {!error && description && (
        <span className={styles.description}>{description}</span>
      )}
    </div>
  );
}

export function TextInput({
  id,
  value,
  onChange,
  placeholder,
  type = 'text',
  disabled = false,
  ...props
}) {
  return (
    <input
      id={id}
      className={styles.input}
      type={type}
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      placeholder={placeholder}
      disabled={disabled}
      {...props}
    />
  );
}

export function SelectInput({
  id,
  value,
  onChange,
  options = [],
  disabled = false,
  placeholder = 'Pilih pilihan',
}) {
  return (
    <select
      id={id}
      className={styles.input}
      value={value}
      onChange={(event) => onChange?.(event.target.value)}
      disabled={disabled}
    >
      <option value="">{placeholder}</option>

      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({
  checked = false,
  onChange,
  label,
  description,
  disabled = false,
}) {
  return (
    <label className={`${styles.toggleRow} ${disabled ? styles.disabled : ''}`}>
      <span className={styles.toggleText}>
        {label && <strong>{label}</strong>}
        {description && <small>{description}</small>}
      </span>

      <input
        type="checkbox"
        className={styles.toggleInput}
        checked={checked}
        onChange={(event) => onChange?.(event.target.checked)}
        disabled={disabled}
      />

      <span className={styles.toggleTrack} aria-hidden="true">
        <span className={styles.toggleThumb} />
      </span>
    </label>
  );
}
