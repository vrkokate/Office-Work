// Med. Bill v80 – shared metadata and defaults.
export const MED_BILL_VERSION = 'v80';
export const MED_BILL_STORAGE_KEY = 'ow_med_bill_proposals_v1';
export const MED_BILL_RECORDS_KEY = 'ow_med_bill_records_v1';
export const MED_BILL_DATE_FORMAT = 'DD/MM/YYYY';
export const MED_BILL_DEFAULTS = Object.freeze({ basic: {}, family: [], formD: [], medicine: [], nonpay: [], stay: [], certs: {} });
export const MED_BILL_TABS = Object.freeze([
  { id: 'data', label: 'Data' }, { id: 'family', label: 'कुटुंब' },
  { id: 'formD', label: 'Form D' }, { id: 'medicine', label: 'औषधे' },
  { id: 'nonpay', label: 'ना-देय औषधे' }, { id: 'stay', label: 'वास्तव्य' },
  { id: 'certs', label: 'प्रमाणपत्रे' }, { id: 'totals', label: 'परिगणना' }
]);
