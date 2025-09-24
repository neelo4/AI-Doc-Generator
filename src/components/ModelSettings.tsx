import { DocumentationPreset, DocumentationTargetKey } from '../types';
import { SUPPORTED_MODELS } from '../lib/openai';

type ModelSettingsProps = {
  apiKey: string;
  onApiKeyChange: (value: string) => void;
  model: string;
  onModelChange: (value: string) => void;
  temperature: number;
  onTemperatureChange: (value: number) => void;
  preset: DocumentationPreset;
  onPresetChange: (preset: DocumentationPreset) => void;
  instructions: string;
  onInstructionsChange: (value: string) => void;
  target: DocumentationTargetKey;
  onTargetChange: (value: DocumentationTargetKey) => void;
  customTargetPath: string;
  onCustomTargetPathChange: (value: string) => void;
};

export function ModelSettings({
  apiKey,
  onApiKeyChange,
  model,
  onModelChange,
  temperature,
  onTemperatureChange,
  preset,
  onPresetChange,
  instructions,
  onInstructionsChange,
  target,
  onTargetChange,
  customTargetPath,
  onCustomTargetPathChange
}: ModelSettingsProps) {
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="openai-key">
          OpenAI API key
        </label>
        <input
          id="openai-key"
          type="password"
          value={apiKey}
          onChange={(event) => onApiKeyChange(event.target.value)}
          placeholder="sk-..."
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
        <p className="text-xs text-slate-500 dark:text-slate-500">
          The key never leaves your browser. For production use, proxy OpenAI requests through a secure backend.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="model">
            Model
          </label>
          <select
            id="model"
            value={model}
            onChange={(event) => onModelChange(event.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {SUPPORTED_MODELS.map((entry) => (
              <option key={entry.id} value={entry.id}>
                {entry.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="temperature">
            Temperature: {temperature.toFixed(2)}
          </label>
          <input
            id="temperature"
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={temperature}
            onChange={(event) => onTemperatureChange(parseFloat(event.target.value))}
            className="w-full"
          />
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Documentation preset</span>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {([
            { id: 'api-reference', label: 'API Reference' },
            { id: 'readme', label: 'README' },
            { id: 'inline-comments', label: 'Inline comments' }
          ] as const).map((option) => {
            const isActive = preset === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onPresetChange(option.id)}
                className={[
                  'rounded-md border px-3 py-2 text-sm font-semibold transition-colors',
                  isActive
                    ? 'border-brand-500/70 bg-brand-500/15 text-brand-700 dark:bg-brand-500/20 dark:text-slate-50'
                    : 'border-slate-300 bg-white text-slate-600 hover:border-brand-500/50 hover:text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-slate-200'
                ].join(' ')}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-slate-700 dark:text-slate-200">Output target</span>
        <div className="space-y-2">
          {(
            [
              { id: 'readme', label: 'README.md', description: 'Replace or append to the project README.' },
              { id: 'api-doc', label: 'docs/API.md', description: 'Generate dedicated API reference content.' },
              { id: 'changelog', label: 'CHANGELOG.md', description: 'Draft release notes or change summaries.' },
              { id: 'custom', label: 'Custom path', description: 'Provide a path to a different markdown file.' }
            ] satisfies Array<{ id: DocumentationTargetKey; label: string; description: string }>
          ).map((option) => (
            <label
              key={option.id}
              className={`flex cursor-pointer flex-col gap-1 rounded-md border px-3 py-2 text-sm transition ${
                target === option.id
                  ? 'border-brand-500/70 bg-brand-500/15 text-slate-800 dark:bg-brand-500/20 dark:text-slate-100'
                  : 'border-slate-300 bg-white text-slate-600 hover:border-brand-500/50 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400'
              }`}
            >
              <span className="flex items-center gap-2">
                <input
                  type="radio"
                  name="documentation-target"
                  value={option.id}
                  checked={target === option.id}
                  onChange={() => onTargetChange(option.id)}
                />
                <span className="font-semibold">{option.label}</span>
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400">{option.description}</span>
              {option.id === 'custom' && target === 'custom' ? (
                <input
                  type="text"
                  value={customTargetPath}
                  onChange={(event) => onCustomTargetPathChange(event.target.value)}
                  placeholder="docs/guide.md"
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-700 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              ) : null}
            </label>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-slate-700 dark:text-slate-200" htmlFor="instructions">
          Additional instructions
        </label>
        <textarea
          id="instructions"
          value={instructions}
          onChange={(event) => onInstructionsChange(event.target.value)}
          rows={4}
          placeholder="Highlight error handling and configuration steps..."
          className="w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-500 focus:border-brand-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </div>
    </div>
  );
}
