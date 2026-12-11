
// common.js

// १. सुरक्षेसाठी लॉगिन चेक
function checkAuth() {
    if (sessionStorage.getItem('ow_auth_session_v1') !== 'authenticated' || sessionStorage.getItem('ow_auth_user_v1') !== localStorage.getItem('currentUser') || localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.replace('index.html');
    }
}

// २. दिनांक फॉरमॅट (YYYY-MM-DD to DD-MM-YYYY)
function formatDate(dateStr) {
    if (!dateStr) return '';
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}-${parts[1]}-${parts[0]}`;
    return dateStr;
}

// ३. दिनांक प्लेसहोल्डर हाताळणे (स्टँडर्ड फंक्शन)
function handleDateChange(input) {
    if (input.value) {
        input.classList.add('has-value');
    } else {
        input.classList.remove('has-value');
    }
}

/*
 * Office Work durable record storage.
 * Large MB/Work/Bill datasets use IndexedDB instead of the small localStorage quota.
 * Existing localStorage records are migrated only after a verified IndexedDB commit.
 */
const OW_DATA_DB_NAME = 'office-work-data';
const OW_DATA_DB_VERSION = 1;
const OW_DATA_STORE_NAME = 'records';
let owDataDbPromise = null;

function owOpenDataDB() {
    if (!window.indexedDB || typeof window.indexedDB.open !== 'function') return Promise.resolve(null);
    if (owDataDbPromise) return owDataDbPromise;

    owDataDbPromise = new Promise((resolve, reject) => {
        let request;
        try {
            request = window.indexedDB.open(OW_DATA_DB_NAME, OW_DATA_DB_VERSION);
        } catch (error) {
            owDataDbPromise = null;
            reject(error);
            return;
        }

        request.onupgradeneeded = function () {
            const db = request.result;
            if (!db.objectStoreNames.contains(OW_DATA_STORE_NAME)) {
                db.createObjectStore(OW_DATA_STORE_NAME, { keyPath: 'key' });
            }
        };
        request.onsuccess = function () {
            const db = request.result;
            try {
                const storage = window.navigator && window.navigator.storage;
                if (storage && typeof storage.persist === 'function') {
                    storage.persist().then(granted => {
                        if (!granted) console.info('Browser ने persistent storage मंजूर केले नाही.');
                    }).catch(error => console.warn('Persistent storage विनंती पूर्ण झाली नाही:', error));
                }
            } catch (error) {
                console.warn('Persistent storage उपलब्ध नाही:', error);
            }
            db.onversionchange = function () {
                db.close();
                owDataDbPromise = null;
            };
            resolve(db);
        };
        request.onerror = function () {
            owDataDbPromise = null;
            reject(request.error || new Error('IndexedDB उघडता आले नाही.'));
        };
        request.onblocked = function () {
            owDataDbPromise = null;
            reject(new Error('डेटा साठवण उघडण्यासाठी दुसरे उघडे पान बंद करून पुन्हा प्रयत्न करा.'));
        };
    });

    return owDataDbPromise;
}

function owReadDataDB(db, key) {
    return new Promise((resolve, reject) => {
        let transaction;
        try {
            transaction = db.transaction([OW_DATA_STORE_NAME], 'readonly');
            const request = transaction.objectStore(OW_DATA_STORE_NAME).get(key);
            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error || new Error('डेटा वाचता आला नाही.'));
            transaction.onabort = () => reject(transaction.error || new Error('डेटा वाचन रद्द झाले.'));
        } catch (error) {
            reject(error);
        }
    });
}

function owWriteDataDB(db, key, value) {
    return new Promise((resolve, reject) => {
        let transaction;
        try {
            transaction = db.transaction([OW_DATA_STORE_NAME], 'readwrite');
            transaction.objectStore(OW_DATA_STORE_NAME).put({ key: key, value: value, updatedAt: new Date().toISOString() });
            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error || new Error('डेटा साठवता आला नाही.'));
            transaction.onabort = () => reject(transaction.error || new Error('डेटा साठवण्याची प्रक्रिया रद्द झाली.'));
        } catch (error) {
            reject(error);
        }
    });
}

function owReadLocalJSON(key, fallback) {
    let raw;
    try {
        raw = window.localStorage.getItem(key);
    } catch (error) {
        throw error;
    }
    if (raw === null) return fallback;
    try {
        return JSON.parse(raw);
    } catch (error) {
        throw new Error('जुन्या ब्राउझरमधील ' + key + ' माहिती वाचता आली नाही. मूळ डेटा हटवलेला नाही.');
    }
}

/*
 * M.B. data recovery helper.
 * It scans only this app origin's browser storage. It never deletes an old source copy.
 * Recovery runs only when the primary M.B. array is missing/empty.
 */
function owIsRecoverableArray(key, value) {
    if (!Array.isArray(value) || value.length === 0) return false;
    if (key === 'mb_records') {
        return value.some(item => item && typeof item === 'object' &&
            ('mbNo' in item || 'type' in item || 'size' in item || 'detail' in item));
    }
    if (key === 'mb_je_records') {
        return value.some(item => item && typeof item === 'object' &&
            ('name' in item || 'jeName' in item || 'je' in item));
    }
    return false;
}

function owExtractRecoveryArray(key, rawValue) {
    let parsed = rawValue;
    if (typeof parsed === 'string') {
        try { parsed = JSON.parse(parsed); } catch (error) { return null; }
    }
    if (owIsRecoverableArray(key, parsed)) return parsed;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;

    const possible = [];
    if (Object.prototype.hasOwnProperty.call(parsed, key)) possible.push(parsed[key]);
    if (parsed.key === key || owRecoveryNameMatches(parsed.key, key)) {
        possible.push(parsed.value, parsed.data, parsed.records, parsed.payload);
    }
    possible.push(parsed.value, parsed.data, parsed.records, parsed.payload);

    for (const item of possible) {
        let candidate = item;
        if (typeof candidate === 'string') {
            try { candidate = JSON.parse(candidate); } catch (error) { continue; }
        }
        if (owIsRecoverableArray(key, candidate)) return candidate;
    }
    return null;
}

function owRecoveryNameMatches(storageName, key) {
    const normalizedName = String(storageName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const normalizedKey = String(key || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    return normalizedName === normalizedKey || normalizedName.includes(normalizedKey);
}

async function owReadIDBStoreValues(db, storeName) {
    return new Promise((resolve, reject) => {
        let transaction;
        try {
            transaction = db.transaction([storeName], 'readonly');
            const store = transaction.objectStore(storeName);
            if (typeof store.getAll === 'function') {
                const request = store.getAll();
                request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
                request.onerror = () => reject(request.error || new Error('जुनी IndexedDB माहिती वाचता आली नाही.'));
            } else {
                const values = [];
                const request = store.openCursor();
                request.onsuccess = event => {
                    const cursor = event.target.result;
                    if (cursor) { values.push(cursor.value); cursor.continue(); }
                    else resolve(values);
                };
                request.onerror = () => reject(request.error || new Error('जुनी IndexedDB माहिती वाचता आली नाही.'));
            }
        } catch (error) { reject(error); }
    });
}

function owOpenExistingDatabase(name) {
    return new Promise((resolve, reject) => {
        let request;
        try { request = window.indexedDB.open(name); }
        catch (error) { reject(error); return; }
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error || new Error('जुना database उघडता आला नाही.'));
        request.onblocked = () => reject(new Error('जुना database सध्या वापरात आहे.'));
    });
}

async function owFindBrowserRecoveryCopy(key, currentDb) {
    const candidates = [];
    const pushCandidate = (value, source, updatedAt) => {
        const candidate = owExtractRecoveryArray(key, value);
        if (candidate) candidates.push({ value: candidate, source, updatedAt: updatedAt || '' });
    };

    // 1. Scan matching localStorage keys (including old backup-key naming patterns).
    try {
        for (let i = 0; i < window.localStorage.length; i++) {
            const storageKey = window.localStorage.key(i);
            if (!storageKey || !owRecoveryNameMatches(storageKey, key)) continue;
            const raw = window.localStorage.getItem(storageKey);
            if (raw !== null) pushCandidate(raw, 'localStorage:' + storageKey, '');
        }
    } catch (error) {
        console.warn('जुनी localStorage प्रत तपासता आली नाही:', error);
    }

    // 2. Scan backup-like entries in the current database too (without changing its active key).
    if (currentDb) {
        for (const storeName of Array.from(currentDb.objectStoreNames || [])) {
            let rows = [];
            try { rows = await owReadIDBStoreValues(currentDb, storeName); }
            catch (readError) { console.warn('सध्याच्या DB मधील backup store वाचता आला नाही:', storeName, readError); continue; }
            for (const row of rows) {
                const rowKey = row && (row.key || row.storageKey || row.id);
                if (rowKey && owRecoveryNameMatches(rowKey, key)) {
                    pushCandidate(row, 'IndexedDB:' + OW_DATA_DB_NAME + '/' + storeName, row.updatedAt);
                } else if (owRecoveryNameMatches(storeName, key) && Array.isArray(row)) {
                    pushCandidate(row, 'IndexedDB:' + OW_DATA_DB_NAME + '/' + storeName, '');
                }
            }
        }
    }

    // 3. Scan other IndexedDB databases already present for this same app origin.
    //    No new database is created: only names returned by indexedDB.databases() are opened.
    try {
        const idb = window.indexedDB;
        if (idb && typeof idb.databases === 'function') {
            const databaseInfo = await idb.databases();
            for (const info of databaseInfo || []) {
                const name = info && info.name;
                if (!name || name === OW_DATA_DB_NAME) continue;
                let legacyDb = null;
                try {
                    legacyDb = await owOpenExistingDatabase(name);
                    const storeNames = Array.from(legacyDb.objectStoreNames || []);
                    for (const storeName of storeNames) {
                        let rows = [];
                        try { rows = await owReadIDBStoreValues(legacyDb, storeName); }
                        catch (readError) { console.warn('जुना store वाचता आला नाही:', name, storeName, readError); continue; }
                        for (const row of rows) {
                            const storeMatch = owRecoveryNameMatches(storeName, key);
                            if (storeMatch && Array.isArray(row)) pushCandidate(row, 'IndexedDB:' + name + '/' + storeName, '');
                            else pushCandidate(row, 'IndexedDB:' + name + '/' + storeName, row && row.updatedAt);
                        }
                    }
                } catch (openError) {
                    console.warn('जुना IndexedDB database तपासता आला नाही:', name, openError);
                } finally {
                    if (legacyDb) { try { legacyDb.close(); } catch (error) {} }
                }
            }
        }
    } catch (error) {
        console.warn('IndexedDB backup शोध पूर्ण झाला नाही:', error);
    }

    if (!candidates.length) {
        window.owLastDataRecovery = { key, found: false, count: 0, source: '' };
        return null;
    }

    // Deduplicate identical copies. Prefer the longest full snapshot; ties require a clear timestamp.
    const distinct = new Map();
    for (const candidate of candidates) {
        const signature = JSON.stringify(candidate.value);
        const existing = distinct.get(signature);
        const stamp = Date.parse(candidate.updatedAt || '') || 0;
        const existingStamp = existing ? (Date.parse(existing.updatedAt || '') || 0) : 0;
        if (!existing || stamp > existingStamp) distinct.set(signature, candidate);
    }
    const ranked = Array.from(distinct.values()).sort((a, b) => {
        if (b.value.length !== a.value.length) return b.value.length - a.value.length;
        return (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0);
    });
    if (ranked.length > 1 && ranked[0].value.length === ranked[1].value.length) {
        const firstStamp = Date.parse(ranked[0].updatedAt || '') || 0;
        const secondStamp = Date.parse(ranked[1].updatedAt || '') || 0;
        if (firstStamp === secondStamp) {
            throw new Error('जुन्या M.B. डेटाच्या एकापेक्षा अधिक वेगळ्या प्रती सापडल्या. चुकीची प्रत लागू होऊ नये म्हणून स्वयंचलित पुनर्संचयितीकरण थांबवले आहे.');
        }
    }
    return ranked[0];
}

async function owRestoreBrowserCopy(db, key) {
    if (key !== 'mb_records' && key !== 'mb_je_records') return null;
    const candidate = await owFindBrowserRecoveryCopy(key, db);
    if (!candidate) return null;

    if (db) {
        await owWriteDataDB(db, key, candidate.value);
        const verified = await owReadDataDB(db, key);
        if (!verified || JSON.stringify(verified.value) !== JSON.stringify(candidate.value)) {
            throw new Error('जुन्या नोंदी सापडल्या; पण नवीन साठवणीत पडताळणी अपयशी झाली. मूळ प्रत सुरक्षित ठेवली आहे.');
        }
    } else {
        const serialized = JSON.stringify(candidate.value);
        window.localStorage.setItem(key, serialized);
        if (window.localStorage.getItem(key) !== serialized) {
            throw new Error('जुन्या नोंदी सापडल्या; पण स्थानिक साठवणीत पडताळणी अपयशी झाली.');
        }
    }

    window.owLastDataRecovery = {
        key,
        found: true,
        count: candidate.value.length,
        source: candidate.source,
        restoredAt: new Date().toISOString()
    };
    console.info('जुन्या नोंदी सुरक्षितपणे पुनर्संचयित केल्या:', key, candidate.value.length, candidate.source);
    return candidate.value;
}

async function owGetJSON(key, fallbackValue) {
    const fallback = (typeof fallbackValue === 'undefined') ? [] : fallbackValue;
    let db = null;

    try {
        db = await owOpenDataDB();
    } catch (error) {
        console.warn('IndexedDB उघडता आले नाही; जुना साठवण पर्याय वापरत आहे.', error);
    }

    if (db) {
        try {
            const stored = await owReadDataDB(db, key);
            if (stored && Object.prototype.hasOwnProperty.call(stored, 'value')) {
                if ((key === 'mb_records' || key === 'mb_je_records') &&
                    Array.isArray(stored.value) && stored.value.length === 0) {
                    const recovered = await owRestoreBrowserCopy(db, key);
                    if (recovered) return recovered;
                }
                return stored.value;
            }

            const legacyValue = owReadLocalJSON(key, fallback);
            let legacyExists = false;
            try { legacyExists = window.localStorage.getItem(key) !== null; } catch (error) { /* handled below */ }

            if (owIsRecoverableArray(key, legacyValue)) {
                await owWriteDataDB(db, key, legacyValue);
                const verified = await owReadDataDB(db, key);
                if (!verified || JSON.stringify(verified.value) !== JSON.stringify(legacyValue)) {
                    throw new Error('जुन्या नोंदींचे स्थलांतर पडताळता आले नाही. मूळ नोंदी सुरक्षित ठेवल्या आहेत.');
                }
                // Keep the original localStorage copy as a recovery source until the user confirms the restored data.
                window.owLastDataRecovery = { key, found: true, count: legacyValue.length, source: 'localStorage:' + key, restoredAt: new Date().toISOString() };
                return legacyValue;
            }

            if (key === 'mb_records' || key === 'mb_je_records') {
                const recovered = await owRestoreBrowserCopy(db, key);
                if (recovered) return recovered;
            }

            if (legacyExists) {
                await owWriteDataDB(db, key, legacyValue);
                const verified = await owReadDataDB(db, key);
                if (!verified || JSON.stringify(verified.value) !== JSON.stringify(legacyValue)) {
                    throw new Error('जुन्या रिकाम्या नोंदींची पडताळणी अयशस्वी झाली. मूळ प्रत सुरक्षित ठेवली आहे.');
                }
                // Do not delete the original localStorage key during recovery-sensitive reads.
            }
            return legacyValue;
        } catch (error) {
            console.error('IndexedDB मधून डेटा वाचताना त्रुटी:', key, error);
            let legacyRaw = null;
            try { legacyRaw = window.localStorage.getItem(key); } catch (localError) {
                throw new Error('डेटा वाचता आला नाही. मूळ नोंदी सुरक्षित आहेत; ब्राउझर पुन्हा उघडून प्रयत्न करा.');
            }
            if (legacyRaw !== null) {
                try { return JSON.parse(legacyRaw); }
                catch (parseError) { throw new Error('जुन्या साठवणीत असलेली माहिती वाचता आली नाही. मूळ डेटा हटवलेला नाही.'); }
            }
            throw error;
        }
    }

    const localValue = owReadLocalJSON(key, fallback);
    if (owIsRecoverableArray(key, localValue)) return localValue;
    if (key === 'mb_records' || key === 'mb_je_records') {
        const recovered = await owRestoreBrowserCopy(null, key);
        if (recovered) return recovered;
    }
    return localValue;
}

async function owSetJSON(key, value) {
    const serialized = JSON.stringify(value);
    if (typeof serialized !== 'string') throw new Error('जतन करण्यासाठी वैध डेटा तयार झाला नाही.');

    let db = null;
    try {
        db = await owOpenDataDB();
    } catch (error) {
        console.warn('IndexedDB उपलब्ध नाही; localStorage fallback वापरत आहे.', error);
    }

    if (db) {
        try {
            await owWriteDataDB(db, key, value);
            const verified = await owReadDataDB(db, key);
            if (!verified || JSON.stringify(verified.value) !== serialized) {
                throw new Error('जतन केलेल्या डेटाची पडताळणी अयशस्वी झाली.');
            }
            try { window.localStorage.removeItem(key); } catch (error) { console.warn('जुनी स्थानिक प्रत काढता आली नाही:', error); }
            return true;
        } catch (dbError) {
            console.error('IndexedDB जतन अयशस्वी:', key, dbError);
            throw owStorageError(dbError);
        }
    }

    try {
        window.localStorage.setItem(key, serialized);
        if (window.localStorage.getItem(key) !== serialized) throw new Error('जतन केलेल्या डेटाची पडताळणी अयशस्वी झाली.');
        return true;
    } catch (error) {
        throw owStorageError(error);
    }
}

function owStorageError(primaryError, fallbackError) {
    const error = fallbackError || primaryError;
    const name = error && error.name ? error.name : '';
    if (name === 'QuotaExceededError' || name === 'NS_ERROR_DOM_QUOTA_REACHED') {
        return new Error('ब्राउझरमधील साठवण जागा अपुरी आहे. कोणतीही जुनी नोंद बदललेली नाही. ब्राउझरची जागा मोकळी करून पुन्हा प्रयत्न करा.');
    }
    const detail = error && error.message ? error.message : 'अज्ञात साठवण त्रुटी';
    return new Error('नोंद जतन झाली नाही. जुना डेटा सुरक्षित ठेवला आहे. तांत्रिक तपशील: ' + detail);
}

function owStorageErrorMessage(error) {
    return error && error.message ? error.message : 'डेटा जतन/वाचता आला नाही. कृपया पुन्हा प्रयत्न करा.';
}
