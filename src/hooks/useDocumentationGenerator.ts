import { useMemo, useRef, useState } from 'react';
import { AnalyzedFile, DocumentationDraft, DocumentationPreset } from '../types';
import { buildDocumentationPrompt } from '../lib/prompts';
import { generateDocumentation } from '../lib/openai';

export type GenerationOptions = {
  apiKey: string;
  model: string;
  temperature: number;
  preset: DocumentationPreset;
  instructions: string;
  targetPath: string;
};

export function useDocumentationGenerator() {
  const [files, setFiles] = useState<AnalyzedFile[]>([]);
  const [documentation, setDocumentation] = useState('');
  const [draft, setDraft] = useState<DocumentationDraft | null>(null);
  const [status, setStatus] = useState<'idle' | 'preparing' | 'calling-openai'>('idle');
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const fileCount = files.length;

  const summaryDigest = useMemo(
    () =>
      files
        .map((file) => `${file.name}: ${file.summary}`)
        .join('\n')
        .slice(0, 4000),
    [files]
  );

  async function handleFiles(fileList: FileList | File[]) {
    setError(null);
    setStatus('preparing');
    setDraft(null);

    const safeList = Array.from(fileList).filter((file) => /\.(ts|tsx|js|jsx)$/i.test(file.name));

    if (!safeList.length) {
      setStatus('idle');
      setError('Please drop at least one JavaScript or TypeScript file.');
      return;
    }

    try {
      const analysed = await Promise.all(
        safeList.map(async (file) => {
          const source = await file.text();
          return analyseFile(file.name, source);
        })
      );

      setFiles((prev) => mergeAnalyses(prev, analysed));
      setDocumentation('');
      setDraft(null);
    } catch (err) {
      console.error(err);
      setError('Failed to read files. Please try again.');
    } finally {
      setStatus('idle');
    }
  }

  function removeFile(name: string) {
    setFiles((prev) => prev.filter((file) => file.name !== name));
  }

  function reset() {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setFiles([]);
    setDocumentation('');
    setDraft(null);
    setStatus('idle');
    setError(null);
  }

  async function runGeneration(options: GenerationOptions) {
    if (!files.length) {
      setError('Add at least one analysed file before generating documentation.');
      return;
    }

    if (!options.targetPath.trim()) {
      setError('Choose a target file before generating documentation.');
      return;
    }

    setError(null);
    setStatus('calling-openai');

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const prompt = buildDocumentationPrompt({
        files,
        preset: options.preset,
        extraInstructions: options.instructions,
        targetPath: options.targetPath
      });

      const result = await generateDocumentation({
        apiKey: options.apiKey,
        model: options.model,
        temperature: options.temperature,
        prompt,
        signal: controller.signal
      });

      setDocumentation(result);
      setDraft({
        targetPath: options.targetPath,
        content: result,
        generatedAt: new Date().toISOString()
      });
    } catch (err) {
      if ((err as Error).name === 'AbortError') {
        setError('Generation cancelled.');
      } else {
        setError((err as Error).message || 'Failed to generate documentation.');
      }
    } finally {
      setStatus('idle');
      abortControllerRef.current = null;
    }
  }

  function cancelGeneration() {
    abortControllerRef.current?.abort();
  }

  return {
    files,
    fileCount,
    documentation,
    summaryDigest,
    draft,
    status,
    error,
    handleFiles,
    removeFile,
    runGeneration,
    cancelGeneration,
    reset,
    setDocumentation,
    clearDraft: () => setDraft(null)
  };
}

function mergeAnalyses(current: AnalyzedFile[], incoming: AnalyzedFile[]): AnalyzedFile[] {
  const byName = new Map<string, AnalyzedFile>();
  current.forEach((file) => byName.set(file.name, file));
  incoming.forEach((file) => byName.set(file.name, file));
  return Array.from(byName.values()).sort((a, b) => a.name.localeCompare(b.name));
}

function analyseFile(name: string, source: string): AnalyzedFile {
  const language = detectLanguage(name);
  const lines = source.split('\n');
  const exportMatches = collectMatches(/export\s+(?:default\s+)?(?:const|function|class|interface|type|enum)\s+([A-Za-z0-9_]+)/g, source);
  const namedExports = new Set(exportMatches);

  const functionMatches = collectMatches(/function\s+([A-Za-z0-9_]+)/g, source);
  const arrowFunctionMatches = collectMatches(/const\s+([A-Za-z0-9_]+)\s*=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z0-9_]+)\s*=>/g, source);
  const reactComponentMatches = collectMatches(/function\s+([A-Z][A-Za-z0-9_]*)\s*\(/g, source).concat(
    collectMatches(/const\s+([A-Z][A-Za-z0-9_]*)\s*=\s*(?:async\s*)?\([^)]*\)\s*=>/g, source)
  );

  const summaryParts: string[] = [];
  summaryParts.push(`~${lines.length} lines`);

  if (reactComponentMatches.length) {
    summaryParts.push(`React components: ${Array.from(new Set(reactComponentMatches)).join(', ')}`);
  }

  const functions = Array.from(new Set([...functionMatches, ...arrowFunctionMatches]));
  if (functions.length) {
    summaryParts.push(`Functions: ${functions.slice(0, 6).join(', ')}${functions.length > 6 ? '…' : ''}`);
  }

  if (!reactComponentMatches.length && !functions.length) {
    summaryParts.push('No obvious functions/components detected. Possibly utilities or configuration.');
  }

  if (source.includes('useState(') || source.includes('useEffect(')) {
    summaryParts.push('Uses React hooks.');
  }

  if (/class\s+[A-Z]/.test(source)) {
    summaryParts.push('Class-based constructs present.');
  }

  if (/schema|zod|validation/i.test(source)) {
    summaryParts.push('Contains validation or schema logic.');
  }

  if (/fetch\(/.test(source) || /axios\./.test(source)) {
    summaryParts.push('Performs network calls.');
  }

  if (/\bTODO\b|\bFIXME\b/.test(source)) {
    summaryParts.push('Contains TODO/FIXME notes.');
  }

  const exports = Array.from(namedExports);
  const summary = summaryParts.join(' • ');

  return {
    name,
    language,
    exports,
    summary
  };
}

function collectMatches(regex: RegExp, source: string): string[] {
  const matches: string[] = [];
  let match: RegExpExecArray | null;
  while ((match = regex.exec(source)) !== null) {
    matches.push(match[1]);
  }
  return matches;
}

function detectLanguage(filename: string): 'typescript' | 'javascript' | 'unknown' {
  if (/\.tsx?$/.test(filename)) {
    return 'typescript';
  }
  if (/\.jsx?$/.test(filename)) {
    return 'javascript';
  }
  return 'unknown';
}
