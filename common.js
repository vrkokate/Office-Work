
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
            if (stored && Object.prototype.hasOwnProperty.call(stored, 'value')) return stored.value;

            const legacyValue = owReadLocalJSON(key, fallback);
            let legacyExists = false;
            try { legacyExists = window.localStorage.getItem(key) !== null; } catch (error) { /* handled by the fallback below */ }
            if (legacyExists) {
                await owWriteDataDB(db, key, legacyValue);
                const verified = await owReadDataDB(db, key);
                if (!verified || JSON.stringify(verified.value) !== JSON.stringify(legacyValue)) {
                    throw new Error('जुन्या नोंदींचे स्थलांतर पडताळता आले नाही. मूळ नोंदी सुरक्षित ठेवल्या आहेत.');
                }
                try { window.localStorage.removeItem(key); } catch (error) { console.warn('जुनी प्रत काढता आली नाही:', error); }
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
            throw new Error('साठवण प्रणाली तात्पुरती उपलब्ध नाही. नोंदी रिकाम्या दाखवण्याऐवजी वाचन थांबवले आहे. पुन्हा प्रयत्न करा.');
        }
    }

    return owReadLocalJSON(key, fallback);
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
