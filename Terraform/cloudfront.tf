locals {
  env          = var.environment
  s3_origin_id = "${local.env}-Origin"
}


resource "aws_cloudfront_origin_access_identity" "origin_access_identity" {
  comment = local.env
}



resource "aws_cloudfront_distribution" "s3_distribution" {
  origin {
    domain_name = module.admin_dashboard.s3_bucket_bucket_regional_domain_name

    origin_id = local.s3_origin_id

    s3_origin_config {
      origin_access_identity = aws_cloudfront_origin_access_identity.origin_access_identity.cloudfront_access_identity_path
    }
  }

  enabled             = true
  is_ipv6_enabled     = true
  default_root_object = "index.html"
  aliases             = [var.admin_dashboard_bucket_name]


  default_cache_behavior {
    allowed_methods  = ["GET", "HEAD"]
    cached_methods   = ["GET", "HEAD"]
    target_origin_id = local.s3_origin_id

    forwarded_values {
      query_string = false

      cookies {
        forward = "none"
      }
    }

    viewer_protocol_policy = "redirect-to-https" #"https-only" #"allow-all"
    min_ttl                = 0
    default_ttl            = 3600
    max_ttl                = 86400
  }


  restrictions {
    geo_restriction {
      restriction_type = "none"
    }
  }

  tags = {
    Environment = local.env
  }

  viewer_certificate {
    acm_certificate_arn      = module.admin_acm.acm_certificate_arn
    ssl_support_method       = "sni-only"
    minimum_protocol_version = "TLSv1.2_2019"
  }

  custom_error_response {
    error_code         = "403"
    response_code      = "200"
    response_page_path = "/index.html"

  }

}

output "cloudfront_domain_name" {
  value = aws_cloudfront_distribution.s3_distribution.domain_name
}


module "cloudfront_r53_records" {
  source  = "terraform-aws-modules/route53/aws//modules/records"
  version = "3.1.0"

  zone_name = sort(keys(module.admin_dashboard_route53_zone.route53_zone_zone_id))[0]

  records = [
    {
      name = ""
      type = "A"
      alias = {
        name                   = aws_cloudfront_distribution.s3_distribution.domain_name
        zone_id                = aws_cloudfront_distribution.s3_distribution.hosted_zone_id
        evaluate_target_health = false
      }
    }
  ]


}
