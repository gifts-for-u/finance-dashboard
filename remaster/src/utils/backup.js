import { validateAmount, validateBudgetAmount } from './validators';

export const BACKUP_SCHEMA_VERSION = 1;

const MONTH_KEY_REGEX = /^\d{4}-(0[1-9]|1[0-2])$/;

/**
 * Konversi nilai tanggal (Firestore Timestamp, Date, number, atau string) ke epoch milliseconds.
 *
 * @param {*} dateField
 * @param {number} [fallbackMs=Date.now()]
 * @returns {number}
 */
export function toEpochMs(dateField, fallbackMs = Date.now()) {
  if (typeof dateField === 'number' && Number.isFinite(dateField)) {
    return dateField;
  }
  if (dateField && typeof dateField.toMillis === 'function') {
    const ms = dateField.toMillis();
    return Number.isFinite(ms) ? ms : fallbackMs;
  }
  if (dateField && typeof dateField.toDate === 'function') {
    const ms = dateField.toDate().getTime();
    return Number.isFinite(ms) ? ms : fallbackMs;
  }
  if (dateField instanceof Date) {
    const ms = dateField.getTime();
    return Number.isFinite(ms) ? ms : fallbackMs;
  }
  if (typeof dateField === 'string' && dateField.trim()) {
    const ms = new Date(dateField).getTime();
    return Number.isFinite(ms) ? ms : fallbackMs;
  }
  return fallbackMs;
}

/**
 * Validasi format monthKey "YYYY-MM".
 *
 * @param {string} monthKey
 */
export function validateMonthKey(monthKey) {
  if (typeof monthKey !== 'string' || !MONTH_KEY_REGEX.test(monthKey)) {
    throw new Error(`Format monthKey "${monthKey}" tidak valid (harus YYYY-MM).`);
  }
}

/**
 * Membangun BackupPayload v1 yang kompatibel dengan aplikasi mobile (BackupPayload.kt).
 *
 * @param {object} params
 * @param {Array} params.categories - Daftar kategori dari Firestore
 * @param {Array<{ id: string, data: object }>} params.monthDocs - Dokumen bulan dari Firestore
 * @param {number} [params.nowMs=Date.now()]
 * @returns {object} BackupPayload v1
 */
export function buildBackupPayload({ categories = [], monthDocs = [], nowMs = Date.now() }) {
  const mappedCategories = categories
    .filter(Boolean)
    .map((cat) => ({
      id: String(cat.id),
      name: String(cat.name || ''),
      colorHex: String(cat.color || '#94A3B8'),
      iconName: String(cat.icon || 'Tag'),
      isDefault: Boolean(cat.isDefault),
      updatedAtEpochMs: nowMs,
      isDeleted: false,
    }));

  const incomes = [];
  const expenses = [];
  const budgets = [];

  for (const monthDoc of monthDocs) {
    if (!monthDoc?.id || !monthDoc?.data) continue;
    const monthKey = monthDoc.id;
    const data = monthDoc.data;

    for (const inc of data.incomes || []) {
      if (!inc) continue;
      incomes.push({
        id: String(inc.id || ''),
        source: String(inc.source || inc.description || 'Pemasukan'),
        description: String(inc.description || ''),
        amount: Math.round(Number(inc.amount || 0)),
        dateEpochMs: toEpochMs(inc.date, nowMs),
        monthKey,
        updatedAtEpochMs: nowMs,
        isDeleted: false,
      });
    }

    for (const exp of data.expenses || []) {
      if (!exp) continue;
      expenses.push({
        id: String(exp.id || ''),
        categoryId: String(exp.category || ''),
        description: String(exp.description || ''),
        amount: Math.round(Number(exp.amount || 0)),
        dateEpochMs: toEpochMs(exp.date, nowMs),
        monthKey,
        status: String(exp.status || 'done'),
        isRecurring: Boolean(exp.isRecurring),
        updatedAtEpochMs: nowMs,
        isDeleted: false,
      });
    }

    if (data.budgets && typeof data.budgets === 'object') {
      for (const [categoryId, limitAmount] of Object.entries(data.budgets)) {
        const numLimit = Math.round(Number(limitAmount || 0));
        if (numLimit > 0) {
          budgets.push({
            categoryId: String(categoryId),
            monthKey,
            limitAmount: numLimit,
            updatedAtEpochMs: nowMs,
          });
        }
      }
    }
  }

  return {
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAtEpochMs: nowMs,
    categories: mappedCategories,
    incomes,
    expenses,
    budgets,
  };
}

