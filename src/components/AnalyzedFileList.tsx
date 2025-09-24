import { AnalyzedFile } from '../types';

type AnalyzedFileListProps = {
  files: AnalyzedFile[];
  onRemove?: (name: string) => void;
};

export function AnalyzedFileList({ files, onRemove }: AnalyzedFileListProps) {
  if (!files.length) {
    return (
      <div className="rounded-lg border border-slate-200 bg-slate-100 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        No files analysed yet. Drop files to begin.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {files.map((file) => {
        const handleRemove = onRemove ? () => onRemove(file.name) : undefined;

        return (
          <article
            key={file.name}
            className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm transition dark:border-slate-800 dark:bg-slate-900/60"
          >
            <header className="mb-2 flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{file.name}</p>
                <p className="text-xs capitalize text-slate-500 dark:text-slate-400">{file.language}</p>
              </div>
              {handleRemove ? (
                <button
                  type="button"
                  onClick={handleRemove}
                  className="text-xs font-medium text-slate-500 transition hover:text-red-500 dark:text-slate-400 dark:hover:text-red-400"
                >
                  Remove
                </button>
              ) : null}
            </header>
            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{file.summary}</p>
            {file.exports.length ? (
              <p className="mt-2 text-xs text-brand-600 dark:text-brand-500">
                Exports: {file.exports.join(', ')}
              </p>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
