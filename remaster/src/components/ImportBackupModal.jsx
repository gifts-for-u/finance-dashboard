import React from 'react';
import Modal from './Modal';
import { extractDate } from '../utils/dates';
import { Upload, AlertTriangle } from 'lucide-react';

const ImportBackupModal = ({
  isOpen,
  payload,
  isImporting,
  onConfirmImport,
  onClose,
}) => {
  if (!payload) return null;

  const activeCategories = (payload.categories || []).filter((c) => !c.isDeleted).length;
  const activeIncomes = (payload.incomes || []).filter((i) => !i.isDeleted).length;
  const activeExpenses = (payload.expenses || []).filter((e) => !e.isDeleted).length;
  const budgetCount = (payload.budgets || []).length;
  const exportedDateLabel = extractDate(payload.exportedAtEpochMs);

  return (
    <Modal isOpen={isOpen} onClose={isImporting ? () => {} : onClose} title="Restore Backup JSON">
      <div className="space-y-5">
        <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Backup dibuat pada <span className="font-semibold text-slate-700 dark:text-slate-200">{exportedDateLabel}</span>
          </p>
          <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
            Isi data: <span className="font-bold">{activeCategories}</span> kategori,{' '}
            <span className="font-bold">{activeIncomes}</span> pemasukan,{' '}
            <span className="font-bold">{activeExpenses}</span> pengeluaran, dan{' '}
            <span className="font-bold">{budgetCount}</span> budget.
          </p>
        </div>

        <div className="flex items-start gap-2.5 text-xs text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-xl p-3">
          <AlertTriangle size={16} className="shrink-0 mt-0.5" aria-hidden="true" />
          <span>
            Pilih <strong>Gabungkan</strong> untuk menambah/memperbarui data tanpa menghapus data lama, atau{' '}
            <strong>Ganti Semua Data</strong> untuk menimpa seluruh data saat ini.
          </span>
        </div>

        <div className="flex flex-col gap-2.5 pt-1">
          <button
            type="button"
            disabled={isImporting}
            onClick={() => onConfirmImport('MERGE')}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary text-primary-foreground font-semibold text-sm shadow-md shadow-primary/20 hover:opacity-95 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <Upload size={16} aria-hidden="true" />
            {isImporting ? 'Memproses...' : 'Gabungkan (Merge)'}
          </button>

          <button
            type="button"
            disabled={isImporting}
            onClick={() => onConfirmImport('REPLACE')}
            className="w-full px-4 py-3 rounded-xl bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-800/50 text-red-600 dark:text-red-400 font-semibold text-sm hover:bg-red-100 dark:hover:bg-red-900/30 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
          >
            Ganti Semua Data (Replace All)
          </button>

          <button
            type="button"
            disabled={isImporting}
            onClick={onClose}
            className="w-full px-4 py-2.5 rounded-xl text-sm font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-60"
          >
            Batal
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ImportBackupModal;