/**
 * Parse dan validasi string JSON backup sesuai aturan JsonBackupManager.kt di mobile.
 *
 * @param {string} rawJson
 * @returns {object} Validated BackupPayload
 */
export function parseAndValidateBackup(rawJson) {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    throw new Error('File backup JSON kosong.');
  }

  let parsed;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new Error('Format file bukan JSON yang valid.');
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('Struktur backup JSON tidak valid.');
  }

  if (parsed.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    throw new Error(`Versi skema backup (${parsed.schemaVersion}) tidak didukung.`);
  }

  if (typeof parsed.exportedAtEpochMs !== 'number' || !Number.isFinite(parsed.exportedAtEpochMs)) {
    throw new Error('Field exportedAtEpochMs tidak valid.');
  }

  const categories = Array.isArray(parsed.categories) ? parsed.categories : [];
  const incomes = Array.isArray(parsed.incomes) ? parsed.incomes : [];
  const expenses = Array.isArray(parsed.expenses) ? parsed.expenses : [];
  const budgets = Array.isArray(parsed.budgets) ? parsed.budgets : [];

  for (const cat of categories) {
    if (!cat || typeof cat.id !== 'string' || !cat.id.trim()) {
      throw new Error('ID kategori tidak boleh kosong.');
    }
    if (!cat.isDeleted && (typeof cat.name !== 'string' || !cat.name.trim())) {
      throw new Error('Nama kategori tidak boleh kosong.');
    }
  }

  for (const inc of incomes) {
    if (!inc || typeof inc.id !== 'string' || !inc.id.trim()) {
      throw new Error('ID pemasukan tidak boleh kosong.');
    }
    validateMonthKey(inc.monthKey);
    if (!inc.isDeleted) {
      if (typeof inc.source !== 'string' || !inc.source.trim()) {
        throw new Error('Sumber pemasukan tidak boleh kosong.');
      }
      validateAmount(inc.amount);
    }
  }

  for (const exp of expenses) {
    if (!exp || typeof exp.id !== 'string' || !exp.id.trim()) {
      throw new Error('ID pengeluaran tidak boleh kosong.');
    }
    if (typeof exp.categoryId !== 'string' || !exp.categoryId.trim()) {
      throw new Error('categoryId pengeluaran tidak boleh kosong.');
    }
    validateMonthKey(exp.monthKey);
    if (!exp.isDeleted) {
      validateAmount(exp.amount);
    }
  }

  for (const budget of budgets) {
    if (!budget || typeof budget.categoryId !== 'string' || !budget.categoryId.trim()) {
      throw new Error('categoryId budget tidak boleh kosong.');
    }
    validateMonthKey(budget.monthKey);
    validateBudgetAmount(budget.limitAmount);
  }

  return {
    schemaVersion: parsed.schemaVersion,
    exportedAtEpochMs: parsed.exportedAtEpochMs,
    categories,
    incomes,
    expenses,
    budgets,
  };
}

function toFirestoreCategory(cat) {
  return {
    id: String(cat.id).trim(),
    name: String(cat.name || '').trim().slice(0, 50),
    color: String(cat.colorHex || '#94A3B8'),
    icon: String(cat.iconName || 'Tag'),
    isDefault: Boolean(cat.isDefault),
  };
}

function toFirestoreIncome(inc) {
  return {
    id: String(inc.id).trim(),
    source: String(inc.source || 'Pemasukan').trim().slice(0, 100),
    description: String(inc.description || '').trim().slice(0, 255),
    amount: Number(inc.amount),
    dateEpochMs: Number.isFinite(inc.dateEpochMs) ? inc.dateEpochMs : Date.now(),
  };
}

function toFirestoreExpense(exp) {
  const statusLower = String(exp.status || 'done').toLowerCase();
  const normalizedStatus = statusLower === 'planned' || statusLower === 'pending' || statusLower === 'unpaid'
    ? 'planned'
    : 'done';
  return {
    id: String(exp.id).trim(),
    category: String(exp.categoryId).trim(),
    description: String(exp.description || '').trim().slice(0, 255),
    amount: Number(exp.amount),
    dateEpochMs: Number.isFinite(exp.dateEpochMs) ? exp.dateEpochMs : Date.now(),
    status: normalizedStatus,
    isRecurring: Boolean(exp.isRecurring),
  };
}

