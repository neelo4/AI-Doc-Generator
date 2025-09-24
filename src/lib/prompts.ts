import { AnalyzedFile, DocumentationPreset } from '../types';

const PRESET_GUIDANCE: Record<DocumentationPreset, string> = {
  'api-reference':
    'Produce an API reference that covers purpose, signature details, return values, error cases, and usage examples for every exported symbol. Organise content by module and include a concise overview of the project first.',
  readme:
    'Craft a polished README. Start with a value proposition, then detail features, setup instructions, usage, configuration, tech stack, and contribution guidelines. Include any caveats you discovered.',
  'inline-comments':
    'Write suggested inline comments and docstrings for complex functions, components, and classes. Emphasise intent, tricky logic, and how data flows. Provide the snippets grouped by file with code fences.'
};

export type PromptOptions = {
  files: AnalyzedFile[];
  preset: DocumentationPreset;
  extraInstructions: string;
  targetPath: string;
};

export function buildDocumentationPrompt({
  files,
  preset,
  extraInstructions,
  targetPath
}: PromptOptions): string {
  const fileBreakdown = files
    .map((file) => {
      const exportsList = file.exports.length ? file.exports.join(', ') : 'none detected';
      return [
        `File: ${file.name} (${file.language})`,
        `Exports: ${exportsList}`,
        `Summary: ${file.summary}`
      ].join('\n');
    })
    .join('\n\n');

  const instructionBlock = extraInstructions?.trim()
    ? `Additional author instructions: ${extraInstructions.trim()}`
    : 'Additional author instructions: none.';

  const targetGuidance = targetPath
    ? `Target file: ${targetPath}. Structure the output so it can be merged cleanly into that file. If appropriate, include replacement markers or headings to help with manual insertion.`
    : 'Target file: not specified. Produce a self-contained markdown section.';

  return [
    'You are writing developer-facing documentation based on a static analysis summary of a JavaScript/TypeScript project.',
    PRESET_GUIDANCE[preset],
    instructionBlock,
    targetGuidance,
    'Pay attention to naming conventions, inferred responsibilities, and how components interact. Mention unknowns or assumptions explicitly.',
    'Summaries of the analysed files (no source code is provided):',
    fileBreakdown || 'No files were analysed. Inform the user that no documentation can be generated.'
  ].join('\n\n');
}
