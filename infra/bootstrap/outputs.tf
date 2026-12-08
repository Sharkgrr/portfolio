output "state_bucket" {
  value = aws_s3_bucket.state.id
}

output "github_actions_variables" {
  value = {
    AWS_RUM_PLAN_ROLE_ARN  = aws_iam_role.plan.arn
    AWS_RUM_APPLY_ROLE_ARN = aws_iam_role.apply.arn
  }
}

output "rum_guest_permissions_boundary_arn" {
  value = aws_iam_policy.rum_guest_boundary.arn
}
