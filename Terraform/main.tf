#----------------------------------------------
# S3 Website for Portal
#----------------------------------------------
module "admin_dashboard" {
  source  = "terraform-aws-modules/s3-bucket/aws"
  version = "4.6.0"

  bucket = var.admin_dashboard_bucket_name

  website = {
    index_document = "index.html"
    error_document = "error.html"
  }

  attach_policy = true
  policy        = data.aws_iam_policy_document.admin_dashboard_bucket_policy.json


  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false

  tags = {
    Name        = "admin_dashboard"
    Environment = var.environment
  }

}

#----------------------------------------------
# S3 Bucket Policy For Website
#----------------------------------------------
data "aws_iam_policy_document" "admin_dashboard_bucket_policy" {
  statement {
    actions   = ["s3:GetObject"]
    resources = ["${module.admin_dashboard.s3_bucket_arn}/*"]
    principals {
      type        = "AWS"
      identifiers = ["*"]
    }
  }
}

#----------------------------------------------
# route53 DNS Zone
#----------------------------------------------

module "admin_dashboard_route53_zone" {
  source  = "terraform-aws-modules/route53/aws//modules/zones"
  version = "2.9.0"

  create = var.create_admin_dashboard_route53_zone

  zones = {
    "${var.admin_dashboard_bucket_name}" = {
      comment       = "Managed by Terraform for admin dashboard"
      force_destroy = false
      name          = var.admin_dashboard_bucket_name
      tags = {
        Name        = "admin_dashboard"
        Environment = var.environment
      }
    }
  }

}


# #----------------------------------------------
# # ACM Certificate
# #----------------------------------------------
module "admin_acm" {
  source  = "terraform-aws-modules/acm/aws"
  version = "5.0.1"

  create_certificate = var.create_admin_acm

  domain_name = var.admin_dashboard_bucket_name


  zone_id = try(module.admin_dashboard_route53_zone.route53_zone_zone_id[var.admin_dashboard_bucket_name], null)

  validation_method = "DNS"

  wait_for_validation = false

  tags = {
    Name        = var.admin_dashboard_bucket_name
    Terraform   = "true"
    environment = var.environment
  }
}

#----------------------------------------------

# output acm_certificate_arn
output "acm_certificate_arn" {
  value = module.admin_acm.acm_certificate_arn
}
