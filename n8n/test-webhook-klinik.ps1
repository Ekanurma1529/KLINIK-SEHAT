param(
    [string]$Url = "",
    [string]$Secret = ""
)

$ErrorActionPreference = "Stop"

Write-Host ""
Write-Host "=== TEST WEBHOOK KLINIK -> n8n -> TELEGRAM ===" -ForegroundColor Cyan
Write-Host ""

if ([string]::IsNullOrWhiteSpace($Url)) {
    $Url = Read-Host "Tempel Test URL atau Production URL webhook n8n"
}

if ([string]::IsNullOrWhiteSpace($Secret)) {
    $Secret = Read-Host "Masukkan N8N_WEBHOOK_SECRET"
}

if ([string]::IsNullOrWhiteSpace($Url) -or [string]::IsNullOrWhiteSpace($Secret)) {
    Write-Host "URL dan secret wajib diisi." -ForegroundColor Red
    exit 1
}

$headers = @{
    "x-webhook-secret" = $Secret
}

$body = @{
    event = "appointment.created"
    actor = "Tes dari PowerShell"
    data  = @{
        name               = "Pasien Tes"
        medical_record_no  = "RM-TEST-001"
        appointment_date   = (Get-Date).ToString("yyyy-MM-dd")
        appointment_time   = (Get-Date).AddHours(1).ToString("HH:mm")
        status             = "terjadwal"
    }
} | ConvertTo-Json -Depth 5

Write-Host ""
Write-Host "Mengirim data ke:" -ForegroundColor Yellow
Write-Host $Url
Write-Host ""

try {
    $response = Invoke-RestMethod `
        -Uri $Url `
        -Method Post `
        -Headers $headers `
        -ContentType "application/json" `
        -Body $body

    Write-Host "BERHASIL: webhook menerima data." -ForegroundColor Green
    Write-Host "Respons n8n:" -ForegroundColor Green
    $response | ConvertTo-Json -Depth 10
    Write-Host ""
    Write-Host "Periksa Telegram admin. Notifikasi pasien tes seharusnya sudah masuk." -ForegroundColor Cyan
}
catch {
    Write-Host "GAGAL mengirim webhook." -ForegroundColor Red

    if ($_.Exception.Response) {
        try {
            $statusCode = [int]$_.Exception.Response.StatusCode
            Write-Host "HTTP Status: $statusCode" -ForegroundColor Red
        }
        catch {}
    }

    Write-Host "Pesan error: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host ""
    Write-Host "Periksa hal berikut:" -ForegroundColor Yellow
    Write-Host "1. Untuk Test URL, klik 'Listen for test event' di node Webhook n8n."
    Write-Host "2. Untuk Production URL, workflow n8n harus Active/Published."
    Write-Host "3. Secret harus sama dengan nilai pada node 'Cek Secret'."
    Write-Host "4. Credential Telegram dan Chat ID harus sudah benar."
    exit 1
}
