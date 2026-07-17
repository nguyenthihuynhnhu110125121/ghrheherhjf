$apiKey = '479d724c77450b0ec97fb259a68d135db6ff4f18'
$headers = @{
    'X-API-KEY' = $apiKey
    'Content-Type' = 'application/json'
}

$queries = @(
    @{ slug = 'okombok'; q = 'lễ hội Ok Om Bok Trà Vinh' },
    @{ slug = 'cholchnamthmay'; q = 'lễ hội Chôl Chnăm Thmây Trà Vinh' },
    @{ slug = 'senenolta'; q = 'lễ Sene Dolta Trà Vinh' },
    @{ slug = 'vulan'; q = 'Vu Lan Thắng Hội Cầu Ngang Trà Vinh' }
)

$dstDir = 'd:\TraVinh\assets\images'

foreach ($item in $queries) {
    Write-Host "Searching for: $($item.q)"
    $body = @{ q = $item.q } | ConvertTo-Json
    
    try {
        $response = Invoke-RestMethod -Uri 'https://google.serper.dev/images' -Method Post -Headers $headers -Body $body
        
        $count = 1
        foreach ($img in $response.images) {
            if ($count -gt 3) { break }
            
            $url = $img.imageUrl
            $ext = [System.IO.Path]::GetExtension($url)
            if ([string]::IsNullOrEmpty($ext) -or $ext.Length -gt 5) { $ext = '.jpg' }
            $ext = '.jpg' # Force save as jpg since script expects it
            
            $dest = Join-Path $dstDir "$($item.slug)$count$ext"
            
            try {
                Invoke-WebRequest -Uri $url -OutFile $dest -TimeoutSec 15
                Write-Host "  Downloaded: $dest"
                $count++
            } catch {
                Write-Host "  Failed to download $url"
            }
        }
    } catch {
        Write-Host "Failed API call for $($item.q)"
    }
}
