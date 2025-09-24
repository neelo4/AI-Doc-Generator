# AI Documentation Studio

An intelligent documentation assistant for JavaScript and TypeScript projects. Drop source files directly in the browser to analyse exports, functions, and components, then generate tailored documentation using OpenAI models. Built with Vite, React, TypeScript, and Tailwind CSS.

https://ai-doc-generator-neon.vercel.app/

## Getting started

```bash
pnpm install # or npm install / yarn install
pnpm run dev
```

Open the app at http://localhost:5173.

## Using your OpenAI key

1. Generate a key in the [OpenAI dashboard](https://platform.openai.com/account/api-keys).
2. Paste it into the **OpenAI API key** field in the left panel. The key stays in your browser session.
3. Drop one or more `.ts`, `.tsx`, `.js`, or `.jsx` files into the drop zone and click **Generate documentation**.

> ⚠️ For production use, never expose your key in client-side code. Proxy requests through a backend service you control.

## Customising the output

- **Preset:** choose between API reference, README, or inline comments.
- **Temperature:** adjust creativity; lower values stay close to the source material.
- **Instructions:** add any project-specific guidance (e.g., "Document configuration defaults").

## Project structure

```
doc-gen-tool/
├── src/
│   ├── components/        # UI building blocks
│   ├── hooks/             # State + OpenAI orchestration
│   ├── lib/               # Prompt builder and OpenAI client
│   ├── types.ts           # Shared types
│   ├── App.tsx            # Root application layout
│   └── main.tsx           # React entry point
├── tailwind.config.ts     # Tailwind + typography plugin
├── postcss.config.cjs     # PostCSS configuration
├── tsconfig*.json         # TypeScript configs
├── vite.config.ts         # Vite dev/build config
└── package.json
```

## Next steps

- Add a lightweight backend (Express, Next.js API route, Cloudflare Worker, etc.) to keep the OpenAI key on the server side.
- Expand the static analysis to use the TypeScript compiler API or `ts-morph` for richer metadata (call graphs, prop types, etc.).
- Save generated docs to disk or export as Markdown/PDF.
