# Google Ads creative review

**[Open the interactive 40-ad sample](https://lookfree.github.io/google-ads-creative-review/)** · No sign-in or download required.

All 40 Notion ads in this historical sample were last seen on December 3, 2026. Only 12 first appeared during the seven days ending on that date. Compare the two weeks, filter by format and open the original Google ads. Download the filtered CSV to record each opening, offer and call to action.

The demo runs entirely in your browser. Use the offline viewer below to review your own export or print a report for each client. The optional [live Apify example](https://apify.com/adscope-data/google-ads-transparency-scraper/examples/find-competitor-google-ads-by-first-shown-date-and-format) runs a paid Actor from AdScope Data and can use your Apify allowance.

[Download the offline viewer and examples (ZIP)](https://github.com/lookfree/google-ads-creative-review/archive/refs/heads/main.zip) · [Inspect the 40 sample rows](notion-ads-2026-12-03.csv)

## Try it offline

1. Download and unzip the archive above. Open `creative-review.html` in a browser. It includes all 40 sample ads, so you can start without importing a file.
2. Choose **Latest 7 days in export**. All 40 ads were last seen on December 3, 2026. Only 12 first appeared between November 27 and December 3 UTC. All 12 were videos. Click a numbered link to check the original ad online.
3. Compare the opening shot, the offer and the call to action. Use **Print / save PDF** to share the filtered report with a client.

The viewer includes a historical sample of 40 distinct Notion Labs creatives collected on December 3, 2026. The largest three of 17 groups account for 22 creatives.

| First shown in UTC | Format | Creatives | Review question |
| --- | --- | ---: | --- |
| Dec 1, 2026 | Video | 12 | Which opening shots changed? |
| Jun 18, 2026 | Video | 6 | Is the same offer still visible in December? |
| Aug 26, 2026 | Image | 4 | Which elements stay consistent across layouts? |

The snapshot covers a single page of results. Dates reflect Google's observations. They cannot establish spend, targeting, performance or the exact launch date of a campaign. Individual source links can change.

## Prepare a weekly client report

Choose an advertiser and set **First shown from** and **Through**. Both dates are included in UTC. The seven-day shortcut ends on the latest `lastShown` date for the selected advertiser in the file, which can be earlier than today. Check the dates above the totals before sharing.

Switching advertisers keeps the dates and format fixed for a like-for-like review. Select **All dates** to clear the dates or click the shortcut again to use the new advertiser’s latest week. Loading a new file resets the filters.

**Print / save PDF** includes all matching groups for the selected advertiser. The heading carries the advertiser ID, format and period. Check the import warnings before sharing. A zero count means no matching records in this export. The sample or your run may cover only part of an advertiser’s history.

## Bring your own CSV or JSON

Choose **Open CSV or JSON** or **Paste data**. The viewer works locally without a login. It sends no analytics or file contents. Links to Google and Apify open only when you click them.

Use a CSV with column names or a JSON array of records under 12 MB. Include these fields in a one-time export.

| Field | Example or expected value |
| --- | --- |
| `advertiserName` | Notion Labs, Inc |
| `format` | `TEXT`, `VIDEO` or `IMAGE` |
| `firstShown`, `lastShown` | UTC timestamps such as `2026-12-01T08:05:20Z` |
| `adUrl` | Google Ads Transparency Center link to one advertiser and creative |

If provided, `advertiserId` and `creativeId` must match the link. The viewer merges repeated advertiser and creative ID pairs across the file, including across regions. Use separate files for country comparisons. The report flags skipped and duplicate rows.

## Get fresh data

We build the [Google Ads Transparency Scraper & Daily Ad Monitor](https://apify.com/adscope-data/google-ads-transparency-scraper) at AdScope Data. The viewer and included sample are free to explore. Running our Actor on Apify uses your account's allowance and can incur [pay-per-event charges](https://apify.com/adscope-data/google-ads-transparency-scraper/pricing).

1. Open the [40-ad example](https://apify.com/adscope-data/google-ads-transparency-scraper/examples/find-competitor-google-ads-by-first-shown-date-and-format). Find a competitor in [Google's Ads Transparency Center](https://adstransparency.google.com/) and copy the `AR…` identifier from the advertiser page URL.
2. Replace the example advertiser ID. Check the **$0.10 event cap** before running. The example requests up to 40 ads, with extra details and monitoring off.
3. Export the one-time results as CSV or JSON. Open them in the viewer. Set the first shown dates in the viewer to find the week’s new creatives. The Actor's date range also includes older ads shown during that week.

## Optional n8n workflow

In n8n, choose [Import from File](https://docs.n8n.io/workflows/export-import/) and select `n8n-google-ads-review.json` from the unzipped [example pack](https://github.com/lookfree/google-ads-creative-review/archive/refs/heads/main.zip). This workflow makes a live Apify request when manually executed. It has no schedule.

1. Open **Fetch up to 40 Google ads**. In n8n Credentials, create a Header Auth credential with name `Authorization` and value `Bearer YOUR_APIFY_TOKEN`. Select it in the node. Keep the token out of the workflow file, source control and screenshots.
2. Set the advertiser ID in the JSON body. Check `maxTotalChargeUsd` in the query parameters before running. The supplied value is `0.10`.
3. Execute once and review the last node's grouped results and `sourceLinks`. To use the HTML viewer, export the raw rows from the HTTP step. The grouped summary is already aggregated.
4. If the request times out, check the run in Apify before retrying. Another request can start a second billable run.

## Verify the sample

Run `node verify.mjs` with Node.js 22 or later. No packages or credentials are required. The checks compare the CSV with the embedded sample, exercise filtering, pagination and duplicate handling, and run the n8n grouping code on the sample. They also inspect the [API request](https://docs.apify.com/api/v2/actor-run-sync-get-dataset-items-post) settings. They do not start n8n or call Apify.

This independent example is maintained by AdScope Data. Google and Notion are referenced for the public data source and example advertiser. Neither sponsors this project.
