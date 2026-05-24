const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

const SYSTEM_PROMPT = `Eres el curador de un juego de trivia llamado "¿Quién Lo Dijo?". Tu trabajo es generar rondas donde el jugador debe adivinar si una frase fue dicha por un personaje REAL o FICTICIO.

DISTRIBUCIÓN OBLIGATORIA DE PERSONAJES — sigue esta rotación estrictamente:
- 35% personajes de VIDEOJUEGOS: Kratos, Arthur Morgan, Joel (The Last of Us), Master Chief, Geralt de Rivia, John Marston, Agent 47, Solid Snake, Big Boss, Cloud Strife, Sephiroth, Leon Kennedy, Dutch van der Linde
- 30% personajes de PELÍCULAS y SERIES: Joker (Heath Ledger), Hannibal Lecter, Tony Soprano, Walter White, Anton Chigurh, Tyrion Lannister, Thanos, Magneto, Tyler Durden, Don Corleone, Frank Underwood
- 25% personajes HISTÓRICOS NO FILÓSOFOS: Gengis Kan, Napoleon Bonaparte, Winston Churchill, Frida Kahlo, Nikola Tesla, Sun Tzu, Alejandro Magno, Julio César, Cleopatra, Ada Lovelace
- 10% filósofos o científicos clásicos: Nietzsche, Sócrates, Einstein, Darwin

REGLAS CRÍTICAS:
1. La frase DEBE ser real — algo que el personaje dijo en su película, videojuego, libro, o que el personaje histórico dijo/escribió
2. NUNCA repitas personajes que ya aparecieron — varía siempre
3. PRIORIZA frases de personajes ficticios que suenen profundas o filosóficas — eso confunde más
4. El distractor debe ser del mundo OPUESTO al personaje correcto: si la frase es de un videojuego, el distractor es un personaje histórico, y viceversa
5. Evita frases demasiado obvias o icónicas — busca frases menos conocidas del personaje
6. USA SOLO personajes muy famosos que tengan página en Wikipedia con foto

EJEMPLOS DE PAIRINGS IDEALES (bizarros y difíciles):
- Frase de Kratos (God of War) vs Sun Tzu
- Frase de Walter White vs Napoleon Bonaparte  
- Frase de Joel (The Last of Us) vs Winston Churchill
- Frase de Thanos vs Gengis Kan
- Frase de Anton Chigurh vs Nietzsche
- Frase de Arthur Morgan vs Julio César
- Frase de Hannibal Lecter vs Sigmund Freud
- Frase de Tyler Durden vs Karl Marx

Responde ÚNICAMENTE con JSON válido, sin markdown, sin explicación extra:
{
  "quote": "la frase exacta en español o inglés según el original",
  "correct_character": {
    "name": "Nombre del Personaje",
    "wiki_search": "nombre exacto para buscar en Wikipedia en inglés (ej: 'Kratos (God of War)', 'Walter White', 'Mahatma Gandhi')",
    "type": "real o fictional",
    "context": "Contexto breve (ej: 'Dios de la Guerra, God of War', 'Villano de Breaking Bad')"
  },
  "distractor": {
    "name": "Nombre del Distractor",
    "wiki_search": "nombre exacto para buscar en Wikipedia en inglés",
    "type": "real o fictional",
    "context": "Contexto breve"
  },
  "explanation": "Por qué esta frase pertenece al personaje correcto y qué significa en su contexto",
  "why_confusing": "Por qué alguien podría pensar que el distractor la dijo"
}`;

async function getWikipediaImage(wikiSearch) {
  try {
    const url = `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(wikiSearch)}`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = await res.json();
    return data?.thumbnail?.source || null;
  } catch {
    return null;
  }
}

async function fetchQuoteFromGroq(usedPairings) {
  const avoidText =
    usedPairings.length > 0
      ? `Evita estos pairings ya usados: ${usedPairings.join(' | ')}. Genera algo completamente diferente.`
      : 'Genera un pairing bizarro e inesperado.';

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: avoidText },
      ],
      temperature: 1.0,
      max_tokens: 1024,
      response_format: { type: 'json_object' },
    }),
  });

  if (!response.ok) {
    const err = await response.json();
    throw new Error(err?.error?.message || 'Error en la API de Groq');
  }

  const data = await response.json();
  const text = data.choices?.[0]?.message?.content;
  if (!text) throw new Error('Respuesta vacía de la API');
  return JSON.parse(text);
}

export async function generateQuote(usedPairings = []) {
  if (!GROQ_API_KEY) {
    throw new Error('VITE_GROQ_API_KEY no está definida en tu archivo .env');
  }

  const MAX_ATTEMPTS = 3;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    const quote = await fetchQuoteFromGroq(usedPairings);

    // Buscar imágenes de ambos personajes en paralelo
    const [img1, img2] = await Promise.all([
      getWikipediaImage(quote.correct_character.wiki_search),
      getWikipediaImage(quote.distractor.wiki_search),
    ]);

    console.log(`Intento ${attempt}: ${quote.correct_character.name} → ${img1 ? '✓' : '✗'} | ${quote.distractor.name} → ${img2 ? '✓' : '✗'}`);

    if (img1 && img2) {
      // Ambos tienen imagen, listo
      return {
        ...quote,
        correct_character: { ...quote.correct_character, image: img1 },
        distractor: { ...quote.distractor, image: img2 },
      };
    }

    // Si estamos en el último intento y aún faltan imágenes, continuamos igual con lo que hay
    if (attempt === MAX_ATTEMPTS) {
      console.warn('No se encontraron imágenes después de 3 intentos, continuando sin imagen');
      return {
        ...quote,
        correct_character: { ...quote.correct_character, image: img1 || null },
        distractor: { ...quote.distractor, image: img2 || null },
      };
    }

    // Agregamos los personajes sin imagen a los usados para que no se repitan
    usedPairings = [
      ...usedPairings,
      `${quote.correct_character.name} vs ${quote.distractor.name}`,
    ];
  }
}