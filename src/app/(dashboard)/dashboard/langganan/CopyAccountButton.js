
'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';

export default function CopyAccountButton({ value }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    if (!value) return;

    try {
      await navigator.clipboard.writeText(String(value));
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      console.error('Gagal menyalin nomor:', error);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
        padding: '7px 10px',
        border: '1px solid #d1e7dc',
        borderRadius: 8,
        background: copied ? '#e8f5ee' : '#ffffff',
        color: '#16845b',
        fontSize: 12,
        fontWeight: 600,
        cursor: 'pointer',
        whiteSpace: 'nowrap',
      }}
    >
      {copied ? <Check size={14} /> : <Copy size={14} />}
      {copied ? 'Tersalin' : 'Salin'}
    </button>
  );
}
