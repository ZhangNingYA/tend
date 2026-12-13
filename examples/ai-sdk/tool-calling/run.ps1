param(
  [string]$Experiment
)

$ErrorActionPreference = 'Stop'

<#
  tool calling 实验的短启动器。
  进入本目录后执行 .\run.ps1 01。
#>

$experiments = @{
  '0' = '00-config-check.ts'
  '00' = '00-config-check.ts'
  'check' = '00-config-check.ts'
  '1' = '01-basic-tool.ts'
  '01' = '01-basic-tool.ts'
  'basic' = '01-basic-tool.ts'
  '2' = '02-tool-events.ts'
  '02' = '02-tool-events.ts'
  'events' = '02-tool-events.ts'
  '3' = '03-tool-error.ts'
  '03' = '03-tool-error.ts'
  'error' = '03-tool-error.ts'
  '4' = '04-multi-step-agent.ts'
  '04' = '04-multi-step-agent.ts'
  'agent' = '04-multi-step-agent.ts'
}

if ([string]::IsNullOrWhiteSpace($Experiment)) {
  Write-Host '用法：.\run.ps1 <实验编号或名称>'
  Write-Host '示例：.\run.ps1 01'
  exit 1
}

$key = $Experiment.Trim().ToLowerInvariant()

if (-not $experiments.ContainsKey($key)) {
  Write-Error "找不到工具调用实验 '$Experiment'。请输入 00 到 04。"
  exit 1
}

Set-Location -LiteralPath $PSScriptRoot
$fileName = $experiments[$key]
Write-Host "运行 $fileName"

npx tsx $fileName
exit $LASTEXITCODE
