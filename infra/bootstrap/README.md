# Terraform automation bootstrap

This module manages the private S3 state bucket, GitHub OIDC provider, plan/apply roles, their scoped policies, and the browser role's permissions boundary. It is managed separately from the RUM stack so CI cannot change its own authorization or read the bootstrap state.

## Existing deployment

- Region: `us-east-1`
- Bucket: `portfolio-terraform-state-986496750610-us-east-1`
- Bootstrap state: `bootstrap/terraform.tfstate`
- RUM state: `rum/terraform.tfstate`
- Roles: `portfolio-terraform-plan` and `portfolio-terraform-apply`
- GitHub repository: `Sharkgrr/portfolio`
- GitHub OIDC subject prefix: `repo:Sharkgrr@49848323/portfolio@1414825854`

The bucket blocks public access, enforces TLS and bucket ownership, encrypts objects with SSE-S3, and keeps previous versions. Terraform uses native S3 lockfiles; there is no DynamoDB lock table. `prevent_destroy` guards the bucket. S3 storage and request charges apply to the small state/lock objects.

The existing local states were backed up and migrated. Do not initialize an empty local state, import duplicate copies of these resources, or copy an outdated local backup over the remote state.

## Administrator maintenance

Use Terraform >= 1.10; the workflow pins 1.14.8. Authenticate an administrator profile locally, copy `terraform.tfvars.example` to the Git-ignored `terraform.tfvars`, and fill in the existing Cognito pool ID from the RUM output. From the repository root:

```powershell
aws login --profile portfolio
aws configure set credential_process "aws configure export-credentials --profile portfolio --format process" --profile portfolio-terraform
aws configure set region us-east-1 --profile portfolio-terraform
$env:AWS_PROFILE = 'portfolio-terraform'
terraform -chdir=infra/bootstrap init -backend-config=backend.hcl
terraform -chdir=infra/bootstrap plan -out=bootstrap.tfplan
terraform -chdir=infra/bootstrap apply bootstrap.tfplan
terraform -chdir=infra/bootstrap output github_actions_variables
```

The local `portfolio-terraform` profile uses `credential_process` because the Terraform 1.14 S3 backend cannot directly read the CLI's newer `login_session`. The provider consumes the temporary credentials without printing them. GitHub uses OIDC environment credentials and does not need this local profile. Do not print, copy or commit exported credentials.

The repository variables `AWS_RUM_PLAN_ROLE_ARN` and `AWS_RUM_APPLY_ROLE_ARN` must match these outputs. The `terraform-production` GitHub environment must use **Selected branches and tags** with only the `release-candidate` branch allowed. That environment rule is necessary because the apply role's OIDC subject names the environment rather than the branch.

## OIDC authentication troubleshooting

This repository uses GitHub's [immutable subject claims](https://docs.github.com/en/actions/reference/security/oidc#immutable-subject-claims). The trust policies must match the owner and repository IDs as well as their names. A name-only subject such as `repo:Sharkgrr/portfolio:ref:refs/heads/feat/cloudwatch-rum` fails with `Not authorized to perform sts:AssumeRoleWithWebIdentity`, even when the role ARN, audience and workflow permissions are correct.

The `github_oidc_subject_prefix` variable matches `sub_claim_prefix` returned by `GET /repos/Sharkgrr/portfolio/actions/oidc/customization/sub`. The exact permitted subjects are:

- Plan: `repo:Sharkgrr@49848323/portfolio@1414825854:ref:refs/heads/release-candidate` and `repo:Sharkgrr@49848323/portfolio@1414825854:ref:refs/heads/feat/cloudwatch-rum`.
- Apply: `repo:Sharkgrr@49848323/portfolio@1414825854:environment:terraform-production`.

After changing the prefix, use the administrator bootstrap plan/apply commands above to update both live IAM trust policies, then rerun the failed workflow. The RUM workflow cannot update its own trust policies. If local authentication has expired, run `aws login --profile portfolio` before planning. Repository renames or transfers require checking the prefix again.

## Provider lock maintenance

Both Terraform modules commit checksums for `linux_amd64` (GitHub Actions) and `windows_amd64` (local development). When updating provider selections, regenerate both lockfiles from the official registry before committing:

```powershell
terraform -chdir=infra/bootstrap providers lock -platform=linux_amd64 -platform=windows_amd64
terraform -chdir=infra/rum providers lock -platform=linux_amd64 -platform=windows_amd64
```

Keep `-lockfile=readonly` in CI. The ZIP checksums (`zh:`) authenticate downloaded archives, while platform-specific `h1:` checksums verify the extracted packages used by `validate`, `plan` and `apply`. Recording both platforms allows CI to validate the cached Linux package without modifying the lockfile.

## Access boundaries

- Plan: only the exact `release-candidate` and `feat/cloudwatch-rum` refs can authenticate. It can read the RUM resources and their state and create/delete the lockfile. It cannot write state or change infrastructure.
- Apply: only jobs in `terraform-production` can authenticate; the environment restricts them to `release-candidate`. It can manage this monitor, the existing Cognito pool and the RUM guest role, and write the RUM state.
- Both roles are denied access to the bootstrap state and cannot modify the CI roles, OIDC provider, state bucket configuration or browser permissions boundary.
- The guest role's boundary permits only `rum:PutRumEvents` on `portfolio-production`. CI cannot remove or broaden this boundary.
- Replacing the Cognito identity pool requires updating `rum_identity_pool_id` here to authorize management of the replacement; refresh the public frontend IDs after an intentional replacement.

The bootstrap has already been provisioned. A brand-new AWS account needs an initial administrator bootstrap before either S3 backend can be initialized; do not run this account-specific backend configuration against another account.
