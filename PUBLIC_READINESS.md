# Public Readiness

This repo is safe to publish as a product/engineering showcase after the checks below pass.

## Included

- Next.js app source
- Structured prompt builders and schemas
- Local workspace state management
- Public product guide

## Excluded

- Provider credentials and `.env.local`
- Uploaded user files or generated private artifacts
- Assistant handoff files and local-only agent instructions

## Pre-Publish Checklist

- Run `npm run lint`
- Run `npm run build`
- Scan for secrets with `rg -i "api[_-]?key|secret|password|token|client[_-]?secret|private[_-]?key|sk-"`
- Confirm `.env.local` is absent and `.env.example` contains placeholders only
