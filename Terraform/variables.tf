variable "admin_dashboard_bucket_name" {

}

variable "environment" {}

variable "create_admin_dashboard_route53_zone" {
  type = bool
}

variable "create_admin_acm" {
  type = bool
}

