# The existing public website is managed in the dev workspace. Keep its current
# distribution and content; these settings make its custom domains public.
custom_domains = {
  dev = {
    names           = ["liberq.co.uk", "www.liberq.co.uk"]
    certificate_arn = "arn:aws:acm:us-east-1:844706634415:certificate/64c681c5-796a-4fc6-95e6-c2f2ecd37147"
    hosted_zone_id  = "Z04653052AM9UHGD37LS1"
  }
}
