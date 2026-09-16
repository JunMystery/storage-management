Get-ChildItem -Path frontend/src -Recurse -Include *.tsx,*.ts | ForEach-Object {
    $matches = Select-String -Path $_.FullName -Pattern "(role=['""]combobox['""]|role=['""]listbox['""]|class.*dropdown)"
    if ($matches) {
        foreach ($m in $matches) {
            Write-Host "$($_.FullName.Replace((Get-Location).Path + '\', '')) : Line $($m.LineNumber) : $($m.Line.Trim())"
        }
    }
}
