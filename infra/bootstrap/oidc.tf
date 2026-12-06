resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}

# This boundary is administered by bootstrap, which the CI roles cannot modify.
# Even a changed inline policy cannot give the browser role broader AWS access.
resource "aws_iam_policy" "rum_guest_boundary" {
  name = "${var.app_monitor_name}-rum-guest-boundary"
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect   = "Allow"
      Action   = "rum:PutRumEvents"
      Resource = local.rum_arn
    }]
  })
}

resource "aws_iam_role" "plan" {
  name = "portfolio-terraform-plan"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Action    = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = [for branch in sort(tolist(var.plan_branches)) : "${var.github_oidc_subject_prefix}:ref:refs/heads/${branch}"]
        }
      }
    }]
  })
}

resource "aws_iam_role" "apply" {
  name = "portfolio-terraform-apply"
  assume_role_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = { Federated = aws_iam_openid_connect_provider.github.arn }
      Action    = "sts:AssumeRoleWithWebIdentity"
      Condition = {
        StringEquals = {
          "token.actions.githubusercontent.com:aud" = "sts.amazonaws.com"
          "token.actions.githubusercontent.com:sub" = "${var.github_oidc_subject_prefix}:environment:terraform-production"
        }
      }
    }]
  })
}

locals {
  state_read_statements = [
    {
      Effect   = "Allow"
      Action   = "s3:ListBucket"
      Resource = aws_s3_bucket.state.arn
      Condition = {
        StringLike = { "s3:prefix" = [local.state_key, "${local.state_key}.tflock", "env:/"] }
      }
    },
    {
      Effect   = "Allow"
      Action   = "s3:GetObject"
      Resource = "${aws_s3_bucket.state.arn}/${local.state_key}"
    },
    {
      Effect   = "Allow"
      Action   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
      Resource = "${aws_s3_bucket.state.arn}/${local.state_key}.tflock"
    }
  ]
  resource_read_statements = [
    {
      Effect   = "Allow"
      Action   = ["rum:GetAppMonitor", "rum:ListTagsForResource"]
      Resource = local.rum_arn
    },
    {
      Effect   = "Allow"
      Action   = ["cognito-identity:DescribeIdentityPool", "cognito-identity:GetIdentityPoolRoles", "cognito-identity:ListTagsForResource"]
      Resource = local.identity_pool_arn
    },
    {
      Effect = "Allow"
      Action = [
        "iam:GetRole", "iam:GetRolePolicy", "iam:ListRolePolicies",
        "iam:ListAttachedRolePolicies", "iam:ListInstanceProfilesForRole", "iam:ListRoleTags"
      ]
      Resource = local.guest_role_arn
    }
  ]
}

resource "aws_iam_role_policy" "plan" {
  name = "portfolio-rum-plan"
  role = aws_iam_role.plan.id
  policy = jsonencode({
    Version   = "2012-10-17"
    Statement = concat(local.state_read_statements, local.resource_read_statements)
  })
}

resource "aws_iam_role_policy" "apply" {
  name = "portfolio-rum-apply"
  role = aws_iam_role.apply.id
  policy = jsonencode({
    Version = "2012-10-17"
    Statement = concat(local.state_read_statements, local.resource_read_statements, [
      {
        Effect   = "Allow"
        Action   = "s3:PutObject"
        Resource = "${aws_s3_bucket.state.arn}/${local.state_key}"
      },
      {
        Effect   = "Allow"
        Action   = ["rum:CreateAppMonitor", "rum:UpdateAppMonitor", "rum:DeleteAppMonitor", "rum:TagResource", "rum:UntagResource"]
        Resource = local.rum_arn
      },
      {
        Effect   = "Allow"
        Action   = ["cognito-identity:UpdateIdentityPool", "cognito-identity:DeleteIdentityPool", "cognito-identity:SetIdentityPoolRoles", "cognito-identity:TagResource", "cognito-identity:UntagResource"]
        Resource = local.identity_pool_arn
      },
      {
        Effect   = "Allow"
        Action   = "cognito-identity:CreateIdentityPool"
        Resource = "*"
        Condition = {
          StringEquals = { "aws:RequestTag/Project" = "portfolio", "aws:RequestedRegion" = var.aws_region }
        }
      },
      {
        Effect = "Allow"
        Action = [
          "iam:DeleteRole", "iam:UpdateRole", "iam:UpdateRoleDescription", "iam:UpdateAssumeRolePolicy",
          "iam:PutRolePolicy", "iam:DeleteRolePolicy", "iam:TagRole", "iam:UntagRole"
        ]
        Resource = local.guest_role_arn
      },
      {
        Effect   = "Allow"
        Action   = ["iam:CreateRole", "iam:PutRolePermissionsBoundary"]
        Resource = local.guest_role_arn
        Condition = {
          StringEquals = { "iam:PermissionsBoundary" = aws_iam_policy.rum_guest_boundary.arn }
        }
      },
      {
        Effect   = "Allow"
        Action   = "iam:PassRole"
        Resource = local.guest_role_arn
        Condition = {
          StringEquals = { "iam:PassedToService" = "cognito-identity.amazonaws.com" }
        }
      }
    ])
  })
}
