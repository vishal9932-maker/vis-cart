$loginRes = Invoke-RestMethod -Uri "http://localhost:5001/api/v1/auth/login" -Method Post -Body '{"email":"seller@viscart.com","password":"seller123"}' -ContentType "application/json"
$headers = @{ "Authorization" = "Bearer $($loginRes.token)" }
$productsRes = Invoke-RestMethod -Uri "http://localhost:5001/api/v1/products" -Method Get -Headers $headers
$productsRes | ConvertTo-Json -Depth 5 | Out-File -FilePath "get-output.txt" -Encoding utf8
