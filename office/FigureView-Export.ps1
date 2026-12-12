# FigureView / standalone Windows exporter. Run directly, outside Obsidian.
# Choose only trusted .vsdx and .pptx files. No-argument mode opens a file picker and watches.
[CmdletBinding()]
param(
    [Parameter(Position=0)][string[]]$SourcePath,
    [string]$VaultRoot,
    [switch]$Watch
)

$ErrorActionPreference = 'Stop'
if ([Environment]::OSVersion.Platform -ne 'Win32NT') { throw 'Windows desktop Office is required.' }

function Assert-LocalFigurePath([string]$Path) {
    $item = Get-Item -LiteralPath $Path -Force
    if ($item.FullName.StartsWith('\\')) { throw 'Select a local vault.' }
    while ($null -ne $item) {
        if ($item.Attributes -band [IO.FileAttributes]::ReparsePoint) { throw 'Linked or online-only paths are not supported.' }
        if ($item.PSIsContainer) { $item = $item.Parent } else { $item = $item.Directory }
    }
}

function Get-FigureRoot([IO.FileInfo]$File) {
    $dir = $File.Directory
    if ($VaultRoot) {
        $explicit = Get-Item -LiteralPath $VaultRoot -Force
        if (!$explicit.PSIsContainer) { throw 'VaultRoot must be a folder.' }
    }
    while ($null -ne $dir) {
        if ($VaultRoot) {
            if ($dir.FullName -eq $explicit.FullName) { return $dir.FullName }
        } elseif ([IO.Directory]::Exists((Join-Path $dir.FullName '.obsidian'))) {
            return $dir.FullName
        }
        $dir = $dir.Parent
    }
    throw 'Select a file inside the vault. For a custom configuration folder, pass -VaultRoot.'
}

function Get-InputFigure([string]$Path) {
    Assert-LocalFigurePath $Path
    $item = Get-Item -LiteralPath $Path -Force
    if ($item.PSIsContainer -or $item.Name.StartsWith('~$') -or $item.Extension -notin @('.pptx','.vsdx') -or
        $item.Length -lt 1 -or $item.Length -gt 128MB) { throw 'Choose a .pptx or .vsdx file up to 128 MiB.' }
    return $item
}

function New-FigureFolder([string]$Path) {
    [void][IO.Directory]::CreateDirectory($Path)
    Assert-LocalFigurePath $Path
}

function Publish-FigurePage([string]$InputImage, [string]$Folder, [string]$Name) {
    $length = (Get-Item -LiteralPath $InputImage).Length
    if ($length -lt 33 -or $length -gt 48MB) { throw 'Exported image exceeds size limits.' }
    Assert-LocalFigurePath $Folder
    $target = Join-Path $Folder $Name
    if ([IO.File]::Exists($target)) { return }
    # Publish only a completed PNG. Never replace an existing file.
    $part = Join-Path $Folder ([guid]::NewGuid().ToString('N') + '.part')
    [IO.File]::Copy($InputImage, $part, $false)
    try { [IO.File]::Move($part, $target) } finally {
        if ([IO.File]::Exists($part)) { [IO.File]::Delete($part) }
    }
}

