$files = @(
    'backend/internal/domain/order.go',
    'backend/internal/repository/sqlite/order_repo.go',
    'backend/internal/repository/sqlite/order_query_repo.go',
    'backend/internal/service/order_lifecycle_service.go',
    'backend/internal/service/order_draft_service.go',
    'backend/internal/handler/order_lifecycle_handler.go',
    'frontend/src/types/index.ts',
    'frontend/src/views/details/order/PurchaseOrderDetailView.tsx',
    'frontend/src/views/details/order/PurchaseOrderSidebar.tsx',
    'frontend/src/views/details/OrderItemsTable.tsx',
    'frontend/src/views/details/order/POItemAddModal.tsx',
    'frontend/src/components/procurement/ProcurementOrdersTable.tsx',
    'frontend/src/components/logistics/POStagingTable.tsx',
    'frontend/src/views/logistics/POStagingView.tsx'
)

$allUnder300 = $true
foreach ($f in $files) {
    $count = (Get-Content $f).Count
    Write-Host "$f : $count lines"
    if ($count -ge 300) {
        Write-Host "ALERT: $f EXCEEDS 300 LOC!" -ForegroundColor Red
        $allUnder300 = $false
    }
}

if ($allUnder300) {
    Write-Host "`nAll source files are strictly < 300 LOC!" -ForegroundColor Green
} else {
    throw "One or more files exceed 300 LOC limit!"
}
