# Values published by the backend foundation stack under /claro/prod/foundation/*.

locals {
  foundation_keys = [
    "vpc_id",
    "app_subnet_ids",
    "sg_web",
    "ecs_cluster_arn",
    "ecs_cluster_name",
    "service_connect_namespace",
    "https_listener_arn",
    "alb_arn_suffix",
    "kms_logs_arn",
    "kms_secrets_arn",
    "alerts_topic_arn",
    "app_domain",
  ]
}

data "aws_ssm_parameter" "foundation" {
  for_each = toset(local.foundation_keys)
  name     = "/${var.project}/${var.environment}/foundation/${each.key}"
}

# These are IDs, ARNs and hostnames, not credentials. Secret values live only in Secrets Manager.
locals {
  foundation     = { for key, param in data.aws_ssm_parameter.foundation : key => nonsensitive(param.value) }
  app_subnet_ids = split(",", local.foundation.app_subnet_ids)
  app_url        = "https://${local.foundation.app_domain}"
}
