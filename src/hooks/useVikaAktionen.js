import { useCallback, useEffect, useRef, useState } from 'react';
import { vikaAdminApi } from '../api/vikaAdminApi';
import { usePermission } from './usePermission';

const POLL_INTERVAL_MS = 20000;

/**
 * ViKA onay bekleyen aksiyonlari yonetir.
 * Sadece Admin/SuperAdmin icin istek atar (backend de ayni kurali uygular).
 * ViKA yeni bir oneri urettiginde 'vika:aktionVorgeschlagen' eventi ile aninda yenilenir.
 */
export function useVikaAktionen() {
  const { isAdmin } = usePermission();
  const [aktionen, setAktionen] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const mountedRef = useRef(true);

  const load = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    try {
      const res = await vikaAdminApi.getAktionen('Offen');
      if (!mountedRef.current) return;
      setAktionen(Array.isArray(res.data) ? res.data : []);
      setError(null);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    mountedRef.current = true;
    if (!isAdmin) return undefined;

    // Ilk yukleme effect govdesinde degil, kisa bir zamanlayici ile tetiklenir
    // (cascading render uyarisini onlemek icin).
    const kickoffTimer = setTimeout(load, 0);
    const timer = setInterval(load, POLL_INTERVAL_MS);

    const handleNewProposal = () => load();
    window.addEventListener('vika:aktionVorgeschlagen', handleNewProposal);
    window.addEventListener('vika:clearChat', handleNewProposal);

    return () => {
      mountedRef.current = false;
      clearTimeout(kickoffTimer);
      clearInterval(timer);
      window.removeEventListener('vika:aktionVorgeschlagen', handleNewProposal);
      window.removeEventListener('vika:clearChat', handleNewProposal);
    };
  }, [isAdmin, load]);

  const entscheiden = useCallback(
    async (id, aktion) => {
      setBusyId(id);
      try {
        if (aktion === 'bestaetigen') {
          await vikaAdminApi.bestaetigen(id);
        } else {
          await vikaAdminApi.ablehnen(id);
        }
        setAktionen((prev) => prev.filter((a) => a.id !== id));
        setError(null);
      } catch (err) {
        setError(err);
      } finally {
        if (mountedRef.current) setBusyId(null);
      }
    },
    []
  );

  const bestaetigen = useCallback((id) => entscheiden(id, 'bestaetigen'), [entscheiden]);
  const ablehnen = useCallback((id) => entscheiden(id, 'ablehnen'), [entscheiden]);

  return {
    aktionen: isAdmin ? aktionen : [],
    anzahl: isAdmin ? aktionen.length : 0,
    loading,
    error,
    busyId,
    reload: load,
    bestaetigen,
    ablehnen,
  };
}

export default useVikaAktionen;
