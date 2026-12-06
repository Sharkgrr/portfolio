variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "github_oidc_subject_prefix" {
  description = "Exact repository sub_claim_prefix from GitHub's OIDC configuration, including immutable owner and repository IDs."
  type        = string
  default     = "repo:Sharkgrr@49848323/portfolio@1414825854"
}

variable "plan_branches" {
  description = "Exact trusted branch names allowed to plan against AWS. Pull requests only validate offline."
  type        = set(string)
  default     = ["release-candidate", "feat/cloudwatch-rum"]
}

variable "app_monitor_name" {
  type    = string
  default = "portfolio-production"
}

variable "rum_identity_pool_id" {
  description = "Existing Cognito identity pool managed by infra/rum; replacement requires updating this bootstrap scope."
  type        = string
}
