import { GoogleGenAI, Type } from '@google/genai';
import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '1mb' }));

const ALLOWED_LANGUAGES: Record<string, string> = {
  yucatec: "Yucatec Maya (Màaya t'àan)",
  mopan: 'Mopan Maya',
  qeqchi: "Q'eqchi' Maya",
  kiche: "K'iche'",
  kaqchikel: 'Kaqchikel',
  mam: 'Mam',
  chol: "Ch'ol",
};

const ALLOWED_VOICES = new Set(['Kore', 'Zephyr', 'Puck', 'Charon', 'Fenrir']);

// Module-scope clients: text AI + dedicated v1beta TTS client
const textAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

function hasConfiguredApiKey(): boolean {
  const apiKey = process.env.GEMINI_API_KEY;
  return Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
}

app.post('/api/tts', async (req, res) => {
  const { text, phoneticHint, voiceName, rate, languageId } = req.body ?? {};

  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Please provide text to speak.' });
    return;
  }

  if (!hasConfiguredApiKey()) {
    res.status(503).json({
      error:
        'AI voice synthesis is not configured on this server yet. Follow the phonetic syllable guide below to practice aloud.',
    });
    return;
  }

  const safeVoice =
    typeof voiceName === 'string' && ALLOWED_VOICES.has(voiceName) ? voiceName : 'Kore';
  const isSlow = typeof rate === 'number' && rate <= 0.72;
  const languageLabel =
    typeof languageId === 'string' && ALLOWED_LANGUAGES[languageId]
      ? ALLOWED_LANGUAGES[languageId]
      : ALLOWED_LANGUAGES.yucatec;

  const cleanText = text.trim().slice(0, 240);
  const cleanHint =
    typeof phoneticHint === 'string' && phoneticHint.trim()
      ? phoneticHint.trim().slice(0, 200)
      : '';

  const spokenScript = cleanHint
    ? `${cleanHint}`
    : cleanText;

  const paceStyle = isSlow
    ? `Clear, patient language teacher speaking slowly at 0.65x speed so a learner can hear each syllable and pause of this ${languageLabel} phrase`
    : `Warm, clear, natural language tutor reading this ${languageLabel} pronunciation cleanly and gently`;

  try {
    const response = await ttsAi.models.generateContent({
      model: 'gemini-3.8-flash-lite-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: spokenScript,
              speechMetadata: {
                style: paceStyle,
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: safeVoice },
          },
        },
      },
    });

    const parts = response.candidates?.[0]?.content?.parts ?? [];
    const audioPart = parts.find((p) => p?.inlineData?.data);
    const base64Audio = audioPart?.inlineData?.data;

    if (!base64Audio) {
      res.status(502).json({
        error: `No audio data was returned for voice ${safeVoice}. Please try again.`,
      });
      return;
    }

    res.json({
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      voiceName: safeVoice,
      rate: isSlow ? 0.65 : 1,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to generate AI voice audio right now.';
    res.status(500).json({ error: message });
  }
});

const GOOGLE_TRANSLATE_CODES: Record<string, string> = {
  yucatec: 'yua',
  qeqchi: 'kek',
  mam: 'mam',
};

const ALLOWED_GT_CODES = new Set(['auto', 'en', 'es', 'yua', 'kek', 'mam']);

interface GoogleCacheEntry {
  translatedText: string;
  detectedSourceLang: string;
  sourceEngine: 'cloud-api' | 'web-fallback';
  languageCode: string;
  expiresAt: number;
}

const googleTranslateCache = new Map<string, GoogleCacheEntry>();
const GT_CACHE_TTL_MS = 1000 * 60 * 30;
const GT_CACHE_MAX_SIZE = 250;

function hasConfiguredGoogleTranslateKey(): boolean {
  const key = process.env.GOOGLE_TRANSLATE_API_KEY?.trim();
  return Boolean(key && key !== 'MY_GOOGLE_TRANSLATE_API_KEY');
}

function setGoogleCache(key: string, value: GoogleCacheEntry): void {
  if (googleTranslateCache.size >= GT_CACHE_MAX_SIZE) {
    const oldestKey = googleTranslateCache.keys().next().value;
    if (oldestKey) googleTranslateCache.delete(oldestKey);
  }
  googleTranslateCache.set(key, value);
}

