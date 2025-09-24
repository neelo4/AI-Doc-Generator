import { useCallback, useRef, useState } from 'react';

type FileUploaderProps = {
  onFiles: (files: FileList) => void;
};

export function FileUploader({ onFiles }: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFiles = useCallback(
    (files: FileList | null) => {
      if (!files || !files.length) return;
      onFiles(files);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    },
    [onFiles]
  );

  function onDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
    handleFiles(event.dataTransfer.files);
  }

  function onDragOver(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(true);
  }

  function onDragLeave(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setIsDragging(false);
  }

  return (
    <div className="space-y-3">
      <div
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        className={[
          'flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed bg-slate-50 text-slate-600 transition-colors dark:bg-slate-900/40 dark:text-slate-200',
          isDragging
            ? 'border-brand-500 bg-brand-500/10 text-brand-700 dark:text-brand-200'
            : 'border-slate-300 hover:border-brand-500/70 dark:border-slate-700'
        ].join(' ')}
      >
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Drop TypeScript / JavaScript files</span>
        <span className="text-xs text-slate-500 dark:text-slate-400">or</span>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-md bg-brand-600 px-3 py-1.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-500"
        >
          Browse files
        </button>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept=".ts,.tsx,.js,.jsx"
          className="hidden"
          onChange={(event) => handleFiles(event.target.files)}
        />
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        Files stay on your machine. We only send analysis summaries to OpenAI when you click Generate.
      </p>
    </div>
  );
}
