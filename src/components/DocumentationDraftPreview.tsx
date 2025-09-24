import { useState } from 'react';

type DocumentationDraftPreviewProps = {
  targetPath: string;
  content: string;
  onClear?: () => void;
};

type FileSystemSaveWindow = Window &
  typeof globalThis & {
    showSaveFilePicker?: (options?: SaveFilePickerOptions) => Promise<FileSystemFileHandle>;
  };

type FileSystemFileHandle = {
  createWritable: () => Promise<FileSystemWritableFileStream>;
};

type FileSystemWritableFileStream = {
  write: (data: string | Blob) => Promise<void>;
  close: () => Promise<void>;
};

type SaveFilePickerOptions = {
  suggestedName?: string;
  types?: Array<FilePickerAcceptType>;
};

type FilePickerAcceptType = {
  description?: string;
  accept: Record<string, string[]>;
};

export function DocumentationDraftPreview({ targetPath, content, onClear }: DocumentationDraftPreviewProps) {
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(content);
      setStatusMessage('Copied draft to clipboard. Paste it into ' + targetPath + '.');
    } catch (error) {
      console.error(error);
      setStatusMessage('Failed to copy to clipboard.');
    }
  }

  async function handleSave() {
    setIsSaving(true);
    setStatusMessage(null);

    const fsWindow = window as FileSystemSaveWindow;

    try {
      if (typeof fsWindow.showSaveFilePicker === 'function') {
        const handle = await fsWindow.showSaveFilePicker({
          suggestedName: targetPath,
          types: [
            {
              description: 'Markdown',
              accept: {
                'text/markdown': ['.md'],
                'text/plain': ['.md', '.markdown', '.txt']
              }
            }
          ]
        });
        const writable = await handle.createWritable();
        await writable.write(content);
        await writable.close();
        setStatusMessage('Saved draft. Review and commit the changes in ' + targetPath + '.');
      } else {
        const blob = new Blob([content], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = targetPath.replace(/\s+/g, '-');
        document.body.appendChild(anchor);
        anchor.click();
        document.body.removeChild(anchor);
        URL.revokeObjectURL(url);
        setStatusMessage('Downloaded markdown file. Move it to ' + targetPath + ' and commit it.');
      }
    } catch (error) {
      if ((error as Error)?.name === 'AbortError') {
        setStatusMessage('Save cancelled.');
      } else {
        console.error(error);
        setStatusMessage('Failed to save file. Check console for details.');
      }
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <header className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">Documentation draft ready</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">Target: {targetPath}</p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={handleCopy}
            className="rounded-md border border-slate-300 px-2.5 py-1 font-semibold text-slate-600 transition hover:border-brand-500 hover:text-brand-600 dark:border-slate-700 dark:text-slate-300 dark:hover:text-brand-400"
          >
            Copy
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="rounded-md bg-brand-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:bg-slate-400 dark:disabled:bg-slate-700"
          >
            {isSaving ? 'Saving…' : 'Save to file'}
          </button>
          {onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded-md border border-slate-300 px-2 py-1 text-xs font-semibold text-slate-500 transition hover:border-red-400 hover:text-red-500 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-500 dark:hover:text-red-400"
            >
              Clear
            </button>
          ) : null}
        </div>
      </header>
      <div className="space-y-1">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Review the generated markdown below. Saving will download the file (or let you choose a location) so you can commit it to your repository.
        </p>
        <div className="max-h-96 overflow-auto rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
          <pre className="whitespace-pre-wrap">{content}</pre>
        </div>
      </div>
      {statusMessage ? (
        <p className="text-xs text-slate-600 dark:text-slate-400">{statusMessage}</p>
      ) : null}
    </div>
  );
}
