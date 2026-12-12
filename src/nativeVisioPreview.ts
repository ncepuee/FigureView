export const dpi = 300;
export const visioScript = String.raw`
$app = $null
$doc = $null
try {
	$app = New-Object -ComObject Visio.InvisibleApp
	$app.EventsEnabled = 0
	$app.AlertResponse = 7
	# Read-only, no recent-file entry, hidden, macros disabled, no workspace.
	$doc = $app.Documents.OpenEx($env:FIG_VIEW_INPUT, [int16]458)
	$page = $doc.Pages.ItemFromID([int]$env:FIG_VIEW_PAGE)
	$settings = $app.Settings
	$mode = [int]0
	$x = [double]0
	$y = [double]0
	$units = [int]0
	$settings.GetRasterExportResolution([ref]$mode, [ref]$x, [ref]$y, [ref]$units)
	$sizeMode = [int]0
	$width = [double]0
	$height = [double]0
	$sizeUnits = [int]0
	$settings.GetRasterExportSize([ref]$sizeMode, [ref]$width, [ref]$height, [ref]$sizeUnits)
	try {
		$settings.SetRasterExportResolution(3, ${dpi}, ${dpi}, 0)
		$settings.SetRasterExportSize(2, 0, 0, 0)
		$page.Export($env:FIG_VIEW_OUTPUT)
	} finally {
		try { $settings.SetRasterExportSize($sizeMode, $width, $height, $sizeUnits) }
		finally { $settings.SetRasterExportResolution($mode, $x, $y, $units) }
	}
} finally {
	try { if ($null -ne $doc) { $doc.Close() } }
	finally { if ($null -ne $app) { $app.Quit() } }
}
`;
