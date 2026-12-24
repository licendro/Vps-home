using System; using System.IO; using System.Text; using System.Xml; using CodeWalker.GameFiles;
class P {
  static int Main(string[] a) {
    var mode = a[0];
    if (mode == "ydr") { var x = File.ReadAllText(a[1]); var y = XmlYdr.GetYdr(x, Path.GetDirectoryName(Path.GetFullPath(a[1]))); var b = y.Save(); File.WriteAllBytes(a[2], b);
      var r = new YdrFile(); RpfFile.LoadResourceFile(r, b, 0);
      File.WriteAllText(a[2] + ".check.xml", YdrXml.GetXml(r, Path.GetDirectoryName(a[2]))); Console.WriteLine($"ydr ok {b.Length} bytes"); return 0; }
    if (mode == "ytd") { var x = File.ReadAllText(a[1]); var y = XmlYtd.GetYtd(x, Path.GetDirectoryName(Path.GetFullPath(a[1]))); var b = y.Save(); File.WriteAllBytes(a[2], b);
      var r = new YtdFile(); RpfFile.LoadResourceFile(r, b, 0); Console.WriteLine($"ytd ok {b.Length} bytes, {r.TextureDict?.Textures?.Count} textures"); return 0; }
    if (mode == "ytyp") { var doc = new XmlDocument(); doc.Load(a[1]); var b = XmlMeta.GetData(doc, MetaFormat.RSC, Path.GetDirectoryName(Path.GetFullPath(a[1]))); File.WriteAllBytes(a[2], b);
      var r = new YtypFile(); RpfFile.LoadResourceFile(r, b, 0); Console.WriteLine($"ytyp ok {b.Length} bytes, archetypes {r.AllArchetypes?.Length}"); return 0; }
    if (mode == "yft") { var x = File.ReadAllText(a[1]); var y = XmlYft.GetYft(x, Path.GetDirectoryName(Path.GetFullPath(a[1]))); var b = y.Save(); File.WriteAllBytes(a[2], b);
      var r = new YftFile(); RpfFile.LoadResourceFile(r, b, 0); Console.WriteLine($"yft ok {b.Length} bytes, os {r.Fragment?.Drawable?.Skeleton?.Bones?.Items?.Length}"); return 0; }
    if (mode == "yft2xml") { var b = File.ReadAllBytes(a[1]); var r = new YftFile(); RpfFile.LoadResourceFile(r, b, 0); Directory.CreateDirectory(a[2]);
      File.WriteAllText(Path.Combine(a[2], Path.GetFileName(a[1]) + ".xml"), YftXml.GetXml(r, a[2])); Console.WriteLine($"yft2xml ok, os {r.Fragment?.Drawable?.Skeleton?.Bones?.Items?.Length}"); return 0; }
    if (mode == "ytd2xml") { var b = File.ReadAllBytes(a[1]); var r = new YtdFile(); RpfFile.LoadResourceFile(r, b, 0); Directory.CreateDirectory(a[2]);
      File.WriteAllText(Path.Combine(a[2], Path.GetFileName(a[1]) + ".xml"), YtdXml.GetXml(r, a[2])); Console.WriteLine($"ytd2xml ok, {r.TextureDict?.Textures?.Count} textures"); return 0; }
    return 1;
  }
  static RpfResourceFileEntry MakeEntry(string path, byte[] data) {
    var e = RpfFile.CreateResourceFileEntry(ref data, 0); e.Name = Path.GetFileName(path); e.NameLower = e.Name.ToLowerInvariant(); return e;
  }
}