app.post('/api/google-translate', async (req, res) => {
  const { text, languageId, direction } = req.body ?? {};

  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Please provide text to translate.' });
    return;
  }

  const safeLanguageId = typeof languageId === 'string' ? languageId : '';
  const mayanCode = GOOGLE_TRANSLATE_CODES[safeLanguageId];
  if (!mayanCode) {
    res.json({
      supported: false,
      reason:
        'Google Translate does not currently support this Mayan branch. Use the offline dictionary and AI coach instead.',
    });
    return;
  }

  const cleanText = text.trim().slice(0, 500);
  const safeDirection = direction === 'mayan-to-en' ? 'mayan-to-en' : 'en-to-mayan';
  const sourceLang = safeDirection === 'mayan-to-en' ? mayanCode : 'en';
  const targetLang = safeDirection === 'mayan-to-en' ? 'en' : mayanCode;

  if (!ALLOWED_GT_CODES.has(sourceLang) || !ALLOWED_GT_CODES.has(targetLang)) {
    res.status(400).json({ error: 'Unsupported language code.' });
    return;
  }

  const cacheKey = `${sourceLang}|${targetLang}|${cleanText.toLowerCase()}`;
  const cached = googleTranslateCache.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) {
    res.json({
      supported: true,
      translatedText: cached.translatedText,
      detectedSourceLang: cached.detectedSourceLang,
      sourceEngine: cached.sourceEngine,
      languageCode: cached.languageCode,
      cached: true,
    });
    return;
  }

  // 1. Official Google Cloud Translation API v2 when GOOGLE_TRANSLATE_API_KEY is configured
  if (hasConfiguredGoogleTranslateKey()) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 6000);
    try {
      const apiKey = process.env.GOOGLE_TRANSLATE_API_KEY!.trim();
      const cloudUrl = new URL('https://translation.googleapis.com/language/translate/v2');
      cloudUrl.searchParams.set('key', apiKey);

      const response = await fetch(cloudUrl.toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          q: cleanText,
          source: sourceLang,
          target: targetLang,
          format: 'text',
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          data?: {
            translations?: Array<{
              translatedText?: string;
              detectedSourceLanguage?: string;
            }>;
          };
        };
        const first = data?.data?.translations?.[0];
        const translatedText =
          typeof first?.translatedText === 'string' ? first.translatedText.trim() : '';
        if (translatedText) {
          const entry: GoogleCacheEntry = {
            translatedText,
            detectedSourceLang: first?.detectedSourceLanguage || sourceLang,
            sourceEngine: 'cloud-api',
            languageCode: mayanCode,
            expiresAt: Date.now() + GT_CACHE_TTL_MS,
          };
          setGoogleCache(cacheKey, entry);
          res.json({
            supported: true,
            translatedText: entry.translatedText,
            detectedSourceLang: entry.detectedSourceLang,
            sourceEngine: entry.sourceEngine,
            languageCode: entry.languageCode,
            cached: false,
          });
          return;
        }
      }
    } catch {
      // Fall through cleanly to public web endpoint
    } finally {
      clearTimeout(timer);
    }
  }

  // 2. Zero-key public Google Translate web fallback
  const fallbackController = new AbortController();
  const fallbackTimer = setTimeout(() => fallbackController.abort(), 6000);
  try {
    const fallbackUrl = new URL('https://translate.googleapis.com/translate_a/single');
    fallbackUrl.searchParams.set('client', 'gtx');
    fallbackUrl.searchParams.set('sl', sourceLang);
    fallbackUrl.searchParams.set('tl', targetLang);
    fallbackUrl.searchParams.set('dt', 't');
    fallbackUrl.searchParams.set('q', cleanText);

    const response = await fetch(fallbackUrl.toString(), {
      method: 'GET',
      headers: { Accept: 'application/json' },
      signal: fallbackController.signal,
    });

    if (response.status === 429) {
      res.status(429).json({
        supported: true,
        error: 'Google Translate is temporarily rate-limiting requests. Try again in a moment.',
      });
      return;
    }

    if (!response.ok) {
      res.status(502).json({
        supported: true,
        error:
          'Google Translate did not return a translation right now. Use the offline dictionary or AI coach.',
      });
      return;
    }

    const raw = (await response.json()) as unknown;
    const segments = Array.isArray(raw) && Array.isArray(raw[0]) ? raw[0] : [];
    const translatedText = segments
      .map((seg) => (Array.isArray(seg) && typeof seg[0] === 'string' ? seg[0] : ''))
      .join('')
      .trim();

    if (!translatedText) {
      res.status(502).json({
        supported: true,
        error: 'Google Translate returned an empty translation.',
      });
      return;
    }

    const detectedSourceLang =
      Array.isArray(raw) && typeof raw[2] === 'string' ? raw[2] : sourceLang;

    const entry: GoogleCacheEntry = {
      translatedText,
      detectedSourceLang,
      sourceEngine: 'web-fallback',
      languageCode: mayanCode,
      expiresAt: Date.now() + GT_CACHE_TTL_MS,
    };
    setGoogleCache(cacheKey, entry);

    res.json({
      supported: true,
      translatedText: entry.translatedText,
      detectedSourceLang: entry.detectedSourceLang,
      sourceEngine: entry.sourceEngine,
      languageCode: entry.languageCode,
      cached: false,
    });
  } catch {
    res.status(502).json({
      supported: true,
      error: 'Could not reach Google Translate right now. Your offline dictionary match is ready.',
    });
  } finally {
    clearTimeout(fallbackTimer);
  }
});

