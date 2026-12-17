/* Office Work Photo Store v1
 * Original photos live in IndexedDB; localStorage keeps only small thumbnails.
 * Legacy data is retained until every photo has been copied and the compacted
 * ow_users object has been verified successfully.
 */
(function (global) {
  'use strict';
  const DB_NAME = 'office-work-photo-store';
  const DB_VERSION = 1;
  const STORE = 'photos';
  let dbPromise;

  function openDB() {
    if (!global.indexedDB) return Promise.reject(new Error('या Browser मध्ये IndexedDB उपलब्ध नाही.'));
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: 'id' });
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => { db.close(); dbPromise = null; };
        resolve(db);
      };
      req.onerror = () => { dbPromise = null; reject(req.error || new Error('फोटो साठवण उघडता आली नाही.')); };
      req.onblocked = () => { dbPromise = null; reject(new Error('फोटो साठवण दुसऱ्या उघड्या पेजमुळे अडली आहे.')); };
    });
    return dbPromise;
  }
  function request(db, mode, action) {
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, mode);
      let req;
      try { req = action(tx.objectStore(STORE)); } catch (e) { reject(e); return; }
      if (req) { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error || tx.error); }
      else { tx.oncomplete = () => resolve(true); }
      tx.onabort = () => reject(tx.error || new Error('फोटो जतन प्रक्रिया रद्द झाली.'));
      tx.onerror = () => reject(tx.error || new Error('फोटो जतन करता आला नाही.'));
    });
  }
  function makeThumb(dataUrl, maxSide = 96) {
    return new Promise((resolve, reject) => {
      if (!dataUrl || !/^data:image\//i.test(dataUrl)) { resolve(''); return; }
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, maxSide / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
          canvas.height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('फोटो thumbnail तयार करता आला नाही.');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.42));
        } catch (e) { reject(e); }
      };
      img.onerror = () => reject(new Error('फोटो वाचता आला नाही.'));
      img.src = dataUrl;
    });
  }
  async function put(id, dataUrl, kind) {
    const db = await openDB();
    await request(db, 'readwrite', store => store.put({ id, dataUrl, kind: kind || 'current', updatedAt: new Date().toISOString() }));
    const check = await request(db, 'readonly', store => store.get(id));
    if (!check || check.dataUrl !== dataUrl) throw new Error('फोटो जतन झाल्याची पडताळणी अयशस्वी.');
    return true;
  }
  async function get(id) {
    if (!id) return '';
    const db = await openDB();
    const row = await request(db, 'readonly', store => store.get(id));
    return row && row.dataUrl || '';
  }
  async function optimizePhoto(dataUrl) {
    if (!dataUrl || !/^data:image\//i.test(dataUrl)) throw new Error('योग्य फोटो उपलब्ध नाही.');
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        try {
          const scale = Math.min(1, 800 / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round((img.naturalWidth || img.width) * scale));
          canvas.height = Math.max(1, Math.round((img.naturalHeight || img.height) * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('फोटो optimize करता आला नाही.');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', 0.76));
        } catch (e) { reject(e); }
      };
      img.onerror = () => reject(new Error('फोटो वाचता आला नाही.'));
      img.src = dataUrl;
    });
  }
  async function saveCurrent(userId, dataUrl) {
    if (!userId || !dataUrl) throw new Error('वापरकर्ता किंवा फोटो माहिती उपलब्ध नाही.');
    const optimized = await optimizePhoto(dataUrl);
    const thumb = await makeThumb(optimized, 96);
    const id = String(userId) + ':current';
    await put(id, optimized, 'current');
    return thumb;
  }
  async function migrateLegacyUsers() {
    let users;
    try { users = JSON.parse(localStorage.getItem('ow_users') || '{}'); }
    catch (e) { throw new Error('जुनी वापरकर्ता माहिती वाचता आली नाही; मूळ माहिती बदललेली नाही.'); }
    if (!users || typeof users !== 'object' || Array.isArray(users)) throw new Error('वापरकर्ता माहितीचा प्रकार चुकीचा आहे.');
    const compact = JSON.parse(JSON.stringify(users));
    let moved = 0;
    for (const [uid, user] of Object.entries(compact)) {
      if (!user || typeof user !== 'object') continue;
      if (user.photoStoreVersion === 1) continue;
      if (typeof user.photo === 'string' && user.photo.startsWith('data:image/')) {
        const optimizedCurrent = await optimizePhoto(user.photo);
        await put(uid + ':current', optimizedCurrent, 'current');
        user.photo = await makeThumb(optimizedCurrent, 96);
        moved++;
      }
      if (Array.isArray(user.photoHistory)) {
        const compactHistory = [];
        for (let i = 0; i < user.photoHistory.length; i++) {
          const item = user.photoHistory[i];
          const data = typeof item === 'string' ? item : item && item.photo;
          if (typeof data === 'string' && data.startsWith('data:image/')) {
            const id = uid + ':history:' + i;
            const optimizedHistory = await optimizePhoto(data);
            await put(id, optimizedHistory, 'history');
            compactHistory.push({ photo: await makeThumb(optimizedHistory, 72), photoRef: id, changedAt: item && item.changedAt || '' });
            moved++;
          } else if (item && item.photo) compactHistory.push(item);
        }
        user.photoHistory = compactHistory.slice(-8);
      }
      user.photoStoreVersion = 1;
    }
    const serialized = JSON.stringify(compact);
    localStorage.setItem('ow_users', serialized);
    if (localStorage.getItem('ow_users') !== serialized) throw new Error('Compact वापरकर्ता माहिती जतन झाल्याची पडताळणी अयशस्वी. जुना डेटा सुरक्षित ठेवण्यासाठी प्रक्रिया थांबवली.');
    return { moved, users: Object.keys(compact).length };
  }
  async function replaceCurrent(userId, dataUrl, user) {
    const previous = await get(String(userId) + ':current');
    const nextHistory = Array.isArray(user && user.photoHistory) ? user.photoHistory.slice() : [];
    if (previous) {
      const historyId = String(userId) + ':history:' + Date.now();
      await put(historyId, previous, 'history');
      nextHistory.push({ photo: user.photo || '', photoRef: historyId, changedAt: new Date().toISOString() });
    }
    const thumb = await saveCurrent(userId, dataUrl);
    return { thumb, history: nextHistory.slice(-8) };
  }
  async function getHistory(userId, user) {
    const list = [];
    const history = Array.isArray(user && user.photoHistory) ? user.photoHistory : [];
    for (const item of history) {
      if (item && item.photoRef) list.push(await get(item.photoRef));
      else { const data = typeof item === 'string' ? item : item && item.photo; if (data) list.push(data); }
    }
    const current = await get(String(userId) + ':current');
    if (current) list.push(current);
    else if (user && user.photo) list.push(user.photo);
    return list.filter(Boolean);
  }
  global.OWPhotoStore = { openDB, get, put, saveCurrent, replaceCurrent, migrateLegacyUsers, getHistory, makeThumb, optimizePhoto };
})(window);
