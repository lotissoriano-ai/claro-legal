# Only the secret container lives here. Values are written with the AWS CLI so
# they never appear in Terraform code, plans or state.

resource "aws_secretsmanager_secret" "web" {
  name                    = "${var.project}/${var.environment}/web"
  description             = "Next.js web app. JSON keys: PROPELAUTH_API_KEY, PROPELAUTH_VERIFIER_KEY, AUTH_AUDIT_INGEST_SECRET (same value as claro/prod/access-api)"
  kms_key_id              = local.foundation.kms_secrets_arn
  recovery_window_in_days = var.secret_recovery_days

  lifecycle {
    prevent_destroy = true
  }
}
