# Met a jour le site Madjid Batiment (GitHub Pages) avec la derniere version de l'application.
# Usage : clic droit > Executer avec PowerShell, ou  .\publier.ps1
param([switch]$SansPush)
$ErrorActionPreference = 'Stop'
$app  = "C:\Users\PC\Documents\projet\madjid-batiment"
$site = $PSScriptRoot

Push-Location $app
node build.mjs
Pop-Location

# Copie l'application + les fichiers web (manifest, service worker, icones)
Copy-Item "$app\www\*" $site -Recurse -Force
Copy-Item "$app\web\*" $site -Recurse -Force
New-Item -ItemType File -Force "$site\.nojekyll" | Out-Null

$utf8 = New-Object System.Text.UTF8Encoding $false

# index.html : ajoute le manifest, la couleur et le service worker
$idx = "$site\index.html"
$html = [IO.File]::ReadAllText($idx, $utf8)
$head = '<link rel="manifest" href="manifest.webmanifest"><meta name="theme-color" content="#E2691A"><link rel="icon" href="icon-192.png"><link rel="apple-touch-icon" href="icon-192.png">'
$html = $html.Replace('<link rel="stylesheet" href="style.css">', '<link rel="stylesheet" href="style.css">' + "`n" + $head)
$html = $html.Replace('<script src="app.js"></script>', '<script src="app.js"></script>' + "`n" + '<script src="pwa.js"></script>')
# Regle de securite (CSP) : seul le code du site peut s'executer, rien ne peut etre envoye ailleurs.
$csp = '<meta http-equiv="Content-Security-Policy" content="default-src ''self''; script-src ''self''; style-src ''self'' ''unsafe-inline''; img-src ''self'' data: blob:; connect-src ''self'' data: blob:; worker-src ''self''; manifest-src ''self''; object-src ''none''; base-uri ''none''; form-action ''none''">'
$html = $html.Replace('<meta charset="utf-8">', '<meta charset="utf-8">' + "`n" + $csp)
[IO.File]::WriteAllText($idx, $html, $utf8)

# sw.js : nouvelle version a chaque publication -> les telephones recoivent la mise a jour
$sw = "$site\sw.js"
$v = Get-Date -Format 'yyyyMMdd-HHmmss'
[IO.File]::WriteAllText($sw, [IO.File]::ReadAllText($sw, $utf8).Replace('__VERSION__', $v), $utf8)

if ($SansPush) { Write-Host "Site prepare dans $site (pas envoye)"; return }
Push-Location $site
git add -A
git commit -m "Mise a jour Madjid Batiment $v"
git push
Pop-Location
Write-Host "Publie (version $v). En ligne dans 1 a 2 minutes."
