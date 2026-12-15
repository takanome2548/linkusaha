
'use server';

import { createClient } from '@/lib/supabase/server';

const ALLOWED_TASKS = [
  'title',
  'slug',
  'excerpt',
  'content',
  'meta_title',
  'meta_description',
  'cover_keywords',
  'full',
];

const STYLE_GUIDES = {
  editorial:
    'Gaya editorial profesional seperti media bisnis. Pembukaan kuat, pembahasan terstruktur, bahasa natural, dan penutup yang berkesan.',
  education:
    'Gaya edukatif, jelas, informatif, mudah dipahami pembaca pemula, dan memberikan penjelasan bertahap.',
  guide:
    'Gaya panduan praktis, berisi langkah-langkah konkret, contoh penerapan, dan tips yang bisa langsung dilakukan.',
  news:
    'Gaya berita bisnis profesional, objektif, lugas, dan tidak membuat klaim atau peristiwa yang tidak diketahui.',
};

const LENGTH_GUIDES = {
  short: 'Sekitar 500–700 kata.',
  medium: 'Sekitar 800–1.200 kata.',
  long: 'Sekitar 1.500–2.000 kata.',
};

function clean(value, maxLength = 12000) {
  return typeof value === 'string'
    ? value.trim().slice(0, maxLength)
    : '';
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 180);
}

function extractJson(text) {
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '');

  return JSON.parse(cleaned);
}

function buildPrompt(input) {
  const style =
    STYLE_GUIDES[input.style] || STYLE_GUIDES.editorial;

  const length =
    LENGTH_GUIDES[input.length] || LENGTH_GUIDES.medium;

  const context = `
Topik: ${input.topic || '-'}
Judul: ${input.title || '-'}
Slug: ${input.slug || '-'}
Excerpt: ${input.excerpt || '-'}
Isi artikel:
${input.content || '-'}

SEO Title: ${input.meta_title || '-'}
SEO Description: ${input.meta_description || '-'}
`;

  if (input.task === 'full') {
    return `
Kamu adalah editor profesional untuk Blog LinkUsaha,
platform website untuk UMKM Indonesia.

Buat satu artikel blog lengkap berdasarkan informasi berikut.

${context}

Gaya penulisan:
${style}

Panjang:
${length}

Ketentuan:
- Gunakan bahasa Indonesia yang natural dan profesional.
- Artikel harus informatif, orisinal, dan bermanfaat untuk pelaku UMKM.
- Buat pembukaan yang menarik dan relevan.
- Gunakan Markdown dengan struktur H2 dan H3.
- Berikan contoh praktis yang masuk akal.
- Jangan mengarang statistik, hasil penelitian, kutipan, atau sumber.
- Jangan mengklaim fakta yang tidak dapat dipastikan.
- Hindari pengulangan dan kalimat promosi berlebihan.
- Buat penutup dengan kesimpulan yang kuat.
- Slug harus lowercase dan menggunakan tanda hubung.
- Meta title dan meta description harus relevan dengan isi.
- Jangan menambahkan cover image atau URL gambar fiktif.

Balas hanya JSON valid dengan struktur:
{
  "title": "Judul artikel",
  "slug": "judul-artikel",
  "excerpt": "Ringkasan artikel maksimal 500 karakter",
  "content": "Isi artikel dalam Markdown",
  "meta_title": "SEO title",
  "meta_description": "SEO description maksimal 320 karakter"
}
`;
  }

  const taskInstructions = {
    title: `
Buat satu judul artikel yang menarik, jelas, relevan,
dan tidak clickbait berdasarkan isi dan konteks yang diberikan.
`,

    slug: `
Buat slug SEO-friendly berdasarkan judul artikel.
Gunakan huruf kecil, angka bila diperlukan, dan tanda hubung.
Jangan gunakan spasi atau karakter khusus.
`,

    excerpt: `
Buat ringkasan artikel yang menarik, informatif,
dan maksimal 500 karakter.
Jangan menambahkan informasi yang tidak ada di isi artikel.
`,

    content: `
Buat atau kembangkan isi artikel berdasarkan judul, topik, dan konteks.
Gunakan Markdown, struktur H2 dan H3, bahasa Indonesia natural,
dan contoh yang relevan untuk UMKM.
Jangan mengarang statistik atau sumber.
Panjang: ${length}
Gaya: ${style}
`,

    meta_title: `
Buat satu SEO title yang relevan, natural, menarik,
dan sesuai isi artikel.
Hindari keyword stuffing.
`,

    meta_description: `
Buat meta description yang menjelaskan isi artikel secara menarik,
natural, relevan, dan maksimal 320 karakter.
Jangan membuat klaim yang tidak didukung isi artikel.
`,

    cover_keywords: `
Tentukan satu frasa pencarian gambar Unsplash yang paling relevan
dengan isi artikel.

Ketentuan:
- Gunakan bahasa Inggris.
- Fokus pada objek, aktivitas, suasana, atau konteks visual.
- Gunakan kata kunci yang mudah menghasilkan foto nyata.
- Hindari kata abstrak dan terlalu umum.
- Utamakan foto editorial profesional.
- Jangan menyertakan nama fotografer, nama situs, atau URL.
- Maksimal 12 kata.
- Balas hanya satu frasa pencarian.
`,
  };

  return `
Kamu adalah asisten editor profesional Blog LinkUsaha.

Konteks artikel:
${context}

Instruksi:
${taskInstructions[input.task]}

Gaya:
${style}

Balas hanya JSON valid dengan format:
{
  "value": "hasil yang diminta"
}
`;
}

