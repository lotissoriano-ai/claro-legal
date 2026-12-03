terraform {
  backend "s3" {
    bucket       = "claro-tf-stage"
    key          = "prod/web/terraform.tfstate"
    region       = "us-east-1"
    profile      = "claro"
    encrypt      = true
    use_lockfile = true
  }
}
