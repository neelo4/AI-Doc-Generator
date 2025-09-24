import { useEffect, useMemo, useState } from 'react';
import { FileUploader } from './components/FileUploader';
import { AnalyzedFileList } from './components/AnalyzedFileList';
import { ModelSettings } from './components/ModelSettings';
import { MarkdownPreview } from './components/MarkdownPreview';
import { useDocumentationGenerator } from './hooks/useDocumentationGenerator';
import type { DocumentationPreset, DocumentationTargetKey } from './types';
import { SUPPORTED_MODELS } from './lib/openai';
import { DocumentationDraftPreview } from './components/DocumentationDraftPreview';

type Theme = 'light' | 'dark';

const THEME_STORAGE_KEY = 'doc-gen-tool:theme';

const TARGET_PATHS: Record<Exclude<DocumentationTargetKey, 'custom'>, string> = {
  readme: 'README.md',
  'api-doc': 'docs/API.md',
  changelog: 'CHANGELOG.md'
};

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') {
    return 'light';
  }

  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  if (stored === 'light' || stored === 'dark') {
    return stored;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

const DEFAULT_MODEL = SUPPORTED_MODELS[0]?.id ?? 'gpt-4o-mini';

export default function App() {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState(DEFAULT_MODEL);
  const [temperature, setTemperature] = useState(0.2);
  const [preset, setPreset] = useState<DocumentationPreset>('api-reference');
  const [instructions, setInstructions] = useState('');
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [target, setTarget] = useState<DocumentationTargetKey>('readme');
  const [customTargetPath, setCustomTargetPath] = useState('docs/guide.md');

  const {
    files,
    documentation,
    draft,
    status,
    error,
    handleFiles,
    removeFile,
    runGeneration,
    cancelGeneration,
    reset,
    clearDraft
  } = useDocumentationGenerator();

  const isGenerating = status === 'calling-openai';
  const hasFiles = files.length > 0;

  const shortDigest = useMemo(() => {
    if (!documentation) return '';
    return documentation.split('\n').slice(0, 8).join('\n');
  }, [documentation]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  function toggleTheme() {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }

  const nextTheme = theme === 'dark' ? 'light' : 'dark';
  const targetPath = target === 'custom' ? customTargetPath.trim() : TARGET_PATHS[target];

  function handleGeneration() {
    runGeneration({
      apiKey,
      model,
      temperature,
      preset,
      instructions,
      targetPath
    });
  }

  function handleDraftCleared() {
    clearDraft();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-slate-950 dark:text-slate-100">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="text-xs uppercase tracking-widest text-brand-600 dark:text-brand-500">AI Documentation</p>
            <h1 className="text-lg font-semibold">Docs Studio</h1>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Activate ${nextTheme} theme`}
              className="flex items-center gap-1 rounded-md border border-slate-200 px-3 py-1.5 font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <span aria-hidden>{nextTheme === 'dark' ? '🌙' : '☀️'}</span>
              <span>{nextTheme === 'dark' ? 'Dark mode' : 'Light mode'}</span>
            </button>
            <span>Files analysed: {files.length}</span>
            {isGenerating ? <span className="text-brand-600 dark:text-brand-400">Generating…</span> : null}
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-6 px-6 py-6 lg:grid-cols-[360px_1fr]">
        <section className="space-y-6">
          <FileUploader onFiles={handleFiles} />
          <ModelSettings
            apiKey={apiKey}
            onApiKeyChange={setApiKey}
            model={model}
            onModelChange={setModel}
            temperature={temperature}
            onTemperatureChange={setTemperature}
            preset={preset}
            onPresetChange={setPreset}
            instructions={instructions}
            onInstructionsChange={setInstructions}
            target={target}
            onTargetChange={setTarget}
            customTargetPath={customTargetPath}
            onCustomTargetPathChange={setCustomTargetPath}
          />
          <div className="flex gap-3">
            <button
              type="button"
              disabled={!hasFiles || isGenerating}
              onClick={handleGeneration}
              className="flex-1 rounded-md bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
            >
              {isGenerating ? 'Generating…' : 'Generate documentation'}
            </button>
            <button
              type="button"
              onClick={isGenerating ? cancelGeneration : reset}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-600 transition hover:border-red-400 hover:text-red-500 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-500 dark:hover:text-red-300"
            >
              {isGenerating ? 'Cancel' : 'Reset'}
            </button>
          </div>
          {error ? (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-200">
              {error}
            </div>
          ) : null}
        </section>

        <section className="space-y-6">
          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Analysis</h2>
            <AnalyzedFileList files={files} onRemove={removeFile} />
          </div>

          <div className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">Generated documentation</h2>
            <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900/40">
              <MarkdownPreview content={documentation} />
            </div>
            {shortDigest ? (
              <details className="rounded-lg border border-slate-200 bg-slate-100 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                <summary className="cursor-pointer font-semibold text-slate-700 dark:text-slate-300">Preview snippet</summary>
                <pre className="mt-2 whitespace-pre-wrap text-slate-600 dark:text-slate-400">{shortDigest}</pre>
              </details>
            ) : null}
            {draft ? (
              <DocumentationDraftPreview
                targetPath={draft.targetPath}
                content={draft.content}
                onClear={handleDraftCleared}
              />
            ) : null}
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white/80 dark:border-slate-800 dark:bg-slate-950/80">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-4 text-xs text-slate-500 dark:text-slate-500 md:flex-row md:items-center md:justify-between">
          <p>Tip: combine this with a Git pre-commit to keep documentation fresh.</p>
          <p>Built with React, Vite, Tailwind, and the OpenAI API.</p>
        </div>
      </footer>
    </div>
  );
}
