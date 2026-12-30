resource "aws_ecs_task_definition" "web" {
  family                   = "${local.name}-web"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = var.web_cpu
  memory                   = var.web_memory
  execution_role_arn       = aws_iam_role.exec.arn
  task_role_arn            = aws_iam_role.task.arn

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }

  # Root filesystem stays writable: Next.js writes its image and fetch cache under .next/cache.
  # Empty lists match what ECS stores, so plans stay clean.
  container_definitions = jsonencode([{
    name           = "web"
    image          = "${aws_ecr_repository.web.repository_url}:${var.image_tag}"
    essential      = true
    portMappings   = [{ name = "http", containerPort = 3000, protocol = "tcp", appProtocol = "http" }]
    mountPoints    = []
    systemControls = []
    volumesFrom    = []

    linuxParameters = {
      initProcessEnabled = true
      capabilities       = { add = [], drop = ["ALL"] }
    }

    healthCheck = {
      command     = ["CMD", "wget", "-q", "-O", "/dev/null", "http://127.0.0.1:3000/api/health"]
      interval    = 15
      timeout     = 5
      retries     = 3
      startPeriod = 30
    }

    environment = concat([
      { name = "HOSTNAME", value = "0.0.0.0" },
      { name = "NEXT_PUBLIC_APP_URL", value = local.app_url },
      { name = "APP_PUBLIC_URL", value = local.app_url },
      { name = "NEXT_PUBLIC_AUTH_URL", value = var.propelauth_auth_url },
      { name = "PROPELAUTH_REDIRECT_URI", value = "${local.app_url}/api/auth/callback" },
      { name = "ACCESS_API_URL", value = "http://access-api:8000" },
      { name = "CASE_API_URL", value = "http://case-api:8000" },
      ], var.documents_api_url == "" ? [] : [
      { name = "DOCUMENTS_API_URL", value = var.documents_api_url },
      ], var.notification_service_url == "" ? [] : [
      { name = "NOTIFICATION_SERVICE_URL", value = var.notification_service_url },
    ])

    secrets = [
      { name = "PROPELAUTH_API_KEY", valueFrom = "${aws_secretsmanager_secret.web.arn}:PROPELAUTH_API_KEY::" },
      { name = "PROPELAUTH_VERIFIER_KEY", valueFrom = "${aws_secretsmanager_secret.web.arn}:PROPELAUTH_VERIFIER_KEY::" },
      { name = "AUTH_AUDIT_INGEST_SECRET", valueFrom = "${aws_secretsmanager_secret.web.arn}:AUTH_AUDIT_INGEST_SECRET::" },
    ]

    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.web.name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "app"
      }
    }
  }])
}

resource "aws_lb_target_group" "web" {
  name                 = "${local.name}-web"
  port                 = 3000
  protocol             = "HTTP"
  target_type          = "ip"
  vpc_id               = local.foundation.vpc_id
  deregistration_delay = 30

  health_check {
    path                = "/api/health"
    matcher             = "200"
    interval            = 15
    timeout             = 5
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }
}

# Requests for the app domain go to Next.js. Webhooks (priority 10, services stack) match first;
# any other Host header, such as the raw load balancer name, still gets the listener's 404.
resource "aws_lb_listener_rule" "web" {
  count = var.run_service ? 1 : 0

  listener_arn = local.foundation.https_listener_arn
  priority     = 100

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.web.arn
  }

  condition {
    host_header {
      values = [local.foundation.app_domain]
    }
  }
}

resource "aws_ecs_service" "web" {
  count = var.run_service ? 1 : 0

  name                               = "web"
  cluster                            = local.foundation.ecs_cluster_arn
  task_definition                    = aws_ecs_task_definition.web.arn
  desired_count                      = var.web_desired_count
  launch_type                        = "FARGATE"
  platform_version                   = "LATEST"
  deployment_minimum_healthy_percent = 100
  deployment_maximum_percent         = 200
  enable_execute_command             = false
  propagate_tags                     = "SERVICE"
  wait_for_steady_state              = true
  health_check_grace_period_seconds  = 60

  network_configuration {
    subnets          = local.app_subnet_ids
    security_groups  = [local.foundation.sg_web]
    assign_public_ip = false
  }

  deployment_circuit_breaker {
    enable   = true
    rollback = true
  }

  # Client only: lets Next.js resolve access-api and case-api; nothing connects to web this way.
  service_connect_configuration {
    enabled   = true
    namespace = local.foundation.service_connect_namespace

    log_configuration {
      log_driver = "awslogs"
      options = {
        awslogs-group         = aws_cloudwatch_log_group.web.name
        awslogs-region        = var.aws_region
        awslogs-stream-prefix = "service-connect"
      }
    }
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.web.arn
    container_name   = "web"
    container_port   = 3000
  }

  depends_on = [aws_lb_listener_rule.web]
}
