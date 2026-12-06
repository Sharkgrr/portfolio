# CloudWatch RUM

Production monitoring for `https://sharkgrr.github.io/portfolio/` in `us-east-1`.

## Collected data

- Accesses to normalized portfolio sections, including hash navigation, back and forward.
- Successful and failed browser `fetch`/`XMLHttpRequest` requests, including API status codes and network failures.
- Unhandled JavaScript errors and errors reported by the React root.
- 100% session sampling (`session_sample_rate = 1`). SDK delivery and event limits still apply; browser blocking, offline visitors or closing a page can prevent delivery.

Cookies are disabled in both Terraform and the frontend. Access counts do not require cookies, but returning visitors cannot be reliably recognized and session continuity across reloads is limited. Cognito can cache temporary authorization data in browser local storage; this is distinct from the RUM user/session cookies. Session replay, X-Ray, custom click events and copies to CloudWatch Logs are disabled. The HTTP plugin records request URLs, methods, response status and failures; it does not record chat request or response bodies. Keep personal data and secrets out of request URLs and error messages.

The client loads asynchronously once per page and only in a production build on the portfolio host/path. Missing configuration, local development and preview hosts do not start RUM. Page IDs use the normalized section, such as `/portfolio/#work`, rather than raw query strings. If monitoring fails to load, the site continues to work.

## Provision AWS resources

The existing resources are managed by the **Terraform RUM** GitHub Actions workflow. The one-time [bootstrap](../bootstrap/README.md) creates the state backend and scoped OIDC roles. GitHub obtains temporary AWS credentials for each job; no AWS access keys or local login sessions are stored in GitHub.

The workflow behaves as follows:

- Pull requests targeting `release-candidate`: format and validate both Terraform modules without AWS access.
- Pushes affecting infrastructure on `feat/cloudwatch-rum`: validate and run a read-only plan through OIDC.
- Pushes affecting infrastructure on `release-candidate`, or a manual run on that branch: validate, plan, and apply the exact saved plan through the `terraform-production` environment.
- Manual runs on `feat/cloudwatch-rum`: validate and plan, with apply skipped.

Concurrent runs are serialized. The plan is shown in the workflow summary; production plan artifacts expire after one day. The workflow manages `infra/rum` only. Changes to bootstrap permissions/backend resources require an administrator locally.

For local administrator maintenance, install Terraform >= 1.10 and authenticate an AWS profile/SSO session. Use the same AWS account as `backend.hcl` and do not put AWS credentials in frontend variables or commit them.

From the repository root, in PowerShell:

```powershell
# Existing local bridge to the portfolio login; SSO users can select their own profile.
$env:AWS_PROFILE = 'portfolio-terraform'
terraform -chdir=infra/rum init -backend-config=backend.hcl
terraform -chdir=infra/rum plan -out=rum.tfplan
terraform -chdir=infra/rum apply rum.tfplan
terraform -chdir=infra/rum output github_actions_variables
```

This manages the existing RUM app monitor, unauthenticated Cognito identity pool, IAM role, inline policy and pool's role attachment. The role and its bootstrap-managed permissions boundary allow only `rum:PutRumEvents` on this app monitor. The trust policy is restricted to this identity pool and unauthenticated identities. The client uses Cognito's enhanced authentication flow, so `guestRoleArn` is intentionally omitted from the frontend and the classic flow is disabled.

The monitor name defaults to `portfolio-production`. You can override it with `-var='app_monitor_name=your-name'` on the plan command if another stack already uses that name. Do not create a duplicate monitor manually in the console before applying this stack.

State is stored at `s3://portfolio-terraform-state-986496750610-us-east-1/rum/terraform.tfstate`, with versioning, encryption and native S3 locking. The separate bootstrap state uses a different key and is inaccessible to CI. Local pre-migration backups are ignored by Git and are recovery snapshots, not the current source of truth. Commit `.terraform.lock.hcl` so provider versions remain reproducible.

## Activate the GitHub Pages build

After applying, copy the three values from `github_actions_variables` to GitHub repository **Settings > Secrets and variables > Actions > Variables**:

| Variable | Terraform value |
| --- | --- |
| `VITE_RUM_APP_MONITOR_ID` | App monitor UUID, not its name |
| `VITE_RUM_IDENTITY_POOL_ID` | Cognito identity pool ID |
| `VITE_RUM_REGION` | `us-east-1` |

These IDs are public client configuration, not AWS secrets. The deployment workflow already passes them to Vite and uses the Git commit SHA as the application version. Run **Deploy Portfolio** with `workflow_dispatch`, or push the reviewed changes to `release-candidate`. Changing a GitHub variable requires a new build/deployment.

For a build outside GitHub Actions, set the same three variables in `.env` using `.env.example` as a reference. Monitoring still only starts when that production build runs at the expected host/path.

## Verify after deployment

1. Open the production portfolio, navigate between sections and open the guide to trigger an API request.
2. In browser developer tools, look for Cognito authorization followed by successful `PutRumEvents` requests to `dataplane.rum.us-east-1.amazonaws.com`. The SDK sends events in batches; they are not sent on every navigation.
3. Open **CloudWatch > RUM > portfolio-production** in `us-east-1` and verify page views for `/portfolio/#overview` and the visited sections, plus HTTP activity. In the payload, request/response bodies should be absent.
4. Check that no `cwr_s` or `cwr_u` cookies were created. An ad blocker or browser privacy extension may block collection; compare with a clean browser session if events are absent.
5. Check that local development and other hosts generate no RUM traffic.

To pause collection, set the GitHub Actions variable `VITE_RUM_ENABLED` to `false`, then rebuild and deploy. To remove the AWS resources, review `terraform -chdir=infra/rum plan -destroy` before running `terraform -chdir=infra/rum destroy` with the original state/profile.

100% sampling includes every eligible session and increases event volume. RUM charges depend on collected events; review usage in the AWS account after activation. Extra CloudWatch Logs copies and X-Ray tracing are not enabled by this stack.

## Local checks

```powershell
npm test
npm run build
terraform -chdir=infra/rum fmt -check
terraform -chdir=infra/rum init -backend=false -lockfile=readonly
terraform -chdir=infra/rum validate
```

For an already initialized local directory, use its configured S3 backend normally; `-backend=false` is intended for a fresh offline validation checkout. AWS plan/apply and end-to-end event delivery require authentication; local tests/build/validate do not establish that production events have arrived.

The npm overrides select patched `uuid` and `cross-spawn` releases. The RUM SDK uses the compatible UUID v4 API; `cross-spawn` is a transitive dependency of the existing Mastra server.

References: [AWS authorization](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch-RUM-get-started-authorization.html), [web client configuration](https://github.com/aws-observability/aws-rum-web/blob/main/docs/configuration.md), [Terraform RUM resource](https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/rum_app_monitor).
