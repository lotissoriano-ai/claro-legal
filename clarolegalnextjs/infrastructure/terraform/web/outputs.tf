output "ecr_repository_url" {
  value = aws_ecr_repository.web.repository_url
}

output "secret_name" {
  value = aws_secretsmanager_secret.web.name
}

output "log_group" {
  value = aws_cloudwatch_log_group.web.name
}

output "app_url" {
  value = local.app_url
}

output "service" {
  value = [for service in aws_ecs_service.web : service.name]
}
