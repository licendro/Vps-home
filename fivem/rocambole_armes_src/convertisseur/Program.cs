using System; using System.IO; using System.Linq; using System.Xml; using CodeWalker.GameFiles;
// conv <dossier xml> <dossier stream> : *.ydr.xml / *.ytyp.xml -> binaires, puis relecture de contrôle
class P {
  static int Main(string[] a) {
    int ko = 0;
    foreach (var p in Directory.GetFiles(a[0], "*.xml").OrderBy(x => x)) {
      var nom = Path.GetFileName(p); nom = nom.Substring(0, nom.Length - 4);
      if (a.Length > 2 && !a.Skip(2).Any(q => nom.StartsWith(q))) continue;
      try {
        var doc = new XmlDocument(); doc.Load(p);
        var fmt = nom.EndsWith(".ydr") ? MetaFormat.Ydr : nom.EndsWith(".ycd") ? MetaFormat.Ycd : MetaFormat.RSC;
        var d = XmlMeta.GetData(doc, fmt, Path.Combine(a[0], Path.GetFileNameWithoutExtension(nom)));
        if (d == null) throw new Exception("conversion vide");
        File.WriteAllBytes(Path.Combine(a[1], nom), d);
        if (fmt == MetaFormat.Ydr) {
          var y = new YdrFile(); RpfFile.LoadResourceFile(y, d, 165);
          var dr = y.Drawable; var tx = dr.ShaderGroup.TextureDictionary.Textures.data_items;
          long t(DrawableModel[] m) => m.Sum(q => q.Geometries.Sum(g => (long)g.IndexBuffer.IndicesCount / 3));
          if (tx.Any(q => q.Data?.FullData == null || q.Data.FullData.Length == 0)) throw new Exception("texture vide");
          if (dr.Skeleton == null || dr.Bound == null) throw new Exception("squelette ou collision absent");
          Console.WriteLine($"{nom} {d.Length/1024} Ko os={dr.Skeleton.Bones.Items.Length} shaders={dr.ShaderGroup.Shaders.data_items.Length} tex={tx.Length} tris={t(dr.DrawableModels.High)}/{t(dr.DrawableModels.Med)}/{t(dr.DrawableModels.Low)}");
        } else if (fmt == MetaFormat.Ycd) {
          var y = new YcdFile(); RpfFile.LoadResourceFile(y, d, 46);
          float amp = 0;
          foreach (var m in y.AnimMapEntries) { var an = m.Animation; for (int b = 0; b < an.BoneIds.data_items.Length; b++) { var q = an.Sequences.data_items[0].Sequences[b];
            for (int k = 0; k < an.Frames; k++) amp = Math.Max(amp, (q.EvaluateVector(k) - q.EvaluateVector(0)).Length()); } }
          Console.WriteLine($"{nom} clips={string.Join(",", y.ClipMapEntries.Select(c => c.Clip.Name))} anims={y.AnimMapEntries.Length} amplitude={amp:0.00}");
          if (y.ClipMapEntries.Any(c => (c.Clip as ClipAnimation)?.Animation == null)) throw new Exception("clip sans animation");
        } else {
          var y = new YtypFile(); RpfFile.LoadResourceFile(y, d, 2);
          Console.WriteLine($"{nom} archetypes={y.AllArchetypes?.Length}");
        }
      } catch (Exception e) { ko++; Console.WriteLine($"ECHEC {nom}: {e.Message}\n{e.StackTrace}"); }
    }
    return ko;
  }
}
