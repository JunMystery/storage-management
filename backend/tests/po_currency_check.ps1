# Self-check for per-order currency, immutability after approval, and supported currencies
$ErrorActionPreference = "Stop"

$baseUrl = "http://localhost:11259"
$login = Invoke-RestMethod -Uri "$baseUrl/api/v1/auth/login" -Method Post -Body (@{ username="admin"; password="admin123" } | ConvertTo-Json) -ContentType "application/json"
$headers = @{ "Authorization" = "Bearer $($login.data.access_token)" }

Write-Host "1. Testing PO creation with VND currency..."
$createVndBody = @{
    order_type = "inbound_po"
    status = "draft"
    currency = "VND"
    notes = "Test PO in VND"
} | ConvertTo-Json
$poVndRes = Invoke-RestMethod -Uri "$baseUrl/api/v1/orders" -Method Post -Headers $headers -Body $createVndBody -ContentType "application/json"
$poVnd = if ($poVndRes.data) { $poVndRes.data } else { $poVndRes }
if ($poVnd.currency -ne "VND") {
    throw "Expected currency to be VND, got $($poVnd.currency)"
}
Write-Host "   PASSED: PO created with VND ($($poVnd.id))"

Write-Host "2. Testing draft PO currency update (VND -> USD)..."
$updateCurrencyBody = @{
    currency = "USD"
    notes = "Updated to USD"
} | ConvertTo-Json
$poUpRes = Invoke-RestMethod -Uri "$baseUrl/api/v1/orders/$($poVnd.id)" -Method Put -Headers $headers -Body $updateCurrencyBody -ContentType "application/json"
$poUpdated = if ($poUpRes.data) { $poUpRes.data } else { $poUpRes }
if ($poUpdated.currency -ne "USD") {
    throw "Expected currency to be USD, got $($poUpdated.currency)"
}
Write-Host "   PASSED: Draft PO currency successfully updated to USD"

Write-Host "3. Testing invalid currency rejection..."
$invalidCurrencyBody = @{
    currency = "EUR"
} | ConvertTo-Json
$threwError = $false
try {
    Invoke-RestMethod -Uri "$baseUrl/api/v1/orders/$($poVnd.id)" -Method Put -Headers $headers -Body $invalidCurrencyBody -ContentType "application/json"
} catch {
    $threwError = $true
    Write-Host "   PASSED: Rejected invalid currency EUR with status $($_.Exception.Response.StatusCode.value__)"
}
if (-not $threwError) {
    throw "Expected error when updating currency to EUR, but request succeeded!"
}

Write-Host "4. Testing order approval..."
$appRes = Invoke-RestMethod -Uri "$baseUrl/api/v1/orders/$($poVnd.id)/approve" -Method Post -Headers $headers
$approvedPO = if ($appRes.data) { $appRes.data } else { $appRes }
if ($approvedPO.status -ne "approved") {
    throw "Expected status to be approved, got $($approvedPO.status)"
}
if ($approvedPO.currency -ne "USD") {
    throw "Expected currency to remain USD after approval, got $($approvedPO.currency)"
}
Write-Host "   PASSED: Order approved with number $($approvedPO.order_number)"

Write-Host "5. Testing currency immutability after approval stage..."
$modifyAfterApprovalBody = @{
    currency = "VND"
} | ConvertTo-Json
$threwLockError = $false
try {
    Invoke-RestMethod -Uri "$baseUrl/api/v1/orders/$($poVnd.id)" -Method Put -Headers $headers -Body $modifyAfterApprovalBody -ContentType "application/json"
} catch {
    $threwLockError = $true
    Write-Host "   PASSED: Blocked modifying currency after approval with status $($_.Exception.Response.StatusCode.value__)"
}
if (-not $threwLockError) {
    throw "Expected error when modifying currency after approval, but request succeeded!"
}

Write-Host "6. Testing list orders includes currency..."
$listRes = Invoke-RestMethod -Uri "$baseUrl/api/v1/orders?type=inbound_po" -Method Get -Headers $headers
$list = if ($listRes.data) { $listRes.data } else { $listRes }
$found = $list | Where-Object { $_.id -eq $poVnd.id }
if (-not $found) {
    throw "Could not find PO in list response"
}
if ($found.currency -ne "USD") {
    throw "Expected listed PO currency to be USD, got $($found.currency)"
}
Write-Host "   PASSED: Listed order has correct currency ($($found.currency))"

Write-Host "`nAll per-order currency assertions passed 100%!"
