# Self-check for PO Assets & Batch Serial Numbers with SKU-scoped uniqueness
$ErrorActionPreference = "Stop"

$login = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/auth/login" -Method Post -Body (@{ username="admin"; password="admin123" } | ConvertTo-Json) -ContentType "application/json"
$headers = @{ "Authorization" = "Bearer $($login.data.access_token)" }

# 1. Assert batch internal duplicates fail
$res1 = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/validate-serials" -Method Post -Headers $headers -Body (@{ item_id="item-srv-1"; serial_numbers=@("SN-A", "SN-A") } | ConvertTo-Json) -ContentType "application/json"
if ($res1.data.valid -ne $false) { throw "Assertion failed: internal batch duplicate must be invalid" }

# 2. Assert same SKU with existing DB serial fails
$res2 = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/validate-serials" -Method Post -Headers $headers -Body (@{ item_id="item-srv-1"; serial_numbers=@("SN-DELL-R750-001") } | ConvertTo-Json) -ContentType "application/json"
if ($res2.data.valid -ne $false) { throw "Assertion failed: existing DB serial for same SKU must be invalid" }

# 3. Assert different SKU with same serial succeeds (Unique scope: item_id -> serial_number)
$res3 = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/validate-serials" -Method Post -Headers $headers -Body (@{ item_id="item-srv-2"; serial_numbers=@("SN-DELL-R750-001") } | ConvertTo-Json) -ContentType "application/json"
if ($res3.data.valid -ne $true) { throw "Assertion failed: same serial for different SKU must be permitted" }

# 4. End-to-end: Create PO with 2 items sharing same SN, approve, and BatchIntakePO to Staging
$uniqueSN = "SN-AUDIT-DUAL-" + (Get-Random -Minimum 1000 -Maximum 9999)
$po = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders" -Method Post -Headers $headers -Body (@{ order_type="inbound_po"; notes="Audit dual SKU intake" } | ConvertTo-Json) -ContentType "application/json"
$poId = $po.data.id

# Add Item 1 (SKU: item-srv-1) with $uniqueSN
$it1 = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId/items" -Method Post -Headers $headers -Body (@{ item_id="item-srv-1"; unit_price=100; is_serialized=$true; serial_numbers=@($uniqueSN) } | ConvertTo-Json) -ContentType "application/json"
$it1Id = $it1.data.items[0].id

# Add Item 2 (SKU: item-srv-2) with SAME $uniqueSN
$it2 = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId/items" -Method Post -Headers $headers -Body (@{ item_id="item-srv-2"; unit_price=200; is_serialized=$true; serial_numbers=@($uniqueSN) } | ConvertTo-Json) -ContentType "application/json"
$it2Id = $it2.data.items[1].id

# Submit and Approve PO
$null = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId/submit-approval" -Method Post -Headers $headers -ContentType "application/json"
$null = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId/approve" -Method Post -Headers $headers -ContentType "application/json"

# Perform Batch Intake into staging location
$intakeBody = @{
    order_id = $poId
    notes = "Audit batch intake dual SKU"
    lines = @(
        @{
            order_item_id = $it1Id
            item_sku = "DELL-R750-2U"
            quantity = 1
            target_location_id = "loc-rm-han-stg"
            serial_numbers = @($uniqueSN)
            asset_tag_prefix = "AST"
        },
        @{
            order_item_id = $it2Id
            item_sku = "HPE-DL380-GEN10"
            quantity = 1
            target_location_id = "loc-rm-han-stg"
            serial_numbers = @($uniqueSN)
            asset_tag_prefix = "AST"
        }
    )
} | ConvertTo-Json -Depth 5

$intakeRes = Invoke-RestMethod -Uri "http://localhost:11259/api/v1/orders/$poId/intake-staging" -Method Post -Headers $headers -Body $intakeBody -ContentType "application/json"
if ($intakeRes.data.received_items_count -ne 2) {
    throw "Assertion failed: expected 2 received items, got $($intakeRes.data.received_items_count)"
}

Write-Host "All PO serialized asserts and BatchIntakePO dual SKU tests passed successfully."
