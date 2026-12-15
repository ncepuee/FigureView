# Build the optional desktop companion once. It is never part of main.js.
$ErrorActionPreference = 'Stop'
$compiler = Join-Path $env:SystemRoot 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
if (!(Test-Path -LiteralPath $compiler)) { throw 'Install .NET Framework 4.8 on 64-bit Windows.' }
$dist = Join-Path (Split-Path -Parent $PSScriptRoot) 'dist'
New-Item -ItemType Directory -Force -Path $dist | Out-Null
$out = Join-Path $dist 'FigureView-Memory.exe'
$files = 'PreviewHost.cs', 'VisioPage.cs', 'PowerPointPage.cs' | ForEach-Object {Join-Path $PSScriptRoot "memory/$_"}
& $compiler /nologo /target:exe /optimize+ /warnaserror+ "/out:$out" /r:Microsoft.CSharp.dll /r:System.Drawing.dll /r:System.IO.Compression.dll /r:System.Windows.Forms.dll $files
if ($LASTEXITCODE) { throw 'Companion build failed.' }
Write-Host "Built $out"
