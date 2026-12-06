variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "github_repository" {
  description = "GitHub owner/repository allowed to assume the CI roles."
  type        = string
  default     = "Sharkgrr/portfolio"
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
