resource "aws_cloudwatch_metric_alarm" "web_running" {
  count = var.run_service ? 1 : 0

  alarm_name          = "${local.name}-web-not-running"
  alarm_description   = "The web service has fewer running tasks than desired."
  namespace           = "ECS/ContainerInsights"
  metric_name         = "RunningTaskCount"
  statistic           = "Minimum"
  period              = 60
  evaluation_periods  = 5
  comparison_operator = "LessThanThreshold"
  threshold           = var.web_desired_count
  treat_missing_data  = "breaching"
  alarm_actions       = [local.foundation.alerts_topic_arn]
  ok_actions          = [local.foundation.alerts_topic_arn]

  dimensions = {
    ClusterName = local.foundation.ecs_cluster_name
    ServiceName = aws_ecs_service.web[0].name
  }
}

resource "aws_cloudwatch_metric_alarm" "web_unhealthy" {
  count = var.run_service ? 1 : 0

  alarm_name          = "${local.name}-web-unhealthy"
  alarm_description   = "The load balancer sees no healthy web target."
  namespace           = "AWS/ApplicationELB"
  metric_name         = "HealthyHostCount"
  statistic           = "Minimum"
  period              = 60
  evaluation_periods  = 5
  comparison_operator = "LessThanThreshold"
  threshold           = 1
  treat_missing_data  = "breaching"
  alarm_actions       = [local.foundation.alerts_topic_arn]
  ok_actions          = [local.foundation.alerts_topic_arn]

  dimensions = {
    LoadBalancer = local.foundation.alb_arn_suffix
    TargetGroup  = aws_lb_target_group.web.arn_suffix
  }
}

resource "aws_cloudwatch_metric_alarm" "web_5xx" {
  count = var.run_service ? 1 : 0

  alarm_name          = "${local.name}-web-5xx"
  alarm_description   = "The web app returned more than 20 server errors in 5 minutes."
  namespace           = "AWS/ApplicationELB"
  metric_name         = "HTTPCode_Target_5XX_Count"
  statistic           = "Sum"
  period              = 300
  evaluation_periods  = 1
  comparison_operator = "GreaterThanThreshold"
  threshold           = 20
  treat_missing_data  = "notBreaching"
  alarm_actions       = [local.foundation.alerts_topic_arn]
  ok_actions          = [local.foundation.alerts_topic_arn]

  dimensions = {
    LoadBalancer = local.foundation.alb_arn_suffix
    TargetGroup  = aws_lb_target_group.web.arn_suffix
  }
}
