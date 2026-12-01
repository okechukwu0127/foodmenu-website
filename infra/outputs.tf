output "environment" {
  value = local.env
}

output "website_url" {
  value = "https://${aws_cloudfront_distribution.site.domain_name}"
}

output "cloudfront_distribution_id" {
  value = aws_cloudfront_distribution.site.id
}

output "s3_bucket" {
  value = aws_s3_bucket.site.id
}

# For the admin API's settings (foodMenuAdminAPI .env): BLOG_S3_BUCKET is
# s3_bucket above, BLOG_CLOUDFRONT_DISTRIBUTION_ID is cloudfront_distribution_id.
output "blog_publisher_policy_json" {
  description = "Inline policy for the admin API's IAM user, so it can publish the blog."
  value       = local.blog_publisher_policy
}
