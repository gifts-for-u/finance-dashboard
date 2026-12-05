import { describe, it, expect } from 'vitest';
import {
  BACKUP_SCHEMA_VERSION,
  buildBackupPayload,
  parseAndValidateBackup,
  prepareFirestoreRestore,
} from './backup';

describe('backup utils (mobile BackupPayload v1 sync)', () => {
  it('builds BackupPayload v1 matching mobile schema', () => {
    const nowMs = 1733370000000;
    const payload = buildBackupPayload({
      nowMs,
      categories: [
        { id: 'dapur', name: 'Dapur', color: '#FF647C', icon: 'ShoppingBag', isDefault: true },
      ],
      monthDocs: [
        {
          id: '2026-12',
          data: {
            incomes: [
              { id: 'inc-1', source: 'Gaji', description: 'Bulan Des', amount: 5000000, date: new Date(nowMs) },
            ],
            expenses: [
              {
                id: 'exp-1',
                category: 'dapur',
                description: 'Belanja',
                amount: 150000,
                date: { toMillis: () => nowMs },
                status: 'done',
                isRecurring: false,
              },
            ],
            budgets: { dapur: 1000000, kosong: 0 },
          },
        },
      ],
    });

    expect(payload).toEqual({
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAtEpochMs: nowMs,
      categories: [
        {
          id: 'dapur',
          name: 'Dapur',
          colorHex: '#FF647C',
          iconName: 'ShoppingBag',
          isDefault: true,
          updatedAtEpochMs: nowMs,
          isDeleted: false,
        },
      ],
      incomes: [
        {
          id: 'inc-1',
          source: 'Gaji',
          description: 'Bulan Des',
          amount: 5000000,
          dateEpochMs: nowMs,
          monthKey: '2026-12',
          updatedAtEpochMs: nowMs,
          isDeleted: false,
        },
      ],
      expenses: [
        {
          id: 'exp-1',
          categoryId: 'dapur',
          description: 'Belanja',
          amount: 150000,
          dateEpochMs: nowMs,
          monthKey: '2026-12',
          status: 'done',
          isRecurring: false,
          updatedAtEpochMs: nowMs,
          isDeleted: false,
        },
      ],
      budgets: [
        {
          categoryId: 'dapur',
          monthKey: '2026-12',
          limitAmount: 1000000,
          updatedAtEpochMs: nowMs,
        },
      ],
    });
  });

  it('rejects empty, invalid JSON, unsupported schemaVersion, and invalid monthKey', () => {
    expect(() => parseAndValidateBackup('')).toThrow();
    expect(() => parseAndValidateBackup('{bad json')).toThrow();
    expect(() =>
      parseAndValidateBackup(JSON.stringify({ schemaVersion: 99, exportedAtEpochMs: 123 }))
    ).toThrow(/Versi skema/);
    expect(() =>
      parseAndValidateBackup(
        JSON.stringify({
          schemaVersion: 1,
          exportedAtEpochMs: 123,
          incomes: [{ id: '1', source: 'Gaji', amount: 1000, monthKey: '2026-13', dateEpochMs: 123 }],
        })
      )
    ).toThrow(/monthKey/);
  });

  it('prepares MERGE restore and respects isDeleted flags from mobile', () => {
    const payload = parseAndValidateBackup(
      JSON.stringify({
        schemaVersion: 1,
        exportedAtEpochMs: 1733370000000,
        categories: [
          { id: 'cat-new', name: 'Hobi', colorHex: '#123456', iconName: 'Tag', isDefault: false, updatedAtEpochMs: 1, isDeleted: false },
          { id: 'cat-old', name: 'Old', colorHex: '#000000', iconName: 'Tag', isDefault: false, updatedAtEpochMs: 1, isDeleted: true },
        ],
        incomes: [
          { id: 'inc-2', source: 'Bonus', description: '', amount: 500000, dateEpochMs: 1733370000000, monthKey: '2026-12', updatedAtEpochMs: 1, isDeleted: false },
        ],
        expenses: [
          { id: 'exp-1', categoryId: 'dapur', description: 'Deleted', amount: 1000, dateEpochMs: 1733370000000, monthKey: '2026-12', status: 'done', isRecurring: false, updatedAtEpochMs: 1, isDeleted: true },
        ],
        budgets: [
          { categoryId: 'cat-new', monthKey: '2026-12', limitAmount: 250000, updatedAtEpochMs: 1 },
        ],
      })
    );

    const result = prepareFirestoreRestore({
      payload,
      mode: 'MERGE',
      existingCategories: [
        { id: 'dapur', name: 'Dapur', color: '#FF647C', icon: 'ShoppingBag', isDefault: true },
        { id: 'cat-old', name: 'Old', color: '#000000', icon: 'Tag', isDefault: false },
      ],
      existingMonthsMap: {
        '2026-12': {
          incomes: [{ id: 'inc-1', source: 'Gaji', description: '', amount: 5000000, date: 1733370000000 }],
          expenses: [{ id: 'exp-1', category: 'dapur', description: 'Belanja', amount: 10000, date: 1733370000000, status: 'done', isRecurring: false }],
          budgets: { dapur: 1000000 },
        },
      },
    });

    expect(result.categories.map((c) => c.id)).toEqual(['dapur', 'cat-new']);
    expect(result.monthsByKey['2026-12'].incomes.map((i) => i.id)).toEqual(['inc-1', 'inc-2']);
    expect(result.monthsByKey['2026-12'].expenses).toEqual([]);
    expect(result.monthsByKey['2026-12'].budgets).toEqual({
      dapur: 1000000,
      'cat-new': 250000,
    });
  });

  it('prepares REPLACE restore and clears months not present in backup', () => {
    const payload = parseAndValidateBackup(
      JSON.stringify({
        schemaVersion: 1,
        exportedAtEpochMs: 1733370000000,
        categories: [
          { id: 'dapur', name: 'Dapur', colorHex: '#FF647C', iconName: 'ShoppingBag', isDefault: true, updatedAtEpochMs: 1, isDeleted: false },
        ],
        incomes: [],
        expenses: [],
        budgets: [],
      })
    );

    const result = prepareFirestoreRestore({
      payload,
      mode: 'REPLACE',
      existingCategories: [
        { id: 'extra', name: 'Extra', color: '#111111', icon: 'Tag', isDefault: false },
      ],
      existingMonthsMap: {
        '2026-11': {
          incomes: [{ id: 'inc-old', source: 'Old', description: '', amount: 1000, date: 1733370000000 }],
          expenses: [],
          budgets: { extra: 50000 },
        },
      },
    });

    expect(result.categories.map((c) => c.id)).toEqual(['dapur']);
    expect(result.monthsByKey['2026-11']).toEqual({
      incomes: [],
      expenses: [],
      budgets: {},
    });
  });
});
