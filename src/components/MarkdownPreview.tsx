import ReactMarkdown from 'react-markdown';

type MarkdownPreviewProps = {
  content: string;
};

export function MarkdownPreview({ content }: MarkdownPreviewProps) {
  if (!content) {
    return (
      <div className="flex h-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400">
        Generated documentation will appear here.
      </div>
    );
  }

  return (
    <div className="prose max-w-none dark:prose-invert">
      <ReactMarkdown>{content}</ReactMarkdown>
    </div>
  );
}
