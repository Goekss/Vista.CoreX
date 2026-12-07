import axiosClient from './axiosClient';

/**
 * ViKA ajan aksiyonlari (Human-in-the-Loop).
 * Backend bu endpoint'leri yalnizca Admin/SuperAdmin rolune acar.
 */
export const vikaAdminApi = {
  /** Onay bekleyen (veya verilen durumdaki) aksiyonlari listeler. */
  getAktionen: (status = 'Offen') =>
    axiosClient.get('/vikaadmin/aktionen', { params: { status } }),

  bestaetigen: (id) =>
    axiosClient.post(`/vikaadmin/aktionen/${id}/bestaetigen`),

  ablehnen: (id) =>
    axiosClient.post(`/vikaadmin/aktionen/${id}/ablehnen`),

  status: () => axiosClient.get('/vikaadmin/status'),

  /** RAG indeksleme — dakikalar surebilir, bloklayici cagirmayin. */
  datenIndizieren: () => axiosClient.post('/vikaadmin/daten-indizieren'),
};

export default vikaAdminApi;
