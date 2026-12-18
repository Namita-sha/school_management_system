import { useSearchParams } from 'react-router-dom';

export default function useQueryState() {
  const [params, setParams] = useSearchParams();

  const get = (key: string, fallback = '') => params.get(key) ?? fallback;

  const set = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  };

  return { get, set };
}