export type AnalyzedFile = {
  name: string;
  language: 'typescript' | 'javascript' | 'unknown';
  summary: string;
  exports: string[];
};

export type DocumentationPreset = 'api-reference' | 'readme' | 'inline-comments';

export type DocumentationTargetKey = 'readme' | 'api-doc' | 'changelog' | 'custom';

export type DocumentationDraft = {
  targetPath: string;
  content: string;
  generatedAt: string;
};
