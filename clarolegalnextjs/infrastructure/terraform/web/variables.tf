variable "aws_account_id" {
  description = "AWS account ID. Terraform refuses to run against any other account."
  type        = string

  validation {
    condition     = can(regex("^[0-9]{12}$", var.aws_account_id))
    error_message = "aws_account_id must be the 12-digit AWS account ID."
  }
}

variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "aws_profile" {
  description = "Local AWS CLI profile. Set to an empty string in CI, where OIDC credentials come from the environment."
  type        = string
  default     = "claro"
}

variable "project" {
  type    = string
  default = "claro"
}

variable "environment" {
  type    = string
  default = "prod"
}

variable "log_retention_days" {
  type    = number
  default = 90
}

variable "ecr_keep_images" {
  type    = number
  default = 20
}

variable "secret_recovery_days" {
  type    = number
  default = 30
}

# Runtime

variable "image_tag" {
  description = "Git commit tag of the web image in ECR. Changing it and applying deploys that version."
  type        = string
  default     = "0000000"

  validation {
    condition     = can(regex("^[0-9a-f]{7,40}$", var.image_tag))
    error_message = "image_tag must be a git commit hash."
  }
}

variable "propelauth_auth_url" {
  description = "PropelAuth auth URL. Must match the value the image was built with."
  type        = string

  validation {
    condition     = can(regex("^https://", var.propelauth_auth_url))
    error_message = "propelauth_auth_url must start with https://."
  }
}

variable "documents_api_url" {
  description = "Documents API address (http://documents-api:8000). Empty hides PDFs in the app; set it only once the documents service is running."
  type        = string
  default     = ""
}

variable "notification_service_url" {
  description = "notification-service address (http://notification-service:8000). Empty until notification-service is running; required for WhatsApp webhook proxy and reminders."
  type        = string
  default     = ""
}

variable "web_cpu" {
  type    = number
  default = 512
}

variable "web_memory" {
  type    = number
  default = 1024
}

variable "web_desired_count" {
  type    = number
  default = 1
}

variable "run_service" {
  description = "false: create everything except the running service, so the image and secret can be prepared first."
  type        = bool
  default     = false
}
