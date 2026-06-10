import { useState, useEffect } from 'react';
import { getMarketGifts } from '@/data/market-gifts';

export function useGifts() {
  const [state, setState] = useState({
    gifts: [],
    isLoading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    getMarketGifts()
      .then(gifts => {
        if (!cancelled) {
          setState({ gifts, isLoading: false, error: null });
        }
      })
      .catch(error => {
        if (!cancelled) {
          setState({ gifts: [], isLoading: false, error });
        }
      });

    return () => { cancelled = true; };
  }, []);

  return state;
}