function Export-FigureDeck([string]$Source, [string]$Image, [string]$Folder) {
    $app = New-Object -ComObject PowerPoint.Application
    $book = $null
    try {
        $security = $app.AutomationSecurity
        try {
            $app.AutomationSecurity = 3
            $book = $app.Presentations.Open($Source, -1, 0, 0)
        } finally { $app.AutomationSecurity = $security }
        $count = $book.Slides.Count
        if ($count -lt 1 -or $count -gt 5000) { throw 'Unsupported slide count.' }
        $width = $book.PageSetup.SlideWidth
        $height = $book.PageSetup.SlideHeight
        $factor = 3200.0 / [Math]::Max([double]$width, [double]$height)
        for ($i = 1; $i -le $count; $i++) {
            $name = "p-$i.png"
            if ([IO.File]::Exists((Join-Path $Folder $name))) { continue }
            $book.Slides.Item($i).Export($Image, 'PNG', [int]($width * $factor), [int]($height * $factor))
            Publish-FigurePage $Image $Folder $name
            [IO.File]::Delete($Image)
        }
    } finally {
        if ($book) { $book.Close() }
        # PowerPoint may be shared with an interactive session.
        [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
    }
}

function Export-FigureDrawing([string]$Source, [string]$Image, [string]$Folder) {
    $engine = New-Object -ComObject Visio.InvisibleApp
    $book = $null
    try {
        $engine.EventsEnabled = 0
        $engine.AlertResponse = 2
        $flags = 2 -bor 8 -bor 64 -bor 128 -bor 256
        $book = $engine.Documents.OpenEx($Source, $flags)
        $count = $book.Pages.Count
        if ($count -lt 1 -or $count -gt 5000) { throw 'Unsupported page count.' }
        $settings = $engine.Settings
        [int]$mode = 0
        [double]$x = 0
        [double]$y = 0
        [int]$unit = 0
        $settings.GetRasterExportResolution([ref]$mode, [ref]$x, [ref]$y, [ref]$unit)
        try {
            for ($i = 1; $i -le $count; $i++) {
                $page = $book.Pages.Item($i)
                $name = "v-$([int]$page.ID).png"
                if ([IO.File]::Exists((Join-Path $Folder $name))) { continue }
                $width = $page.PageSheet.CellsU('PageWidth').ResultIU
                $height = $page.PageSheet.CellsU('PageHeight').ResultIU
                $dpi = [Math]::Min(300.0, [Math]::Floor(6000.0 / [Math]::Max(1.0,[Math]::Max([double]$width,[double]$height))))
                if ($dpi -lt 1) { throw 'Page exceeds size limits.' }
                $settings.SetRasterExportResolution(3, $dpi, $dpi, 0)
                $page.Export($Image)
                Publish-FigurePage $Image $Folder $name
                [IO.File]::Delete($Image)
            }
        } finally { $settings.SetRasterExportResolution($mode, $x, $y, $unit) }
    } finally {
        try { if ($book) { $book.Close() } }
        finally { $engine.Quit() }
    }
}

function Export-SelectedFigure([IO.FileInfo]$File, [string]$Vault) {
    $scratch = Join-Path ([IO.Path]::GetTempPath()) ('FigureView-' + [guid]::NewGuid().ToString('N'))
    [void][IO.Directory]::CreateDirectory($scratch)
    $copy = Join-Path $scratch ('snapshot' + $File.Extension)
    $image = Join-Path $scratch 'page.png'
    try {
        [IO.File]::Copy($File.FullName, $copy, $false)
        $hash = [Security.Cryptography.SHA256]::Create()
        $stream = [IO.File]::OpenRead($copy)
        try {
            $digest = [BitConverter]::ToString($hash.ComputeHash($stream)).Replace('-', '').ToLowerInvariant()
        } finally { $stream.Dispose(); $hash.Dispose() }
        $output = Join-Path $Vault 'FigureView Previews'
        New-FigureFolder $output
        $folder = Join-Path $output $digest
        New-FigureFolder $folder
        if ($File.Extension -eq '.pptx') { Export-FigureDeck $copy $image $folder }
        else { Export-FigureDrawing $copy $image $folder }
        Write-Host "Ready: $($File.Name) -> $digest"
    } finally {
        foreach ($attempt in 1..5) {
            try {
                [IO.File]::Delete($image)
                [IO.File]::Delete($copy)
                [IO.Directory]::Delete($scratch, $false)
                break
            } catch {
                if ($attempt -eq 5) { Write-Warning "Check temporary folder $scratch" }
                else { Start-Sleep -Milliseconds 400 }
            }
        }
    }
}

if (!$SourcePath) {
    Add-Type -AssemblyName System.Windows.Forms
    $dialog = New-Object System.Windows.Forms.OpenFileDialog
    try {
        $dialog.Title = 'FigureView - choose trusted vault documents to export and watch'
        $dialog.Multiselect = $true
        $dialog.Filter = 'Office diagrams and slides|*.vsdx;*.pptx'
        if ($dialog.ShowDialog() -ne 'OK') { return }
        $SourcePath = $dialog.FileNames
        $Watch = $true
    } finally { $dialog.Dispose() }
}
$selected = @{}
foreach ($path in $SourcePath) {
    $doc = Get-InputFigure $path
    $selected[$doc.FullName] = Get-FigureRoot $doc
}
$done = @{}
if ($Watch) { Write-Host 'Watching the selected files only. Press Ctrl+C to stop.' }
do {
    foreach ($path in $selected.Keys) {
        try {
            $doc = Get-InputFigure $path
            $stamp = "$($doc.LastWriteTimeUtc.Ticks)/$($doc.Length)"
            if ($done[$path] -eq $stamp) { continue }
            Export-SelectedFigure $doc $selected[$path]
            $done[$path] = $stamp
        } catch {
            if (!$Watch) { throw }
            Write-Warning $_.Exception.Message
        }
    }
    if ($Watch) { Start-Sleep -Seconds 2 }
} while ($Watch)
