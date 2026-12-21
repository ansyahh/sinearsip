const apiBase = 'https://api.themoviedb.org/3';
const imageBase = 'https://image.tmdb.org/t/p';

export function movieImage(path, size = 'w500') {
  return path ? imageBase + '/' + size + path : null;
}

export async function fetchTmdb(path, params, signal) {
  const query = new URLSearchParams({
    api_key: import.meta.env.VITE_API_KEY,
    language: 'en-US',
    ...params,
  });
  const response = await fetch(apiBase + path + '?' + query, { signal });
  if (!response.ok) {
    throw new Error('TMDB returned ' + response.status);
  }
  return response.json();
}
