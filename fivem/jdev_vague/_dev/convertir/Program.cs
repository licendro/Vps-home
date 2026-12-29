// Convertit les fichiers .ydr.xml / .ytd.xml / .ytyp.xml / .ycd.xml d'un dossier en fichiers GTA V, puis les relit pour contrôle.
// dotnet run -- dossier_xml dossier_sortie
using System; using System.IO; using System.Linq; using System.Xml; using CodeWalker.GameFiles;
class P { static int Main(string[] a) {
  Directory.CreateDirectory(a[1]); int bad = 0, n = 0; long tot = 0;
  foreach (var f in Directory.GetFiles(a[0], "*.xml").OrderBy(x => x)) {
    var name = Path.GetFileName(f); var o = name.Substring(0, name.Length - 4);
    try {
      var doc = new XmlDocument(); doc.Load(f);
      var fmt = o.EndsWith(".ydr") ? MetaFormat.Ydr : o.EndsWith(".ytd") ? MetaFormat.Ytd : o.EndsWith(".ycd") ? MetaFormat.Ycd : MetaFormat.RSC;
      var b = XmlMeta.GetData(doc, fmt, Path.Combine(a[0], Path.GetFileNameWithoutExtension(o)));
      if (b == null || b.Length == 0) throw new Exception("vide");
      File.WriteAllBytes(Path.Combine(a[1], o), b); n++; tot += b.Length; string info = "";
      if (o.EndsWith(".ydr")) { var y = new YdrFile(); y.Load(b); var d = y.Drawable; var g = d.DrawableModels.High.SelectMany(m => m.Geometries).ToArray();
        info = $"geo={g.Length} tri={g.Sum(x => x.IndicesCount / 3)} som={g.Sum(x => x.VerticesCount)} shaders={string.Join(",", d.ShaderGroup.Shaders.data_items.Select(s => s.Name.ToString() + "/" + s.RenderBucket).Distinct())} min={d.BoundingBoxMin} max={d.BoundingBoxMax}"; }
      else if (o.EndsWith(".ytd")) { var t = new YtdFile(); t.Load(b); info = string.Join(" ", t.TextureDict.Textures.data_items.Select(x => $"{x.Name}({x.Width}x{x.Height},{x.Format},{x.Levels})")); }
      else if (o.EndsWith(".ytyp")) { var t = new YtypFile(); t.Load(b); info = $"archetypes={t.AllArchetypes?.Length} premier={t.AllArchetypes?[0].Name} lod={t.AllArchetypes?[0]._BaseArchetypeDef.lodDist}"; }
      if (a.Length > 2 || !o.EndsWith(".ydr") || n % 24 == 1) Console.WriteLine($"{o} {b.Length} {info}");
    } catch (Exception e) { bad++; Console.WriteLine("ECHEC " + name + " " + e.Message); }
  }
  Console.WriteLine($"{n} fichiers, {tot / 1e6:F1} Mo, {bad} echecs"); return bad; } }