export async function generateBlogWithAI(input) {
  try {
    // Authentication
    const supabase = await createClient();

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return {
        success: false,
        error: 'Silakan login kembali.',
      };
    }

    // Authorization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .maybeSingle();

    if (
      profileError ||
      !['admin', 'super_admin'].includes(profile?.role)
    ) {
      return {
        success: false,
        error: 'Kamu tidak memiliki izin menggunakan AI Blog Writer.',
      };
    }

    // Validate task
    if (!input || !ALLOWED_TASKS.includes(input.task)) {
      return {
        success: false,
        error: 'Jenis permintaan AI tidak valid.',
      };
    }

    const normalized = {
      task: input.task,
      topic: clean(input.topic, 1000),
      title: clean(input.title, 180),
      slug: clean(input.slug, 200),
      excerpt: clean(input.excerpt, 500),
      content: clean(input.content, 12000),
      meta_title: clean(input.meta_title, 180),
      meta_description: clean(input.meta_description, 320),
      style: STYLE_GUIDES[input.style]
        ? input.style
        : 'editorial',
      length: LENGTH_GUIDES[input.length]
        ? input.length
        : 'medium',
    };

    if (normalized.task === 'full' && !normalized.topic) {
      return {
        success: false,
        error: 'Masukkan topik artikel terlebih dahulu.',
      };
    }

    if (
      normalized.task !== 'full' &&
      !normalized.title &&
      !normalized.content &&
      !normalized.topic
    ) {
      return {
        success: false,
        error: 'Isi judul atau konten artikel terlebih dahulu.',
      };
    }

    const apiKey = process.env.GROQ_API_KEY;

    const model =
      process.env.GROQ_MODEL || 'openai/gpt-oss-120b';

    if (!apiKey) {
      return {
        success: false,
        error: 'GROQ_API_KEY belum dikonfigurasi di environment server.',
      };
    }

    const response = await fetch(
      'https://api.groq.com/openai/v1/chat/completions',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model,
          temperature: 0.7,
          max_tokens:
            normalized.task === 'full' ? 6500 : 1500,
          response_format: {
            type: 'json_object',
          },
          messages: [
            {
              role: 'system',
              content:
                'Kamu adalah editor blog profesional. Selalu berikan JSON valid sesuai format yang diminta. Jangan memberikan teks di luar JSON.',
            },
            {
              role: 'user',
              content: buildPrompt(normalized),
            },
          ],
        }),
        cache: 'no-store',
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => null);

      const providerMessage =
        errorData?.error?.message ||
        'Layanan AI sedang tidak tersedia.';

      return {
        success: false,
        error: `Groq API: ${providerMessage}`,
      };
    }

    const result = await response.json();

    const output =
      result?.choices?.[0]?.message?.content;

    if (!output) {
      return {
        success: false,
        error: 'AI tidak memberikan hasil. Silakan coba kembali.',
      };
    }

    const parsed = extractJson(output);

    // Full article
    if (normalized.task === 'full') {
      const data = {
        title: clean(parsed.title, 180),
        slug: slugify(
          clean(parsed.slug || parsed.title, 200)
        ),
        excerpt: clean(parsed.excerpt, 500),
        content: clean(parsed.content, 100000),
        meta_title: clean(parsed.meta_title, 180),
        meta_description: clean(
          parsed.meta_description,
          320
        ),
      };

      if (!data.title || !data.content) {
        return {
          success: false,
          error:
            'Hasil artikel AI tidak lengkap. Silakan generate ulang.',
        };
      }

      return {
        success: true,
        data,
      };
    }

    let value = clean(parsed.value, 100000);

    if (!value) {
      return {
        success: false,
        error: 'AI menghasilkan konten kosong.',
      };
    }

    if (normalized.task === 'slug') {
      value = slugify(value || normalized.title);
    }

    if (
      normalized.task === 'excerpt' &&
      value.length > 500
    ) {
      value = value.slice(0, 500).trim();
    }

    if (
      normalized.task === 'meta_description' &&
      value.length > 320
    ) {
      value = value.slice(0, 320).trim();
    }

    if (
      normalized.task === 'title' ||
      normalized.task === 'meta_title'
    ) {
      value = value.slice(0, 180).trim();
    }

    if (normalized.task === 'cover_keywords') {
      value = value
        .replace(/[\r\n]+/g, ' ')
        .replace(/^["']|["']$/g, '')
        .slice(0, 150)
        .trim();

      if (!value) {
        return {
          success: false,
          error: 'AI tidak menghasilkan kata kunci gambar.',
        };
      }
    }

    return {
      success: true,
      data: {
        value,
      },
    };
  } catch (error) {
    console.error('Blog AI error:', error);

    return {
      success: false,
      error:
        'Terjadi kesalahan saat memproses AI. Silakan coba kembali.',
    };
  }
}
