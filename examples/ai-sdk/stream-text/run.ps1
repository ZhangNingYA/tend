param(
  [string]$Experiment
)

$ErrorActionPreference = 'Stop'

<#
  streamText 实验的短启动器。

  进入本目录后执行 .\run.ps1 01 即可运行第一个实验。
#>

$experiments = @{
  '0'        = '00-config-check.ts'
  '00'       = '00-config-check.ts'
  'check'    = '00-config-check.ts'
  '1'        = '01-basic-stream.ts'
  '01'       = '01-basic-stream.ts'
  'basic'    = '01-basic-stream.ts'
  '2'        = '02-stream-events.ts'
  '02'       = '02-stream-events.ts'
  'events'   = '02-stream-events.ts'
  '3'        = '03-stream-callbacks.ts'
  '03'       = '03-stream-callbacks.ts'
  'callbacks' = '03-stream-callbacks.ts'
  '4'        = '04-stream-abort.ts'
  '04'       = '04-stream-abort.ts'
  'abort'    = '04-stream-abort.ts'
  '5'        = '05-response-conversion.ts'
  '05'       = '05-response-conversion.ts'
  'response' = '05-response-conversion.ts'
  '6'        = '06-tool-events.ts'
  '06'       = '06-tool-events.ts'
  'tools'    = '06-tool-events.ts'
}

if ([string]::IsNullOrWhiteSpace($Experiment)) {
  Write-Host '用法：.\run.ps1 <实验编号或名称>'
  Write-Host '示例：.\run.ps1 01'
  exit 1
}

$key = $Experiment.Trim().ToLowerInvariant()

if (-not $experiments.ContainsKey($key)) {
  Write-Error "找不到流式实验 '$Experiment'。请输入 00 到 06。"
  exit 1
}

Set-Location -LiteralPath $PSScriptRoot
$fileName = $experiments[$key]
Write-Host "运行 $fileName"

npx tsx $fileName
exit $LASTEXITCODE
