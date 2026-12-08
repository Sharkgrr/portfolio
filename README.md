# Portfolio

Raphaela Oliveira's portfolio, built with React and Vite. It includes experience walkthroughs, engineering challenges, a local portfolio search guide and CloudWatch RUM monitoring.

## Development

Requires Node >=22.13. Install dependencies with `npm ci` and run `npm run dev`. The chat searches bundled public portfolio facts directly in the browser; no API server, provider account or API key is required.

| Command                | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Start the Vite frontend and local chat                       |
| `npm run dev:web`      | Start only the frontend                                      |
| `npm test`             | Run route, chat, HTTP server and monitoring regression tests |
| `npm run format`       | Format application code, tests and workflows                 |
| `npm run format:check` | Check formatting without modifying files                     |
| `npm run build`        | Generate the production frontend in `dist/`                  |
| `npm run preview`      | Serve the production build locally                           |

## Project structure

- `src/main.jsx`: React bootstrap and error reporting.
- `src/Portfolio.jsx`: navigation state and persistent guide lifecycle.
- `src/pages/` and `src/components/`: page content and shared interface components.
- `src/routes.js`: route validation, legacy aliases and page titles.
- `src/portfolio.css`: the active interface stylesheet.
- `shared/experience.js`: public experience records with stable IDs, skills and linked case IDs, shared by the guide and portfolio summaries. Add only documented facts; missing evidence does not establish a missing skill.
- `src/portfolioContent.js` and `src/roleFitKnowledge.js`: illustrative walkthroughs and curated answers derived from the shared experience records.
- `src/chatAdapter.js`: local Assistant UI adapter and bounded conversation history.
- `shared/localGuide.js`: local term matching, contextual topic lookup and job comparisons.
- `shared/guideBackground.js`: bilingual answers across 24 topics, with provenance in the published résumé, portfolio pages and project infrastructure. Distinguishes implemented work, evaluated options and listed skills.
- `docs/raphaela.md`: readable reference of the public profile and experience facts.
- `server/index.js`: optional local-search compatibility endpoint; no AI provider.
- `server/app.js`: HTTP transport, validation, CORS and request cancellation.
- `shared/chatProtocol.js`: conversation limits shared by the frontend and server.
- `infra/rum/`: CloudWatch monitor and Cognito/IAM permissions for browser telemetry.
- `infra/bootstrap/`: S3 remote state, GitHub OIDC roles and the browser permissions boundary.

## Local guide and deployment

The guide opens from the bottom-right button on every page, loads on demand, and retains the conversation while minimized or navigating. Legacy `#role-fit` links open it. Related experience cards open the corresponding work walkthrough.

Answers come from `shared/guideBackground.js` and `shared/experience.js`, using topic ranking and aliases in English and Portuguese. Questions cover AWS services, technologies, employers, projects, results, testing, security, education, training, awards and contact. Short follow-ups can reuse the previous topic. Unknown details are explicitly undocumented; the guide does not generate facts, access private chat history or call an AI service. This is bounded text retrieval, not a general-purpose language model. After updating the background records, regenerate the readable reference with `node scripts/generate-guide-notes.js`.

**Compare a job** accepts pasted text or a text PDF (up to 5 MB and 15 pages). PDF.js loads on demand and extracts text locally for review. Descriptions over 3,500 characters must be shortened explicitly. Scanned PDFs need pasted text; OCR is not included. The comparison lists exact documented technology mentions, related records and the requirements still needing confirmation. It does not infer compatibility percentages or years of experience.

Questions, job descriptions and PDFs stay in browser memory and are not sent to the chat API or an AI provider. Reloading clears the conversation. CloudWatch RUM monitoring remains separate and does not collect request/response bodies.

Run `npm run dev` locally. GitHub Pages serves the entire guide as static files; `OPENAI_API_KEY` and `VITE_CHAT_API_URL` are no longer used. The optional `npm run dev:agent` command serves the same local retrieval logic for API compatibility. The Deploy Portfolio workflow checks formatting, tests and builds before publishing on `release-candidate`.

## Production monitoring

CloudWatch RUM is configured for `https://sharkgrr.github.io/portfolio/` in `us-east-1`: section page views, successful/failed HTTP requests and JavaScript/React errors, with 100% session sampling and cookies disabled. Collection starts only in a configured production build at that host/path.

The **Terraform RUM** workflow validates and plans infrastructure changes, then applies on `release-candidate` using scoped AWS OIDC roles and versioned S3 remote state. Feature-branch runs plan only. The frontend build consumes public RUM IDs through GitHub Actions variables.

The Terraform modules support monitoring and its automation; GitHub Pages hosts the site. Bootstrap is maintained separately so the RUM workflow cannot change its own AWS permissions. Both modules describe existing AWS resources and must remain available for maintenance. Each module keeps its backend and provider configuration in `versions.tf`, with backend values in `backend.hcl`.

See the [RUM configuration and verification guide](infra/rum/README.md) and [administrator bootstrap](infra/bootstrap/README.md). Production event delivery is verified separately in CloudWatch RUM.

## Design parity

The implementation is the visual source of truth. For visual changes, verify desktop and mobile in the browser before refreshing editable canvas imports from the running site. Imported layers are snapshots rather than automatic two-way synchronization.
