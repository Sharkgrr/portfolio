data "aws_caller_identity" "current" {}

resource "aws_cognito_identity_pool" "rum" {
  identity_pool_name               = "${var.app_monitor_name}-rum"
  allow_unauthenticated_identities = true
  allow_classic_flow               = false
}

data "aws_iam_policy_document" "rum_assume_role" {
  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = ["cognito-identity.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "cognito-identity.amazonaws.com:aud"
      values   = [aws_cognito_identity_pool.rum.id]
    }

    condition {
      test     = "ForAnyValue:StringLike"
      variable = "cognito-identity.amazonaws.com:amr"
      values   = ["unauthenticated"]
    }
  }
}

resource "aws_iam_role" "rum_guest" {
  name                 = "${var.app_monitor_name}-rum-guest"
  assume_role_policy   = data.aws_iam_policy_document.rum_assume_role.json
  permissions_boundary = "arn:aws:iam::${data.aws_caller_identity.current.account_id}:policy/${var.app_monitor_name}-rum-guest-boundary"
}

resource "aws_rum_app_monitor" "portfolio" {
  name           = var.app_monitor_name
  domain         = "sharkgrr.github.io"
  cw_log_enabled = false

  app_monitor_configuration {
    allow_cookies       = false
    enable_xray         = false
    session_sample_rate = 1
    telemetries         = ["errors", "http"]
    identity_pool_id    = aws_cognito_identity_pool.rum.id
    guest_role_arn      = aws_iam_role.rum_guest.arn
  }

  custom_events {
    status = "DISABLED"
  }
}

data "aws_iam_policy_document" "rum_ingest" {
  statement {
    actions   = ["rum:PutRumEvents"]
    resources = [aws_rum_app_monitor.portfolio.arn]
  }
}

resource "aws_iam_role_policy" "rum_ingest" {
  name   = "put-rum-events"
  role   = aws_iam_role.rum_guest.id
  policy = data.aws_iam_policy_document.rum_ingest.json
}

resource "aws_cognito_identity_pool_roles_attachment" "rum" {
  identity_pool_id = aws_cognito_identity_pool.rum.id
  roles = {
    unauthenticated = aws_iam_role.rum_guest.arn
  }

  depends_on = [aws_iam_role_policy.rum_ingest]
}
