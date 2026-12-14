param(
  [string]$Experiment
)

$ErrorActionPreference = 'Stop'

<#
  structured output 实验的短启动器。
  进入本目录后执行 .\run.ps1 01。
#>

$experiments = @{
  '0' = '00-config-check.ts'
  '00' = '00-config-check.ts'
  'check' = '00-config-check.ts'
  '1' = '01-basic-object.ts'
  '01' = '01-basic-object.ts'
  'object' = '01-basic-object.ts'
  '2' = '02-array-and-enum.ts'
  '02' = '02-array-and-enum.ts'
  'array' = '02-array-and-enum.ts'
  '3' = '03-schema-validation.ts'
  '03' = '03-schema-validation.ts'
  'validation' = '03-schema-validation.ts'
}

if ([string]::IsNullOrWhiteSpace($Experiment)) {
  Write-Host '用法：.\run.ps1 <实验编号或名称>'
  Write-Host '示例：.\run.ps1 01'
  exit 1
}

$key = $Experiment.Trim().ToLowerInvariant()

if (-not $experiments.ContainsKey($key)) {
  Write-Error "找不到结构化输出实验 '$Experiment'。请输入 00 到 03。"
  exit 1
}

Set-Location -LiteralPath $PSScriptRoot
$fileName = $experiments[$key]
Write-Host "运行 $fileName"

npx tsx $fileName
exit $LASTEXITCODE
