# Windows PowerShell. Every input is data in the child process environment.
$ErrorActionPreference = 'Stop'
$source = $env:FVIEW_DOCUMENT
$operation = $env:FVIEW_ACTION
$target = $env:FVIEW_IMAGE
$ext = [IO.Path]::GetExtension($source).ToLowerInvariant()

if ($ext -notin @('.pptx', '.vsdx') -or !(Test-Path -LiteralPath $source -PathType Leaf)) {
    throw 'The document is unavailable.'
}

if ($operation -eq 'locate') {
    $name = if ($ext -eq '.pptx') { 'POWERPNT.EXE' } else { 'VISIO.EXE' }
    $key = 'SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\' + $name
    $paths = foreach ($registry in @([Microsoft.Win32.RegistryView]::Registry64, [Microsoft.Win32.RegistryView]::Registry32)) {
        $root = [Microsoft.Win32.RegistryKey]::OpenBaseKey([Microsoft.Win32.RegistryHive]::LocalMachine, $registry)
        $entry = $null
        try {
            $entry = $root.OpenSubKey($key)
            if ($entry) { ([string]$entry.GetValue('')).Trim('"') }
        } finally {
            if ($entry) { $entry.Dispose() }
            $root.Dispose()
        }
    }
    foreach ($exe in $paths) {
        if ($exe -and [IO.Path]::GetFileName($exe) -ieq $name -and (Test-Path -LiteralPath $exe -PathType Leaf)) {
            [Console]::OutputEncoding = [Text.Encoding]::UTF8
            [Console]::Write($exe)
            exit 0
        }
    }
    throw 'Microsoft Office is not registered on this computer.'
}

$number = [int]$env:FVIEW_NUMBER
if ($operation -ne 'preview' -or $number -lt 1 -or [IO.Path]::GetExtension($target) -ne '.png') {
    throw 'Unsupported preview request.'
}

function Export-PresentationPage {
    $app = New-Object -ComObject PowerPoint.Application
    $presentation = $null
    try {
        $security = $app.AutomationSecurity
        try {
            $app.AutomationSecurity = 3
            $presentation = $app.Presentations.Open($source, -1, 0, 0)
        } finally {
            $app.AutomationSecurity = $security
        }
        $w = $presentation.PageSetup.SlideWidth
        $h = $presentation.PageSetup.SlideHeight
        $factor = 3200.0 / [Math]::Max([double]$w, [double]$h)
        $presentation.Slides.Item($number).Export($target, 'PNG', [int]($w * $factor), [int]($h * $factor))
    } finally {
        # The PowerPoint instance may be shared with the user.
        if ($presentation) { $presentation.Close() }
        [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
    }
}

function Export-DrawingPage {
    $engine = New-Object -ComObject Visio.InvisibleApp
    $drawing = $null
    try {
        $engine.EventsEnabled = 0
        $engine.AlertResponse = 2
        # Read only, hidden, exclude recent files, disable macros and workspace restore.
        $flags = 2 -bor 8 -bor 64 -bor 128 -bor 256
        $drawing = $engine.Documents.OpenEx($source, $flags)
        $page = if ($env:FVIEW_VISIO_ID -match '^\d+$') {
            $drawing.Pages.ItemFromID([int]$env:FVIEW_VISIO_ID)
        } else {
            $drawing.Pages.Item($number)
        }
        $settings = $engine.Settings
        [int]$mode = 0
        [double]$x = 0
        [double]$y = 0
        [int]$unit = 0
        $settings.GetRasterExportResolution([ref]$mode, [ref]$x, [ref]$y, [ref]$unit)
        try {
            $width = $page.PageSheet.CellsU('PageWidth').ResultIU
            $height = $page.PageSheet.CellsU('PageHeight').ResultIU
            $longSide = [Math]::Max([double]$width, [double]$height)
            $dpi = [Math]::Min(300.0, [Math]::Floor(6000.0 / [Math]::Max(1.0, $longSide)))
            if ($dpi -lt 1) { throw 'Page exceeds the preview limit.' }
            $settings.SetRasterExportResolution(3, $dpi, $dpi, 0)
            $page.Export($target)
        } finally {
            $settings.SetRasterExportResolution($mode, $x, $y, $unit)
        }
    } finally {
        try { if ($drawing) { $drawing.Close() } }
        finally { $engine.Quit() }
    }
}

if ($ext -eq '.pptx') { Export-PresentationPage } else { Export-DrawingPage }
if (!(Test-Path -LiteralPath $target -PathType Leaf)) { throw 'No image generated.' }
