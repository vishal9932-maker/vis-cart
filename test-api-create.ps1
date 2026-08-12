$loginRes = Invoke-RestMethod -Uri "http://localhost:5001/api/v1/auth/login" -Method Post -Body '{"email":"seller@viscart.com","password":"seller123"}' -ContentType "application/json"
$headers = @{ "Authorization" = "Bearer $($loginRes.token)"; "Content-Type" = "application/json" }
$body = '{"name":"Test API Product","description":"API Desc","price":12000,"sku":"API-SKU-999","stock":15,"categoryId":"cat-mobiles","images":["https://example.com/image.jpg"]}'
$createRes = Invoke-RestMethod -Uri "http://localhost:5001/api/v1/products" -Method Post -Headers $headers -Body $body
$createRes | ConvertTo-Json -Depth 5 | Out-File -FilePath "create-output.txt" -Encoding utf8
