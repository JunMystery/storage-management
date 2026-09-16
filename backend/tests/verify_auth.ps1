$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Net.Http

$baseUrl = "http://localhost:11259"
$login = Invoke-RestMethod -Uri "$baseUrl/api/v1/auth/login" -Method Post -Body (@{ username="admin"; password="admin123" } | ConvertTo-Json) -ContentType "application/json"
$token = $login.data.access_token

Write-Host "1. Testing Header Auth (Authorization: Bearer <token>)..."
$hRes = Invoke-RestMethod -Uri "$baseUrl/api/v1/invoices" -Headers @{ Authorization = "Bearer $token" }
Write-Host "   PASSED: Status 200 OK, invoices returned"

Write-Host "2. Testing Query Param Auth (?token=<token>)..."
$qRes = Invoke-RestMethod -Uri "$baseUrl/api/v1/invoices?token=$token"
Write-Host "   PASSED: Status 200 OK, invoices returned"

Write-Host "3. Testing Missing Auth (expect 401)..."
$unauthCaught = $false
try {
    Invoke-RestMethod -Uri "$baseUrl/api/v1/invoices"
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401) {
        $unauthCaught = $true
        Write-Host "   PASSED: Caught expected 401 Unauthorized"
    } else {
        throw "Expected 401, got $statusCode"
    }
}
if (-not $unauthCaught) {
    throw "Request without token succeeded unexpectedly!"
}

Write-Host "4. Testing Invalid Token Auth (expect 401)..."
$invalidCaught = $false
try {
    Invoke-RestMethod -Uri "$baseUrl/api/v1/invoices?token=invalid_token_here"
} catch {
    $statusCode = $_.Exception.Response.StatusCode.value__
    if ($statusCode -eq 401) {
        $invalidCaught = $true
        Write-Host "   PASSED: Caught expected 401 for invalid token"
    } else {
        throw "Expected 401, got $statusCode"
    }
}
if (-not $invalidCaught) {
    throw "Request with invalid token succeeded unexpectedly!"
}

Write-Host "5. Testing Invoice File Download with Query Param Auth (?token=<token>)..."
$orders = (Invoke-RestMethod -Uri "$baseUrl/api/v1/orders" -Headers @{ Authorization = "Bearer $token" }).data
if ($orders.Count -gt 0) {
    $orderId = $orders[0].id
    $testFilePath = [System.IO.Path]::GetTempFileName() + ".xml"
    [System.IO.File]::WriteAllText($testFilePath, "<invoice><number>INV-QUERY-TEST</number></invoice>")

    $client = New-Object System.Net.Http.HttpClient
    $client.DefaultRequestHeaders.Authorization = New-Object System.Net.Http.Headers.AuthenticationHeaderValue("Bearer", $token)
    $form = New-Object System.Net.Http.MultipartFormDataContent
    $form.Add((New-Object System.Net.Http.StringContent("INV-QUERY-TEST-" + (Get-Random))), "invoice_number")
    $form.Add((New-Object System.Net.Http.StringContent("Query Test Entity")), "entity_name")
    $form.Add((New-Object System.Net.Http.StringContent("250.00")), "total_amount")
    $form.Add((New-Object System.Net.Http.StringContent("USD")), "currency")
    $fileBytes = [System.IO.File]::ReadAllBytes($testFilePath)
    $byteContent = New-Object System.Net.Http.ByteArrayContent($fileBytes, 0, $fileBytes.Length)
    $byteContent.Headers.ContentType = New-Object System.Net.Http.Headers.MediaTypeHeaderValue("application/xml")
    $form.Add($byteContent, "file", "invoice.xml")

    $uploadRes = $client.PostAsync("$baseUrl/api/v1/orders/$orderId/invoices", $form).Result
    $uploadText = $uploadRes.Content.ReadAsStringAsync().Result
    $uploadBody = $uploadText | ConvertFrom-Json
    $invoiceId = if ($uploadBody.data) { $uploadBody.data.id } else { $uploadBody.id }

    # Test downloading with ?token=<token>
    $dlClient = New-Object System.Net.Http.HttpClient
    $dlRes = $dlClient.GetAsync("$baseUrl/api/v1/invoices/$invoiceId/file?token=$token").Result
    if ($dlRes.StatusCode -ne [System.Net.HttpStatusCode]::OK) {
        throw "Failed to download invoice file using ?token=: $($dlRes.StatusCode)"
    }
    $dlText = $dlRes.Content.ReadAsStringAsync().Result
    if ($dlText -notmatch "INV-QUERY-TEST") {
        throw "Downloaded content did not match expected XML content"
    }
    Write-Host "   PASSED: File downloaded successfully via ?token= with status 200"

    # Test downloading without token -> 401
    $noTokenRes = $dlClient.GetAsync("$baseUrl/api/v1/invoices/$invoiceId/file").Result
    if ($noTokenRes.StatusCode -ne [System.Net.HttpStatusCode]::Unauthorized) {
        throw "Expected 401 Unauthorized for invoice download without token, got $($noTokenRes.StatusCode)"
    }
    Write-Host "   PASSED: File download without token rejected with 401"

    [System.IO.File]::Delete($testFilePath)
} else {
    Write-Host "   SKIPPED file download test (no orders available)"
}

Write-Host "6. Testing Empty Bearer Header Fallback to Query Token..."
$fallbackRes = Invoke-RestMethod -Uri "$baseUrl/api/v1/invoices?token=$token" -Headers @{ Authorization = "Bearer " }
if ($fallbackRes.data) {
    Write-Host "   PASSED: Empty Bearer header successfully fell back to query param token"
} else {
    throw "Empty Bearer header failed to fall back to query param token"
}

Write-Host "`nAll Auth tests passed successfully 100%!"