/**
 * Menyiapkan payload Firestore untuk mode MERGE atau REPLACE,
 * memastikan seluruh field mematuhi whitelist di firestore.rules.
 *
 * @param {object} params
 * @param {object} params.payload - Validated BackupPayload
 * @param {Array} [params.existingCategories=[]]
 * @param {Record<string, object>} [params.existingMonthsMap={}]
 * @param {'MERGE'|'REPLACE'} params.mode
 * @returns {{ categories: Array, monthsByKey: Record<string, { incomes: Array, expenses: Array, budgets: Record<string, number> }> }}
 */
export function prepareFirestoreRestore({
  payload,
  existingCategories = [],
  existingMonthsMap = {},
  mode,
}) {
  if (mode !== 'MERGE' && mode !== 'REPLACE') {
    throw new Error(`Mode import tidak dikenal: ${mode}`);
  }

  // 1. Categories
  const categoryMap = new Map();
  if (mode === 'MERGE') {
    for (const cat of existingCategories) {
      if (cat?.id) {
        categoryMap.set(cat.id, {
          id: String(cat.id),
          name: String(cat.name || ''),
          color: String(cat.color || '#94A3B8'),
          icon: String(cat.icon || 'Tag'),
          isDefault: Boolean(cat.isDefault),
        });
      }
    }
  }
  for (const cat of payload.categories || []) {
    if (cat.isDeleted) {
      categoryMap.delete(cat.id);
    } else {
      categoryMap.set(cat.id, toFirestoreCategory(cat));
    }
  }
  const finalCategories = Array.from(categoryMap.values()).slice(0, 200);

  // 2. Months
  const monthsByKey = {};
  const ensureMonth = (key) => {
    if (!monthsByKey[key]) {
      monthsByKey[key] = { incomes: [], expenses: [], budgets: {} };
    }
    return monthsByKey[key];
  };

  if (mode === 'REPLACE') {
    // Reset existing months yang mungkin tidak ada di backup (karena firestore.rules tidak memakai deleteDoc)
    for (const key of Object.keys(existingMonthsMap)) {
      ensureMonth(key);
    }
  } else {
    // MERGE: mulai dari data existing
    for (const [key, data] of Object.entries(existingMonthsMap)) {
      monthsByKey[key] = {
        incomes: Array.isArray(data?.incomes)
          ? data.incomes.filter(Boolean).map((inc) => ({
              id: String(inc.id),
              source: String(inc.source || ''),
              description: String(inc.description || ''),
              amount: Number(inc.amount || 0),
              dateEpochMs: toEpochMs(inc.date),
            }))
          : [],
        expenses: Array.isArray(data?.expenses)
          ? data.expenses.filter(Boolean).map((exp) => ({
              id: String(exp.id),
              category: String(exp.category || ''),
              description: String(exp.description || ''),
              amount: Number(exp.amount || 0),
              dateEpochMs: toEpochMs(exp.date),
              status: String(exp.status || 'done'),
              isRecurring: Boolean(exp.isRecurring),
            }))
          : [],
        budgets: data?.budgets && typeof data.budgets === 'object' ? { ...data.budgets } : {},
      };
    }
  }

  // Apply incoming incomes
  for (const inc of payload.incomes || []) {
    const month = ensureMonth(inc.monthKey);
    const idx = month.incomes.findIndex((item) => item.id === inc.id);
    if (inc.isDeleted) {
      if (idx !== -1) month.incomes.splice(idx, 1);
    } else {
      const mapped = toFirestoreIncome(inc);
      if (idx !== -1) month.incomes[idx] = mapped;
      else month.incomes.push(mapped);
    }
  }

  // Apply incoming expenses
  for (const exp of payload.expenses || []) {
    const month = ensureMonth(exp.monthKey);
    const idx = month.expenses.findIndex((item) => item.id === exp.id);
    if (exp.isDeleted) {
      if (idx !== -1) month.expenses.splice(idx, 1);
    } else {
      const mapped = toFirestoreExpense(exp);
      if (idx !== -1) month.expenses[idx] = mapped;
      else month.expenses.push(mapped);
    }
  }

  // Apply incoming budgets
  for (const budget of payload.budgets || []) {
    const month = ensureMonth(budget.monthKey);
    const limit = Number(budget.limitAmount || 0);
    if (limit <= 0) {
      delete month.budgets[budget.categoryId];
    } else {
      month.budgets[budget.categoryId] = limit;
    }
  }

  return {
    categories: finalCategories,
    monthsByKey,
  };
}
