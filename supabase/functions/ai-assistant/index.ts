
import { createClient } from 'npm:@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    const supabaseUrl = Deno.env.get('SUPABASE_URL');

    const publishableKeys = JSON.parse(
      Deno.env.get('SUPABASE_PUBLISHABLE_KEYS') || '{}'
    );

    const supabaseKey =
      publishableKeys.default ||
      Deno.env.get('SUPABASE_ANON_KEY');

    const authorization = req.headers.get('Authorization');

    if (!apiKey || !supabaseUrl || !supabaseKey || !authorization) {
      throw new Error('Konfigurasi AI atau autentikasi belum tersedia.');
    }

    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: {
        headers: {
          Authorization: authorization,
        },
      },
    });

    
    const { messages } = await req.json();

    // Validasi jumlah dan format pesan.
    if (
      !Array.isArray(messages) ||
      messages.length === 0 ||
      messages.length > 30
    ) {
      return Response.json(
        { error: 'Jumlah pesan tidak valid.' },
        { status: 400, headers: corsHeaders }
      );
    }

    // Validasi isi setiap pesan.
    const validMessages = messages
      .filter(
        (message) =>
          message !== null &&
          typeof message === 'object' &&
          ['user', 'assistant'].includes(message.role) &&
          typeof message.content === 'string' &&
          message.content.trim().length > 0 &&
          message.content.length <= 2000
      )
      .slice(-12);

    // Pastikan terdapat pesan dari pengguna.
    const latestUserMessage = [...validMessages]
      .reverse()
      .find((message) => message.role === 'user');

    if (!latestUserMessage) {
      return Response.json(
        { error: 'Pesan pengguna tidak valid.' },
        { status: 400, headers: corsHeaders }
      );
    }


    // Mendeteksi budget dalam format Rp1.000.000 atau Rp 500.000
    // Juga mendukung format seperti 1 juta atau 500 ribu.
    function extractBudget(text: string): number | null {
      const currencyMatch = text.match(
        /rp\.?\s*([\d.,]+)/i
      );

      if (currencyMatch) {
        const amount = Number(
          currencyMatch[1].replace(/[^\d]/g, '')
        );

        return amount > 0 ? amount : null;
      }

      const millionMatch = text.match(
        /(\d+(?:[.,]\d+)?)\s*juta/i
      );

      if (millionMatch) {
        return Math.round(
          Number(millionMatch[1].replace(',', '.')) * 1000000
        );
      }

      const thousandMatch = text.match(
        /(\d+(?:[.,]\d+)?)\s*ribu/i
      );

      if (thousandMatch) {
        return Math.round(
          Number(thousandMatch[1].replace(',', '.')) * 1000
        );
      }

      return null;
    }

    // Cari budget dari pesan terbaru hingga pesan sebelumnya.
    let budget: number | null = null;

    for (const message of [...validMessages].reverse()) {
      if (message.role === 'user') {
        budget = extractBudget(message.content);

        if (budget !== null) break;
      }
    }

    // Ambil katalog produk aktif dari database.
    const { data: products, error: productError } = await supabase
      .from('products')
      .select(`
        id,
        name,
        description,
        specifications,
        selling_price,
        stock,
        category_id
      `)
      .eq('is_active', true);

    if (productError) throw productError;

    const { data: categories, error: categoryError } = await supabase
      .from('categories')
      .select('id, name');

    if (categoryError) throw categoryError;

    // Hanya gunakan data produk yang diperlukan AI.
    const catalog = (products || []).map((product) => ({
      id: product.id,
      name: product.name,
      description: product.description,
      specifications: product.specifications,
      selling_price: Number(product.selling_price),
      stock: Number(product.stock),
      category:
        categories?.find(
          (category) => category.id === product.category_id
        )?.name || 'Lainnya',
    }));

    // Filter budget di backend, bukan hanya melalui instruksi AI.
    const filteredCatalog =
      budget !== null
        ? catalog.filter(
            (product) =>
              product.selling_price <= budget &&
              product.stock > 0
          )
        : catalog;

    // Jika tidak ada produk yang sesuai, jangan meminta AI mengarang.
    if (budget !== null && filteredCatalog.length === 0) {
      return Response.json(
        {
          reply:
            `Maaf, belum ada produk tersedia dengan stok positif ` +
            `yang sesuai budget Rp${budget.toLocaleString('id-ID')}. ` +
            'Coba naikkan budget atau cari kategori produk lain.',
        },
        {
          headers: {
            ...corsHeaders,
            'Content-Type': 'application/json',
          },
        }
      );
    }

    const prompt = `
Kamu adalah NEXORA AI Shopping Assistant.

TUGAS:
- Merekomendasikan produk berdasarkan kebutuhan pengguna.
- Memberikan rekomendasi berdasarkan budget.
- Membandingkan dua produk.
- Menjelaskan spesifikasi produk.
- Membantu mencari produk berdasarkan kategori.

ATURAN WAJIB:
1. Gunakan HANYA data produk dalam katalog yang diberikan.
2. Jangan mengarang nama, harga, stok, kategori, atau spesifikasi.
3. Harga harus sama persis dengan selling_price.
4. Stok harus sama persis dengan data katalog.
5. Jangan pernah menyebut cost_price atau informasi biaya internal.
6. Jangan merekomendasikan produk dengan stok 0.
7. Jika ada batas budget, semua rekomendasi WAJIB berada di bawah atau sama dengan batas tersebut.
8. Jangan merekomendasikan produk yang tidak ada dalam katalog.
9. Jika produk yang cocok hanya tersedia 1 atau 2, tampilkan sesuai jumlah tersebut. Jangan menambah produk lain.
10. Jika tidak ada produk yang cocok, sampaikan dengan jujur.
11. Jangan mengubah keranjang, pesanan, atau data pengguna.
12. Jawab menggunakan Bahasa Indonesia yang ramah, ringkas, dan jelas.
13. Jangan menampilkan proses berpikir atau mengoreksi jawaban sendiri.

FORMAT JAWABAN:
- Gunakan judul singkat jika diperlukan.
- Gunakan daftar bernomor untuk rekomendasi.
- Tampilkan nama produk, harga, dan stok.
- Berikan alasan singkat untuk setiap rekomendasi.
- Hindari pengulangan informasi.
- Maksimal 3 rekomendasi.
- Jangan menggunakan format Markdown berlebihan.

BUDGET PENGGUNA:
${
  budget !== null
    ? `Rp${budget.toLocaleString('id-ID')}`
    : 'Belum ditentukan'
}

CATALOG PRODUK YANG BOLEH DIGUNAKAN:
${JSON.stringify(filteredCatalog)}
`;

    const history = validMessages.map((message) => ({
      type:
        message.role === 'user'
          ? 'user_input'
          : 'model_output',
      content: [
        {
          type: 'text',
          text: message.content.slice(0, 2000),
        },
      ],
    }));

    const geminiResponse = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/interactions',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': apiKey,
        },
        body: JSON.stringify({
          model: 'gemini-3.5-flash-lite',
          input: history,
          system_instruction: prompt,
          store: false,
        }),
      }
    );

    const result: {
  output_text?: string;
  steps?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
} = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error('Gemini error:', result);

      return Response.json(
        {
          error:
            'AI sedang mengalami gangguan. Silakan coba beberapa saat lagi.',
        },
        {
          status: geminiResponse.status === 429 ? 503 : 500,
          headers: corsHeaders,
        }
      );
    }

    const reply =
      result.output_text ||
      result.steps
        ?.filter((step) => step.type === 'model_output')
        .flatMap((step) => step.content || [])
        .filter((item) => item.type === 'text')
        .map((item) => item.text)
        .join('\n');

    if (!reply) {
      throw new Error('Jawaban AI kosong.');
    }

    return Response.json(
      { reply },
      {
        headers: {
          ...corsHeaders,
          'Content-Type': 'application/json',
        },
      }
    );
  } catch (error) {
    console.error('AI Assistant:', error);

    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : 'Terjadi kesalahan pada AI Assistant.',
      },
      {
        status: 500,
        headers: corsHeaders,
      }
    );
  }
});
