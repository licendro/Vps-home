param([string]$InDir, [string]$OutDir, [string]$CwDir = "C:\Users\Utilisateur\Desktop\CodeWalker30_dev46")
# Convertit les .ydr.xml / .ytd.xml / .ytyp.xml de InDir en binaires dans OutDir, avec CodeWalker.Core,
# puis recharge chaque fichier pour verifier qu'il se relit.
$ErrorActionPreference = "Stop"
$asm = [System.Reflection.Assembly]::UnsafeLoadFrom("$CwDir\CodeWalker.Core.dll")
$xm = $asm.GetType("CodeWalker.GameFiles.XmlMeta")
$mf = $asm.GetType("CodeWalker.GameFiles.MetaFormat")
$getData = $xm.GetMethod("GetData")
New-Item -ItemType Directory -Force $OutDir | Out-Null
Get-ChildItem $InDir -Filter *.xml | ForEach-Object {
    $name = $_.Name
    $doc = New-Object System.Xml.XmlDocument
    $doc.Load($_.FullName)
    if ($name -like "*.ydr.xml") { $fmt = [Enum]::Parse($mf, "Ydr") }
    elseif ($name -like "*.ytd.xml") { $fmt = [Enum]::Parse($mf, "Ytd") }
    elseif ($name -like "*.ybn.xml") { $fmt = [Enum]::Parse($mf, "Ybn") }
    elseif ($name -like "*.ymf.xml") { $fmt = [Enum]::Parse($mf, "PSO") }
    else { $fmt = [Enum]::Parse($mf, "RSC") }
    $texDir = Join-Path $InDir ($name -replace "\.(ydr|ytd)\.xml$", "")
    $callArgs = New-Object 'object[]' 3
    $callArgs[0] = $doc.PSObject.BaseObject
    $callArgs[1] = $fmt.PSObject.BaseObject
    $callArgs[2] = [string]$texDir
    $bytes = $getData.Invoke($null, $callArgs)
    if ($null -eq $bytes) { throw "conversion vide : $name" }
    $outName = $name -replace "\.xml$", ""
    [IO.File]::WriteAllBytes((Join-Path $OutDir $outName), $bytes)
    $info = ""
    if ($outName -like "*.ydr") {
        $y = [Activator]::CreateInstance($asm.GetType("CodeWalker.GameFiles.YdrFile"))
        $y.Load($bytes)
        $tris = 0; $geoms = 0
        foreach ($m in $y.Drawable.DrawableModels.High) { foreach ($g in $m.Geometries) { $geoms++; $tris += $g.IndicesCount / 3 } }
        $info = "geometries=$geoms tris=$tris shaders=$($y.Drawable.ShaderGroup.Shaders.data_items.Length)"
    }
    elseif ($outName -like "*.ytd") {
        $t = [Activator]::CreateInstance($asm.GetType("CodeWalker.GameFiles.YtdFile"))
        $t.Load($bytes)
        $info = "textures=" + (($t.TextureDict.Textures.data_items | ForEach-Object { "$($_.Name)($($_.Width)x$($_.Height),$($_.Format),mips=$($_.Levels))" }) -join " ")
    }
    "{0,-28} {1,9} o  {2}" -f $outName, $bytes.Length, $info
}
