$WshShell = New-Object -ComObject WScript.Shell
$DesktopPath = [Environment]::GetFolderPath("Desktop")
$ShortcutPath = Join-Path $DesktopPath "FinSage AI.lnk"
$ProjectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

$PythonW = (python -c "import sys, pathlib; print(pathlib.Path(sys.executable).with_name('pythonw.exe'))").Trim()
if (-not (Test-Path $PythonW)) {
    $PythonW = "pythonw.exe"
}

$Shortcut = $WshShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = $PythonW
$Shortcut.Arguments = "`"$ProjectRoot\desktop_app.py`""
$Shortcut.WorkingDirectory = $ProjectRoot
$Shortcut.IconLocation = Join-Path $ProjectRoot "finsage_atelier.ico"
$Shortcut.Description = "FinSage AI Desktop Application"
$Shortcut.Save()

Write-Host "Desktop shortcut updated at: $ShortcutPath (target: $PythonW)"
