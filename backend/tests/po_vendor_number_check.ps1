$ErrorActionPreference = "Stop"

# Get Auth Token
$loginBody = @{ username="admin"; password="admin123" } | ConvertTo-Json
$loginRes = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/auth/login" -Method Post -Body $loginBody -ContentType "application/json"
$token = $loginRes.data.access_token
$headers = @{ Authorization = "Bearer $token" }

Write-Host "1. Testing draft PO creation..."
$createBody = @{
    order_type = "inbound_po"
    notes = "Test PO for vendor number"
    currency = "USD"
} | ConvertTo-Json
$po = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders" -Method Post -Headers $headers -Body $createBody -ContentType "application/json"
$poId = $po.data.id
Write-Host "   PASSED: Draft PO created with ID $poId"

Write-Host "2. Testing updating draft PO with Vendor PO Number..."
$vpo = "VPO-CISCO-8899"
$updateBody = @{
    vendor_po_number = $vpo
} | ConvertTo-Json
$updatedPO = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId" -Method Put -Headers $headers -Body $updateBody -ContentType "application/json"
if ($updatedPO.data.vendor_po_number -ne $vpo) {
    throw "Assertion failed: expected vendor_po_number '$vpo', got '$($updatedPO.data.vendor_po_number)'"
}
Write-Host "   PASSED: Vendor PO number successfully updated to $vpo"

Write-Host "3. Testing order submission and approval..."
$null = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId/submit-approval" -Method Post -Headers $headers -ContentType "application/json"
$approvedPO = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId/approve" -Method Post -Headers $headers -ContentType "application/json"
Write-Host "   PASSED: Order approved with number $($approvedPO.data.order_number)"

Write-Host "4. Testing Vendor PO Number immutability after approval..."
$blocked = $false
try {
    $illegalUpdate = @{ vendor_po_number = "VPO-HACK-FAIL" } | ConvertTo-Json
    Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId" -Method Put -Headers $headers -Body $illegalUpdate -ContentType "application/json"
} catch {
    $blocked = $true
    Write-Host "   PASSED: Blocked modifying Vendor PO number after approval with status $($_.Exception.Response.StatusCode.value__)"
}
if (-not $blocked) {
    throw "Assertion failed: modifying Vendor PO number after approval was NOT blocked!"
}

Write-Host "5. Testing list orders includes Vendor PO Number..."
$listRes = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders?order_type=inbound_po" -Method Get -Headers $headers
$found = $listRes.data | Where-Object { $_.id -eq $poId }
if (-not $found -or $found.vendor_po_number -ne $vpo) {
    throw "Assertion failed: listed order does not have expected vendor_po_number '$vpo'"
}
Write-Host "   PASSED: Listed order has correct vendor_po_number ($vpo)"

Write-Host "`nAll Vendor PO Number lifecycle and immutability assertions passed 100%!"
