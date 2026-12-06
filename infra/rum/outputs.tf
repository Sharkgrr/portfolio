output "github_actions_variables" {
  description = "Public repository/environment variables for the GitHub Pages build (Settings > Secrets and variables > Actions > Variables)."
  value = {
    VITE_RUM_APP_MONITOR_ID   = aws_rum_app_monitor.portfolio.app_monitor_id
    VITE_RUM_IDENTITY_POOL_ID = aws_cognito_identity_pool.rum.id
    VITE_RUM_REGION           = var.aws_region
  }
}

output "app_monitor_name" {
  description = "Name to select in CloudWatch > RUM."
  value       = aws_rum_app_monitor.portfolio.name
}

output "console_url" {
  description = "CloudWatch RUM console in the configured AWS Region."
  value       = "https://${var.aws_region}.console.aws.amazon.com/cloudwatch/home?region=${var.aws_region}#rum:"
}
