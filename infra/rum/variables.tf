variable "aws_region" {
  description = "AWS Region for both the RUM app monitor and Cognito identity pool."
  type        = string
  default     = "us-east-1"
}

variable "app_monitor_name" {
  description = "Name of the production portfolio app monitor and its IAM role."
  type        = string
  default     = "portfolio-production"

  validation {
    condition     = can(regex("^[A-Za-z0-9_-]{1,48}$", var.app_monitor_name))
    error_message = "Use 1 to 48 letters, digits, underscores or hyphens."
  }
}
