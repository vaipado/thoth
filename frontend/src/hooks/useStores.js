import { useState, useEffect, useMemo } from 'react';
import api from '../services/api';

// Cache em nível de módulo: a lista de lojas é buscada uma única vez por sessão,
// mesmo navegando entre páginas.
let storesPromise = null;

function loadStores() {
  if (!storesPromise) {
    storesPromise = api
      .get('/stores')
      .then((response) => response.data)
      .catch((err) => {
        storesPromise = null; // permite nova tentativa
        throw err;
      });
  }
  return storesPromise;
}

export function useStores() {
  const [allStores, setAllStores] = useState([]);

  useEffect(() => {
    let active = true;
    loadStores()
      .then((data) => active && setAllStores(data))
      .catch((err) => console.error('Erro ao carregar lojas:', err));
    return () => {
      active = false;
    };
  }, []);

  // Apenas lojas ativas aparecem no filtro; o mapa inclui todas (para exibir o nome/ícone).
  const stores = useMemo(() => allStores.filter((store) => store.isActive === 1), [allStores]);
  const storesMap = useMemo(
    () => Object.fromEntries(allStores.map((store) => [store.storeID, store])),
    [allStores]
  );

  return { stores, storesMap };
}
