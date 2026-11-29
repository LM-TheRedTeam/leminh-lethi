$ErrorActionPreference = 'Stop'
$root = $PSScriptRoot
$extensions = @('.jpg','.jpeg','.png','.webp','.avif','.gif')
$files = @(Get-ChildItem -LiteralPath (Join-Path $root 'album') -File -Recurse | Where-Object { $extensions -contains $_.Extension.ToLowerInvariant() } | ForEach-Object { $_.FullName.Substring($root.Length + 1).Replace('\','/') } | Sort-Object)
$json = ConvertTo-Json -InputObject $files -Compress
[System.IO.File]::WriteAllText((Join-Path $root 'album-list.js'), ('window.ALBUM_PHOTOS = ' + $json + ';' + "`n"), (New-Object System.Text.UTF8Encoding($false)))
Write-Host ("Album updated: " + $files.Count + " photo(s). Refresh index.html.")
