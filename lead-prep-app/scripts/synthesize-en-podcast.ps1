param(
    [Parameter(Mandatory = $true)][string]$MdPath,
    [Parameter(Mandatory = $true)][string]$Mp3Path
)

$ErrorActionPreference = "Stop"

Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media, ContentType=WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType=WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType=WindowsRuntime]

$asTaskGeneric = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asTaskAction = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]

function Await($WinRtTask, $ResultType) {
    $asTask = $asTaskGeneric.MakeGenericMethod($ResultType)
    $netTask = $asTask.Invoke($null, @($WinRtTask))
    $netTask.Wait(-1) | Out-Null
    $netTask.Result
}

$lines = [System.IO.File]::ReadAllLines($MdPath, [System.Text.Encoding]::UTF8)
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine("<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'>")

$turnCount = 0
foreach ($line in $lines) {
    $trimmed = $line.Trim()
    if ($trimmed.StartsWith("**Victoria:**")) {
        $text = $trimmed.Substring(13).Trim().Replace("*", "")
        $escaped = [System.Security.SecurityElement]::Escape($text)
        [void]$sb.AppendLine("  <voice name='Microsoft Zira'><prosody rate='1.15'>$escaped</prosody><break time='240ms'/></voice>")
        $turnCount++
    } elseif ($trimmed.StartsWith("**David:**")) {
        $text = $trimmed.Substring(10).Trim().Replace("*", "")
        $escaped = [System.Security.SecurityElement]::Escape($text)
        [void]$sb.AppendLine("  <voice name='Microsoft Mark'><prosody rate='1.16'>$escaped</prosody><break time='240ms'/></voice>")
        $turnCount++
    }
}
[void]$sb.AppendLine("</speak>")

if ($turnCount -eq 0) {
    throw "No **Victoria:** or **David:** lines found in $MdPath"
}

$outDir = Split-Path -Parent $Mp3Path
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }

Write-Output "Synthesizing $turnCount English dialogue turns (natural brisk tempo) into $Mp3Path..."
$synth = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$stream = Await ($synth.SynthesizeSsmlToStreamAsync($sb.ToString())) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])

$outFs = [System.IO.File]::Create($Mp3Path)
$outStream = [System.IO.WindowsRuntimeStreamExtensions]::AsRandomAccessStream($outFs)
$profile = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Medium)
$transcoder = New-Object Windows.Media.Transcoding.MediaTranscoder
$prep = Await ($transcoder.PrepareStreamTranscodeAsync($stream, $outStream, $profile)) ([Windows.Media.Transcoding.PrepareTranscodeResult])

if ($prep.CanTranscode) {
    $genericAction = $asTaskAction.MakeGenericMethod([double])
    $netAction = $genericAction.Invoke($null, @($prep.TranscodeAsync()))
    $netAction.Wait(-1) | Out-Null
} else {
    throw "Transcode failed: $($prep.FailureReason)"
}

$outStream.Dispose()
$outFs.Dispose()
$stream.Dispose()
$synth.Dispose()

$sizeMB = [math]::Round((Get-Item $Mp3Path).Length / 1MB, 2)
Write-Output "Done! Saved $Mp3Path ($sizeMB MB)"
