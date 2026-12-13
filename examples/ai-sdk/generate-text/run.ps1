param(
  [string]$Experiment
)

$ErrorActionPreference = 'Stop'

<#
  generateText 实验的短启动器。

  使用数字或短名称选择实验，例如：
    .\run.ps1 01
    .\run.ps1 basic

  脚本会先切换到当前目录，再调用项目本地的 tsx。
  因此不需要记忆完整文件名，也不需要为每个实验编写 npm script。
#>

$experiments = @{
  '0'           = '00-config-check.ts'
  '00'          = '00-config-check.ts'
  'check'       = '00-config-check.ts'
  '1'           = '01-basic.ts'
  '01'          = '01-basic.ts'
  'basic'       = '01-basic.ts'
  '2'           = '02-system-and-settings.ts'
  '02'          = '02-system-and-settings.ts'
  'settings'    = '02-system-and-settings.ts'
  '3'           = '03-messages.ts'
  '03'          = '03-messages.ts'
  'messages'    = '03-messages.ts'
  '4'           = '04-result-details.ts'
  '04'          = '04-result-details.ts'
  'result'      = '04-result-details.ts'
  '5'           = '05-prompt-vs-messages.ts'
  '05'          = '05-prompt-vs-messages.ts'
  'input'       = '05-prompt-vs-messages.ts'
  '6'           = '06-temperature-comparison.ts'
  '06'          = '06-temperature-comparison.ts'
  'temperature' = '06-temperature-comparison.ts'
  '7'           = '07-output-limit.ts'
  '07'          = '07-output-limit.ts'
  'limit'       = '07-output-limit.ts'
  '8'           = '08-finish-reason.ts'
  '08'          = '08-finish-reason.ts'
  'finish'      = '08-finish-reason.ts'
  '9'           = '09-error-handling.ts'
  '09'          = '09-error-handling.ts'
  'error'       = '09-error-handling.ts'
  '10'          = '10-retry.ts'
  'retry'       = '10-retry.ts'
  '11'          = '11-abort-and-timeout.ts'
  'control'     = '11-abort-and-timeout.ts'
  '12'          = '12-provider-options.ts'
  'provider'    = '12-provider-options.ts'
}

if ([string]::IsNullOrWhiteSpace($Experiment)) {
  Write-Host '用法：.\run.ps1 <实验编号或名称>'
  Write-Host '示例：.\run.ps1 01'
  Write-Host '可用编号：00 到 12'
  exit 1
}

$key = $Experiment.Trim().ToLowerInvariant()

if (-not $experiments.ContainsKey($key)) {
  Write-Error "找不到实验 '$Experiment'。请输入 00 到 12，或使用 basic、messages 等名称。"
  exit 1
}

# 从任何目录调用脚本时，都使用脚本所在目录作为实验工作目录。
Set-Location -LiteralPath $PSScriptRoot

$fileName = $experiments[$key]
Write-Host "运行 $fileName"

# npx 会优先执行项目 node_modules 中安装的 tsx。
npx tsx $fileName
exit $LASTEXITCODE
