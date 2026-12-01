# ---------------- Blog (liberq.co.uk/blog) ----------------
# The blog's pages are written by the admin API (foodMenuAdminAPI, content
# service), not by this deploy: Terraform only uploads the template
# (blog/_template.html) and the CSS/JS/fonts it uses.

locals {
  blog_assets      = fileset(local.site_dir, "assets/blog/**")
  blog_assets_hash = sha1(join("", [for f in sort(tolist(local.blog_assets)) : filemd5("${local.site_dir}/${f}")]))
}

# Published blog pages keep pointing at the asset files they were built with,
# until the admin API rebuilds them with the new template (it checks every few
# minutes). So blog assets are copied up and never deleted: old versions stay,
# a few KB each.
resource "terraform_data" "blog_assets" {
  triggers_replace = [local.blog_assets_hash]

  provisioner "local-exec" {
    command = length(local.blog_assets) == 0 ? "true" : "aws s3 cp '${local.site_dir}/assets/blog' 's3://${aws_s3_bucket.site.id}/assets/blog' --recursive --only-show-errors --cache-control 'public, max-age=31536000, immutable' --profile ${var.aws_profile}"
  }
}

# What the admin API needs to publish: its own part of the bucket, and clearing
# CloudFront's copy after a change. The deploy profile (PowerUserAccess) can't
# create IAM policies or users, so this is only written out: paste it as the
# inline policy of the admin API's IAM user in the console
# (terraform output -raw blog_publisher_policy_json).
locals {
  blog_publisher_policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid      = "BlogPages"
        Effect   = "Allow"
        Action   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
        Resource = "${aws_s3_bucket.site.arn}/blog/*"
      },
      {
        # Lets a missing file read as "not found" rather than "access denied".
        Sid       = "BlogList"
        Effect    = "Allow"
        Action    = "s3:ListBucket"
        Resource  = aws_s3_bucket.site.arn
        Condition = { StringLike = { "s3:prefix" = ["blog/*"] } }
      },
      {
        Sid      = "BlogInvalidate"
        Effect   = "Allow"
        Action   = "cloudfront:CreateInvalidation"
        Resource = aws_cloudfront_distribution.site.arn
      },
    ]
  })
}
