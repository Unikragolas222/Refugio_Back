const BREEDS: Record<string, string> = {
  'pastor aleman': 'germanshepherd',
  'salchicha': 'dachshund',
  'caniche': 'poodle',
  'dalmata': 'dalmatian',
  'golden retriever': 'retriever/golden',
}; // Esto sobra, es como funcianaba antes de descubrir que hay una ruta para obtener todas las razas de la API, pero lo dejo por si acaso

function toApiBreed(name: string): string {
  const clean = name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  return BREEDS[clean] ?? clean.replace(/\s/g, '');
}

async function fetchImage(url: string): Promise<string | null> {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const data = (await response.json()) as { message: string };
    return data.message;
  } catch {
    return null;
  }
}

export async function getDogImage(breedName: string, apiName?: string): Promise<string | undefined> {
  const byBreed = await fetchImage(
    `https://dog.ceo/api/breed/${apiName ?? toApiBreed(breedName)}/images/random`
  );
  if (byBreed) return byBreed;

  const random = await fetchImage('https://dog.ceo/api/breeds/image/random');
  return random ?? undefined;
}

export interface ApiBreed {
  name: string;
  apiName: string;
}

function capitalize(text: string): string {
  return text.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export async function getApiBreeds(): Promise<ApiBreed[]> {
  try {
    const response = await fetch('https://dog.ceo/api/breeds/list/all');
    if (!response.ok) return [];
    const data = (await response.json()) as { message: Record<string, string[]> };

    const breeds: ApiBreed[] = [];
    for (const [breed, subBreeds] of Object.entries(data.message)) {
      if (subBreeds.length === 0) {
        breeds.push({ name: capitalize(breed), apiName: breed });
      }
      for (const sub of subBreeds) {
        breeds.push({ name: capitalize(`${sub} ${breed}`), apiName: `${breed}/${sub}` });
      }
    }
    return breeds;
  } catch {
    return [];
  }
}