app.post('/api/translate', async (req, res) => {
  const { text, languageId, direction, dictionaryHints, googleTranslateHint } = req.body ?? {};
  if (typeof text !== 'string' || !text.trim()) {
    res.status(400).json({ error: 'Please provide text to translate.' });
    return;
  }

  const languageName =
    typeof languageId === 'string' && ALLOWED_LANGUAGES[languageId]
      ? ALLOWED_LANGUAGES[languageId]
      : ALLOWED_LANGUAGES.yucatec;

  if (!hasConfiguredApiKey()) {
    res.status(503).json({
      error:
        'AI translation is not configured on this server yet. You can continue using the built-in offline phrase engine.',
    });
    return;
  }

  const cleanDirection =
    direction === 'mayan-to-en' ? 'Mayan to English' : 'English to Mayan';

  const safeHints = Array.isArray(dictionaryHints)
    ? dictionaryHints
        .filter(
          (h): h is { mayan: string; english: string; notes?: string } =>
            Boolean(h && typeof h.mayan === 'string' && typeof h.english === 'string')
        )
        .slice(0, 10)
        .map(
          (h) =>
            `- ${h.mayan.trim().slice(0, 80)} = "${h.english.trim().slice(0, 80)}"${
              typeof h.notes === 'string' && h.notes.trim()
                ? ` (${h.notes.trim().slice(0, 60)})`
                : ''
            }`
        )
    : [];

  const hintsBlock =
    safeHints.length > 0
      ? `\nVerified offline dictionary references for ${languageName} (prefer these roots and orthography when natural):\n${safeHints.join('\n')}`
      : '';

  const safeGtHint =
    typeof googleTranslateHint === 'string' && googleTranslateHint.trim()
      ? `\nGoogle Translate reference output: "${googleTranslateHint.trim().slice(0, 240)}" (validate or refine orthography, explain morphemes, and provide accurate syllables/coaching).`
      : '';

  try {
    const response = await textAi.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: `Translate and linguistically coach the following phrase in ${cleanDirection} for ${languageName}.\nInput text: "${text.trim()}"${hintsBlock}${safeGtHint}`,
      config: {
        systemInstruction:
          'You are an expert Mayan linguist and pronunciation coach. Always preserve authentic modern Mayan orthography (glottal stops \', ejectives like k\', t\', p\', ch\', ts\', q\', x pronounced "sh", and Yucatec vowel tones á/à when relevant). When verified offline dictionary references or a Google Translate reference are provided, anchor your translation accurately while forming natural, grammatical Mayan or English. Respond concisely in the required JSON schema. For morphemeBreakdown, include each root/prefix/aspect marker and its literal English gloss. For cognateNote, compare the core word in 1–2 other Mayan languages (e.g., Yucatec, Mopan, Q\'eqchi\', or K\'iche\'). For coachingTip, give one practical pronunciation tip.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedDirection: {
              type: Type.STRING,
              description: 'Either "en-to-mayan" or "mayan-to-en".',
            },
            primaryTranslation: {
              type: Type.STRING,
              description: 'The main translated phrase in the target language.',
            },
            mayanText: {
              type: Type.STRING,
              description: 'The Mayan version of the phrase (source or translation).',
            },
            englishText: {
              type: Type.STRING,
              description: 'The English version of the phrase (source or translation).',
            },
            phoneticGuide: {
              type: Type.STRING,
              description: 'Simple English-friendly syllable-by-syllable pronunciation guide.',
            },
            syllables: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of individual pronounced syllables with stress capitalized.',
            },
            morphemeBreakdown: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  part: { type: Type.STRING },
                  gloss: { type: Type.STRING },
                  role: { type: Type.STRING },
                },
              },
            },
            cognateNote: {
              type: Type.STRING,
              description: 'Brief comparison of the core word across 1–2 other Mayan languages.',
            },
            coachingTip: {
              type: Type.STRING,
              description: 'Actionable pronunciation coaching tip (e.g., x="sh", glottal stop, tone).',
            },
          },
        },
      },
    });

    const rawJson = (response.text ?? '').trim();
    if (!rawJson) {
      res.status(502).json({ error: 'The translation service returned an empty response.' });
      return;
    }

    const parsed = JSON.parse(rawJson);
    res.json({ result: parsed, engine: 'gemini' });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to complete AI translation right now.';
    res.status(500).json({ error: message });
  }
});

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`MayaAtlas server listening on http://localhost:${PORT}`);
  });
}

startServer();
