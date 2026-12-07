# Portfolio

Raphaela Oliveira's portfolio, built with React and Vite. It includes experience walkthroughs, engineering challenges, a contextual AI guide and CloudWatch RUM monitoring.

## Development

Requires Node >=22.13. Install dependencies with `npm ci`, copy `.env.example` to `.env`, and set `OPENAI_API_KEY` to enable the AI guide. Run `npm run dev` to start the frontend and Node server together. Without a provider key, the guide uses explicit curated notes.

| Command                | Purpose                                                      |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Start Vite and the guide server                              |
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
- `src/chatAdapter.js`: Assistant UI adapter and bounded conversation history.
- `server/index.js`: Mastra agent configuration and server startup.
- `server/app.js`: HTTP transport, validation, CORS and request cancellation.
- `shared/chatProtocol.js`: conversation limits shared by the frontend and server.
- `infra/rum/`: CloudWatch monitor and Cognito/IAM permissions for browser telemetry.
- `infra/bootstrap/`: S3 remote state, GitHub OIDC roles and the browser permissions boundary.

## AI guide and deployment

The guide loads on demand and retains its conversation while navigating between sections. Work and challenge buttons can send a contextual question to it. Verified experience is distinct from illustrative engineering scenarios. Responses may contain mistakes; the interface explicitly falls back to curated notes on service failure.

The guide can cite experience records with `[experience:record-id]`. The server removes these markers and resolves only known IDs into source metadata. The client reconstructs source cards from its own experience base; selecting a card opens the corresponding work walkthrough without resetting the conversation. References indicate evidence selected by the model, not independent verification of its answer. Missing information must be described as undocumented rather than a missing qualification.

Offline notes have a distinct message label and project references. Timeout and busy responses explain why the generated answer is unavailable. These notes relate to the latest question and do not constitute a contextual AI response. Source metadata is not sent back as conversation text.

Conversation history is limited to 11 nonempty messages, 4,000 characters per message and 20,000 UTF-8 bytes per request. Older messages are discarded first to stay within the server budget. The server cancels provider requests when the visitor disconnects or the request times out.

The Node server binds to loopback by default and reads its provider key from server-side environment variables. For GitHub Pages, host the Node API separately, configure its `HOST` for that host, and set `ALLOWED_ORIGIN=https://sharkgrr.github.io`. Set the GitHub Actions repository variable `VITE_CHAT_API_URL` to the API's HTTPS `/api/chat` URL, then build and deploy again. Local Vite development proxies `/api` to port 4111.

Only public configuration uses the `VITE_` prefix. Visitor questions are sent to the server and AI provider; conversation text is not included in RUM HTTP request bodies.

The **Deploy Portfolio** workflow checks formatting, runs tests, builds the frontend and publishes GitHub Pages on `release-candidate`. Its manual trigger uses the selected branch.

## Production monitoring

CloudWatch RUM is configured for `https://sharkgrr.github.io/portfolio/` in `us-east-1`: section page views, successful/failed HTTP requests and JavaScript/React errors, with 100% session sampling and cookies disabled. Collection starts only in a configured production build at that host/path.

The **Terraform RUM** workflow validates and plans infrastructure changes, then applies on `release-candidate` using scoped AWS OIDC roles and versioned S3 remote state. Feature-branch runs plan only. The frontend build consumes public RUM IDs through GitHub Actions variables.

The Terraform modules support monitoring and its automation; GitHub Pages hosts the site. Bootstrap is maintained separately so the RUM workflow cannot change its own AWS permissions. Both modules describe existing AWS resources and must remain available for maintenance. Each module keeps its backend and provider configuration in `versions.tf`, with backend values in `backend.hcl`.

See the [RUM configuration and verification guide](infra/rum/README.md) and [administrator bootstrap](infra/bootstrap/README.md). Production event delivery is verified separately in CloudWatch RUM.

## Design parity

The implementation is the visual source of truth. For visual changes, verify desktop and mobile in the browser before refreshing editable canvas imports from the running site. Imported layers are snapshots rather than automatic two-way synchronization.
