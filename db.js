// Stockage local (IndexedDB) : tout reste sur le téléphone, utilisable sans réseau sur le chantier.
// Les photos sont séparées en deux magasins : "photos" (métadonnées + miniature, léger)
// et "photodata" (image pleine résolution, chargée seulement quand on en a besoin).
'use strict';
const DB = (() => {
  const STORES = ['chantiers', 'photos', 'photodata', 'reserves', 'journal', 'taches', 'contacts', 'rapports', 'kv'];
  const INDEXED = ['photos', 'reserves', 'journal', 'taches', 'rapports'];
  // "pdfdata" : PDF des rapports (version web uniquement), hors sauvegarde JSON.
  const EXTRA = ['pdfdata'];
  let dbp = null;

  function open() {
    if (!dbp) dbp = new Promise((resolve, reject) => {
      const req = indexedDB.open('madjid-batiment', 2);
      req.onupgradeneeded = () => {
        const d = req.result;
        for (const s of STORES.concat(EXTRA)) {
          if (d.objectStoreNames.contains(s)) continue;
          const os = d.createObjectStore(s, { keyPath: 'id' });
          if (INDEXED.includes(s)) os.createIndex('chantierId', 'chantierId');
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
    return dbp;
  }

  async function run(stores, mode, fn) {
    const d = await open();
    return new Promise((resolve, reject) => {
      const t = d.transaction(stores, mode);
      let out;
      const r = fn(t);
      if (r && 'onsuccess' in r) r.onsuccess = () => { out = r.result; };
      t.oncomplete = () => resolve(out);
      t.onerror = () => reject(t.error);
      t.onabort = () => reject(t.error || new Error('Transaction annulée'));
    });
  }

  return {
    all: s => run(s, 'readonly', t => t.objectStore(s).getAll()),
    get: (s, id) => run(s, 'readonly', t => t.objectStore(s).get(id)),
    byChantier: (s, id) => run(s, 'readonly', t => t.objectStore(s).index('chantierId').getAll(id)),
    put: (s, obj) => run(s, 'readwrite', t => t.objectStore(s).put(obj)).then(() => obj),
    del: (s, id) => run(s, 'readwrite', t => t.objectStore(s).delete(id)),
    clear: s => run(s, 'readwrite', t => t.objectStore(s).clear()),
    putMany: (s, list) => run(s, 'readwrite', t => { const os = t.objectStore(s); for (const o of list) os.put(o); }),
    delMany: (s, ids) => run(s, 'readwrite', t => { const os = t.objectStore(s); for (const id of ids) os.delete(id); }),
    STORES,
  };
})();
