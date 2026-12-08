# Uploads all 22 podcast MP3 files to GitHub Release `v1.0-podcasts` on RustamLevkovski/lead_prep_path
# so https://lead-prep-path.onrender.com/podcasts streams every episode with native HTTP Range seeking!
#
# Prerequisite (one-time):
#   gh auth login
#
# Then run:
#   .\lead-prep-app\scripts\upload-podcasts-release.ps1

$ErrorActionPreference = "Stop"
$Repo = "RustamLevkovski/lead_prep_path"
$Tag = "v1.0-podcasts"
$PodcastsDir = Join-Path $PSScriptRoot "..\..\Podcasts"

$mp3Files = Get-ChildItem -Path $PodcastsDir -Recurse -Filter "*.mp3" | ForEach-Object { $_.FullName }
Write-Host "Found $($mp3Files.Count) MP3 files to upload to $Repo release $Tag..."

$exists = gh release view $Tag --repo $Repo 2>$null
if (-not $?) {
  gh release create $Tag --repo $Repo --title "LeadScape Podcasts Audio Assets (22 Episodes)" --notes "Audio MP3 files for LeadScape EPAM Lead (L4) Podcast Player (16 EN + 6 RU episodes)."
}

gh release upload $Tag @mp3Files --repo $Repo --clobber
Write-Host "Done! All $($mp3Files.Count) podcast MP3s are now live for streaming on https://lead-prep-path.onrender.com/podcasts"
