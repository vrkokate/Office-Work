
/*
 * M.B. Master Ledger + Transfer History
 * Version: 2.0
 *
 * One master row per M.B. number.
 * Transfer history stored separately.
 * Checkbox selection never changes custody.
 * Admin can select all records.
 * Normal user can select own records only.
 * Backup before duplicate consolidation.
 * No transaction time.
 */
(function (global) {
    'use strict';

    const LEDGER_KEY = 'mb_ledger_v2';
    const BACKUP_KEY = 'mb_records_backup_before_ledger_v2';
    const LEGACY_HISTORY_KEY = 'mb_transfer_history';
    const VERSION = 2;
    let localWriteQueue = Promise.resolve();

    function withLedgerWriteLock(task) {
        const locks = global.navigator && global.navigator.locks;
        if (locks && typeof locks.request === 'function') {
            return locks.request('office-work-mb-ledger-v2', { mode: 'exclusive' }, task);
        }
        const result = localWriteQueue.then(task, task);
        localWriteQueue = result.catch(() => undefined);
        return result;
    }

    function safeJson(raw, fallback) {
        try {
            const value = JSON.parse(raw);
            return value && typeof value === 'object' ? value : fallback;
        } catch (_) {
            return fallback;
        }
    }

    function norm(value) {
        return String(value == null ? '' : value).trim().toLocaleLowerCase();
    }

    function getContext() {
        const userId = String(localStorage.getItem('currentUser') || '').trim();
        const users = safeJson(localStorage.getItem('ow_users') || '{}', {});
        const user = users && typeof users === 'object' ? (users[userId] || {}) : {};
        const role = String(user.role || localStorage.getItem('userRole') || 'user').trim().toLowerCase();
        return {
            userId,
            role,
            isAdmin: role === 'admin',
            name: String(user.name || localStorage.getItem('displayName') || userId || 'अज्ञात वापरकर्ता').trim(),
            office: String(user.office || user.officeName || user.department || '').trim(),
            users
        };
    }

    function isAdmin() {
        return getContext().isAdmin;
    }

    function findUserForTarget(targetType, targetName) {
        const context = getContext();
        const target = norm(targetName);
        if (!target) return null;
        const matches = Object.entries(context.users || {}).filter(([id, user]) => {
            const name = norm(user && user.name);
            const office = norm(user && (user.office || user.officeName || user.department));
            if (targetType === 'JE') return name === target || norm(id) === target;
            if (targetType === 'Office') return office === target;
            return name === target || office === target || norm(id) === target;
        });
        return matches.length === 1 ? { userId: matches[0][0], user: matches[0][1] } : null;
    }

    function holderFromRecord(record, context) {
        if (record && (record.holderUserId || record.holderName)) {
            return {
                userId: String(record.holderUserId || ''),
                name: String(record.holderName || ''),
                type: String(record.holderType || (record.holderUserId ? 'user' : 'Office')),
                office: String(record.holderOffice || '')
            };
        }
        if (record && record.type === 'दिली') {
            const targetType = String(record.sourceType || 'Office');
            const found = targetType === 'JE' ? findUserForTarget(targetType, record.detail || '') : null;
            return {
                userId: found ? found.userId : '',
                name: String(record.detail || 'अज्ञात ताबेदार'),
                type: targetType,
                office: targetType === 'Office' ? String(record.detail || '') : ''
            };
        }
        return {
            userId: String((record && record.createdByUserId) || context.userId || ''),
            name: String((record && record.createdByName) || context.name),
            type: 'user',
            office: String((record && record.createdByOffice) || context.office)
        };
    }

    function holderLabel(record) {
        const holder = record ? holderFromRecord(record, getContext()) : null;
        if (!holder) return 'ताबेदार उपलब्ध नाही';
        if (holder.name) return holder.name;
        if (holder.userId) return holder.userId;
        return 'ताबेदार उपलब्ध नाही';
    }

    function isCurrentHolder(record) {
        const context = getContext();
        if (!record || !context.userId) return false;
        const holder = holderFromRecord(record, context);
        if (holder.userId && holder.userId === context.userId) return true;
        if (holder.type === 'Office' && holder.office && norm(holder.office) === norm(context.office)) return true;
        if (holder.type === 'JE' && norm(holder.name) === norm(context.name)) return true;
        return Boolean(holder.name && norm(holder.name) === norm(context.name));
    }

    function canSelect(record) {
        const context = getContext();
        return context.isAdmin || isCurrentHolder(record);
    }

    function makeHolder(targetType, targetName) {
        const found = targetType === 'JE' ? findUserForTarget(targetType, targetName) : null;
        return {
            userId: found ? found.userId : '',
            name: String(targetName || '').trim(),
            type: String(targetType || 'Office'),
            office: targetType === 'Office' ? String(targetName || '').trim() :
                (found && found.user ? String(found.user.office || '') : '')
        };
    }

    function historyId(prefix, index, mbNo) {
        return `${prefix}-${index}-${String(mbNo || '').replace(/[^\w-]/g, '_')}`;
    }

    function makeLegacyHistory(records) {
        const result = [];
        const previousHolders = new Map();
        const context = getContext();
        (Array.isArray(records) ? records : []).forEach((record, index) => {
            if (!record || !String(record.mbNo || '').trim()) return;
            const mbNo = String(record.mbNo).trim();
            const previous = previousHolders.get(mbNo) || {
                name: context.name,
                type: 'user',
                userId: context.userId,
                office: context.office
            };
            if (record.type === 'दिली') {
                const to = makeHolder(record.sourceType || 'Office', record.detail || '');
                result.push({
                    id: historyId('legacy', index, mbNo), mbNo,
                    size: record.size || '', date: record.date || '', action: 'हस्तांतरण',
                    fromName: previous.name || previous.userId || 'मागील ताबेदार नोंदलेला नाही',
                    fromType: previous.type || '', toName: to.name,
                    toType: to.type, legacy: true,
                    note: 'जुन्या नोंदीतून इतिहासात रूपांतरित'
                });
                previousHolders.set(mbNo, to);
            } else {
                const to = holderFromRecord(record, context);
                result.push({
                    id: historyId('legacy', index, mbNo), mbNo,
                    size: record.size || '', date: record.date || '', action: 'प्राप्ती',
                    fromName: String(record.detail || 'स्रोत नोंदलेला नाही'),
                    fromType: String(record.sourceType || ''),
                    toName: to.name || context.name, toType: to.type || 'user',
                    legacy: true,
                    note: 'जुन्या नोंदीतून इतिहासात रूपांतरित'
                });
                previousHolders.set(mbNo, to);
            }

            if (Array.isArray(record.history)) {
                record.history.forEach((entry, hIndex) => {
                    if (!entry || typeof entry !== 'object') return;
                    result.push({
                        id: historyId(`nested${index}`, hIndex, mbNo),
                        mbNo, size: record.size || '', date: entry.date || record.date || '',
                        action: entry.action || 'हस्तांतरण',
                        fromName: String(entry.from || entry.fromName || ''),
                        fromType: String(entry.fromType || ''),
                        toName: String(entry.to || entry.toName || ''),
                        toType: String(entry.toType || ''), legacy: true,
                        note: 'जुन्या नोंदीतील History सुरक्षित ठेवली'
                    });
                });
            }
        });
        return result;
    }

    function uniqueByMbNumber(records, context) {
        const map = new Map();
        (Array.isArray(records) ? records : []).forEach((record, index) => {
            if (!record || !String(record.mbNo || '').trim()) {
                map.set(`__unknown_${index}`, { record: { ...record }, index });
                return;
            }
            const key = norm(record.mbNo);
            const current = map.get(key);
            if (!current || index >= current.index) {
                map.set(key, { record: { ...record }, index });
            }
        });
        return Array.from(map.values())
            .sort((a, b) => a.index - b.index)
            .map(({ record }) => {
                const holder = holderFromRecord(record, context);
                return {
                    ...record,
                    mbNo: String(record.mbNo || '').trim(),
                    holderUserId: holder.userId,
                    holderName: holder.name,
                    holderType: holder.type,
                    holderOffice: holder.office
                };
            });
    }

    async function readState(legacyRecords) {
        if (typeof global.owGetJSON !== 'function' || typeof global.owSetJSON !== 'function') {
            throw new Error('M.B. सुरक्षित साठवण सुविधा उपलब्ध नाही. कृपया पेज रिफ्रेश करा.');
        }
        let stored = null;
        try { stored = await global.owGetJSON(LEDGER_KEY, null); } catch (_) { stored = null; }
        if (stored && stored.version === VERSION && Array.isArray(stored.records) && Array.isArray(stored.history)) {
            const state = { version: VERSION, records: stored.records, history: stored.history };
            await syncLegacyMirrors(state);
            return state;
        }

        const originals = Array.isArray(legacyRecords) ? legacyRecords.slice() :
            (await global.owGetJSON('mb_records', []));
        const safeOriginals = Array.isArray(originals) ? originals : [];
        const existingHistory = await global.owGetJSON(LEGACY_HISTORY_KEY, []);
        const history = Array.isArray(existingHistory) ? existingHistory.slice() : [];
        const oldHistory = makeLegacyHistory(safeOriginals);
        const allHistory = history.concat(oldHistory).filter((entry, index, arr) =>
            arr.findIndex(other => other && other.id === entry.id) === index
        );
        const context = getContext();
        const records = uniqueByMbNumber(safeOriginals, context);

        const existingBackup = await global.owGetJSON(BACKUP_KEY, null);
        if (!Array.isArray(existingBackup)) {
            await global.owSetJSON(BACKUP_KEY, safeOriginals);
        }

        const state = { version: VERSION, records, history: allHistory };
        await global.owSetJSON(LEDGER_KEY, state);
        await syncLegacyMirrors(state);
        return state;
    }

    async function syncLegacyMirrors(state) {
        try { await global.owSetJSON('mb_records', state.records); }
        catch (error) { console.warn('M.B. legacy master mirror sync failed:', error); }
        try { await global.owSetJSON(LEGACY_HISTORY_KEY, state.history); }
        catch (error) { console.warn('M.B. history mirror sync failed:', error); }
    }

    async function persistState(records, history) {
        const state = {
            version: VERSION,
            records: Array.isArray(records) ? records : [],
            history: Array.isArray(history) ? history : []
        };
        await global.owSetJSON(LEDGER_KEY, state);
        await syncLegacyMirrors(state);
        return state;
    }

    async function saveState(records, history) {
        return withLedgerWriteLock(() => persistState(records, history));
    }

    function createHistory(record, fromHolder, toHolder, date, action, actor) {
        const mbNo = String(record.mbNo || '').trim();
        const fromName = fromHolder && (fromHolder.name || fromHolder.userId) || 'ताबेदार नोंदलेला नाही';
        const toName = toHolder && (toHolder.name || toHolder.userId) || 'ताबेदार नोंदलेला नाही';
        return {
            id: `tx-${mbNo}-${date}-${Math.random().toString(36).slice(2, 10)}`,
            mbNo,
            size: record.size || '',
            date: date || '',
            action: action || 'हस्तांतरण',
            fromName,
            fromType: fromHolder && fromHolder.type || '',
            toName,
            toType: toHolder && toHolder.type || '',
            actorUserId: actor && actor.userId || '',
            actorName: actor && actor.name || ''
        };
    }

    async function transferMany(mbNumbers, targetType, targetName, date) {
        return withLedgerWriteLock(async () => {
        const requested = Array.from(new Set((mbNumbers || []).map(value => String(value || '').trim()).filter(Boolean)));
        if (!requested.length) throw new Error('कृपया किमान एक M.B. निवडा.');
        if (!['JE', 'Office'].includes(targetType) || !String(targetName || '').trim()) throw new Error('कृपया योग्य कर्मचारी किंवा कार्यालय निवडा.');
        if (!date) throw new Error('कृपया दिनांक निवडा.');

        const state = await readState();
        const context = getContext();
        if (!context.userId) throw new Error('कृपया पुन्हा लॉगिन करून व्यवहार करा.');
        const nextRecords = state.records.slice();
        const nextHistory = state.history.slice();
        for (const mbNo of requested) {
            const index = nextRecords.findIndex(record => norm(record.mbNo) === norm(mbNo));
            if (index < 0) throw new Error(`M.B. क्रमांक ${mbNo} नोंदीत सापडत नाही.`);
            const record = nextRecords[index];
            if (!context.isAdmin && !isCurrentHolder(record)) {
                throw new Error(`M.B. क्रमांक ${mbNo} सध्या तुमच्या ताब्यात नाही. व्यवहार रद्द केला.`);
            }
            const fromHolder = holderFromRecord(record, context);
            const toHolder = makeHolder(targetType, targetName);
            if (norm(fromHolder.name) === norm(toHolder.name) && fromHolder.type === toHolder.type) {
                throw new Error(`M.B. क्रमांक ${mbNo} आधीपासून याच ताबेदाराकडे आहे.`);
            }
            nextRecords[index] = {
                ...record,
                type: 'दिली',
                detail: String(targetName).trim(),
                sourceType: targetType,
                date,
                holderUserId: toHolder.userId,
                holderName: toHolder.name,
                holderType: toHolder.type,
                holderOffice: toHolder.office
            };
            nextHistory.push(createHistory(record, fromHolder, toHolder, date, 'हस्तांतरण', context));
        }
        return persistState(nextRecords, nextHistory);
        });
    }

    async function receiveOne(mbNo, sourceType, sourceName, date) {
        return withLedgerWriteLock(async () => {
        if (!String(mbNo || '').trim()) throw new Error('कृपया M.B. क्रमांक निवडा.');
        if (!date) throw new Error('कृपया व्यवहाराचा दिनांक निवडा.');
        if (!String(sourceType || '').trim() || !String(sourceName || '').trim()) throw new Error('कृपया M.B. कोणाकडून मिळाली ते निवडा.');
        const state = await readState();
        const context = getContext();
        if (!context.userId) throw new Error('कृपया पुन्हा लॉगिन करून व्यवहार करा.');
        const index = state.records.findIndex(record => norm(record.mbNo) === norm(mbNo));
        if (index < 0) throw new Error('हा M.B. क्रमांक मुख्य नोंदीत सापडत नाही.');
        const current = state.records[index];
        const actualHolder = holderFromRecord(current, context);
        if (!context.isAdmin && isCurrentHolder(current)) {
            throw new Error('ही M.B. आधीपासून तुमच्याच ताब्यात आहे.');
        }
        if (!context.isAdmin) {
            const sourceMatches = norm(actualHolder.name) === norm(sourceName) ||
                norm(actualHolder.userId) === norm(sourceName) ||
                (actualHolder.type === 'Office' && norm(actualHolder.office) === norm(sourceName));
            if (!sourceMatches) throw new Error('निवडलेला देणारा सध्याचा ताबेदार नाही. कृपया ताबेदार तपासून पुन्हा प्रयत्न करा.');
        }
        const fromHolder = { userId: actualHolder.userId || '', name: String(sourceName || actualHolder.name || ''), type: String(sourceType || actualHolder.type || '') };
        const toHolder = { userId: context.userId, name: context.name, type: 'user', office: context.office };
        const nextRecords = state.records.slice();
        nextRecords[index] = {
            ...current,
            type: 'मिळाली',
            detail: String(sourceName || ''),
            sourceType: String(sourceType || ''),
            date,
            holderUserId: toHolder.userId,
            holderName: toHolder.name,
            holderType: toHolder.type,
            holderOffice: toHolder.office
        };
        const nextHistory = state.history.concat([createHistory(current, fromHolder, toHolder, date, 'प्राप्ती', context)]);
        return persistState(nextRecords, nextHistory);
        });
    }

    function getHistoryFor(mbNo, history) {
        return (Array.isArray(history) ? history : []).filter(item => norm(item.mbNo) === norm(mbNo));
    }

    function populateTransferOfficeOptions() {
        const select = document.getElementById('transferOfficeName');
        if (!select) return;
        const records = Array.isArray(global.mbRecords) ? global.mbRecords : [];
        const history = Array.isArray(global.mbHistory) ? global.mbHistory : [];
        const names = new Set();
        records.forEach(record => {
            if (record && record.sourceType === 'Office' && record.detail) names.add(String(record.detail).trim());
            if (record && record.holderType === 'Office' && record.holderName) names.add(String(record.holderName).trim());
        });
        history.forEach(item => {
            if (item && item.fromType === 'Office' && item.fromName) names.add(String(item.fromName).trim());
            if (item && item.toType === 'Office' && item.toName) names.add(String(item.toName).trim());
        });
        const context = getContext();
        Object.values(context.users || {}).forEach(user => {
            const office = user && (user.office || user.officeName || user.department);
            if (office) names.add(String(office).trim());
        });
        const current = select.value;
        const sorted = Array.from(names).filter(Boolean).sort((a, b) => a.localeCompare(b, 'mr'));
        select.innerHTML = '<option value="">-- संबंधित पूर्वीचे कार्यालय निवडा --</option>' +
            sorted.map(name => {
                const safe = String(name).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
                return `<option value="${safe}">${safe}</option>`;
            }).join('');
        if (sorted.includes(current)) select.value = current;
    }

    global.MBLedger = {
        loadState: readState,
        saveState,
        transferMany,
        receiveOne,
        isAdmin,
        isCurrentHolder,
        canSelect,
        holderFromRecord,
        holderLabel,
        getHistoryFor,
        populateTransferOfficeOptions,
        getContext
    };
    global.populateTransferOfficeOptions = populateTransferOfficeOptions;
})(window);
