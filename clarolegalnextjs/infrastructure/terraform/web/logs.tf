resource "aws_cloudwatch_log_group" "web" {
  name              = "/${var.project}/${var.environment}/web"
  retention_in_days = var.log_retention_days
  kms_key_id        = local.foundation.kms_logs_arn
}
