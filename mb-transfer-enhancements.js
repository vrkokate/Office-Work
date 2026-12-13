
/* M.B. transfer helpers — previous department-office names */
function populateTransferOfficeOptions() {
    const select = document.getElementById('transferOfficeName');
    if (!select) return;

    const jeNames = new Set(
        (window.jeRecords || [])
            .map(j => String(j.name || '').trim())
            .filter(Boolean)
    );

    const names = new Set();

    (window.mbRecords || []).forEach(rec => {
        const name = String(rec.detail || '').trim();

        if (!name ||
            rec.sourceType === 'JE' ||
            rec.sourceType === 'Bhandarpal') return;

        if (
            rec.sourceType === 'Office' ||
            (!rec.sourceType &&
             !jeNames.has(name) &&
             name !== 'भांडारपाल')
        ) {
            names.add(name);
        }
    });

    const escapeHtml = value =>
        String(value).replace(/[&<>\"']/g, ch => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '\"': '&quot;',
            "'": '&#39;'
        }[ch]));

    const current = select.value;

    select.innerHTML =
        '<option value="">-- संबंधित पूर्वीचे कार्यालय निवडा --</option>' +
        Array.from(names)
            .sort((a, b) => a.localeCompare(b, 'mr'))
            .map(name =>
                `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`
            )
            .join('');

    if (Array.from(select.options)
        .some(option => option.value === current)) {
        select.value = current;
    }
}
