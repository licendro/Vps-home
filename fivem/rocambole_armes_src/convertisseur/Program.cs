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
        var fmt = nom.EndsWith(".ydr") ? MetaFormat.Ydr : nom.EndsWith(".ycd") ? MetaFormat.Ycd : nom.EndsWith(".ytd") ? MetaFormat.Ytd : MetaFormat.RSC;
        var d = XmlMeta.GetData(doc, fmt, Path.Combine(a[0], Path.GetFileNameWithoutExtension(nom)));
        if (d == null) throw new Exception("conversion vide");
        File.WriteAllBytes(Path.Combine(a[1], nom), d);
        if (fmt == MetaFormat.Ydr) {
          var y = new YdrFile(); RpfFile.LoadResourceFile(y, d, 165);
          var dr = y.Drawable; var tx = dr.ShaderGroup.TextureDictionary?.Textures?.data_items ?? new Texture[0];
          bool native = nom.StartsWith("wa_"); // arme native : textures dans son .ytd
          long t(DrawableModel[] m) => m == null ? 0 : m.Sum(q => q.Geometries.Sum(g => (long)g.IndexBuffer.IndicesCount / 3));
          if (!native && tx.Length == 0) throw new Exception("aucune texture");
          if (native && !dr.Skeleton.Bones.Items.Any(q => q.Name == "gun_gripr")) throw new Exception("os gun_gripr absent");
          if (tx.Any(q => q.Data?.FullData == null || q.Data.FullData.Length == 0)) throw new Exception("texture vide");
          if (dr.Skeleton == null || dr.Bound == null) throw new Exception("squelette ou collision absent");
          Console.WriteLine($"{nom} {d.Length/1024} Ko os={dr.Skeleton.Bones.Items.Length} shaders={dr.ShaderGroup.Shaders.data_items.Length} tex={tx.Length} tris={t(dr.DrawableModels.High)}/{t(dr.DrawableModels.Med)}/{t(dr.DrawableModels.Low)}");
        } else if (fmt == MetaFormat.Ycd) {
          var y = new YcdFile(); RpfFile.LoadResourceFile(y, d, 46);
          float amp = 0;
          foreach (var m in y.AnimMapEntries) { var an = m.Animation; for (int b = 0; b < an.BoneIds.data_items.Length; b++) { var q = an.Sequences.data_items[0].Sequences[b];
            for (int k = 0; k < an.Frames; k++) amp = Math.Max(amp, (q.EvaluateVector(k) - q.EvaluateVector(0)).Length()); } }
          // chaque valeur relue doit être celle du XML
          var x = new System.Xml.XmlDocument(); x.Load(p); float ecart = 0; int lues = 0;
          uint H(string h) => h.StartsWith("hash_") ? Convert.ToUInt32(h.Substring(5), 16) : JenkHash.GenHash(h.ToLowerInvariant());
          foreach (System.Xml.XmlNode it in x.SelectNodes("/ClipDictionary/Animations/Item")) {
            var an = y.AnimMapEntries.First(m => (uint)m.Hash == H(it.SelectSingleNode("Hash").InnerText)).Animation;
            var pistes = it.SelectNodes("Sequences/Item/SequenceData/Item");
            for (int b = 0; b < pistes.Count; b++) { var cx = pistes[b].SelectNodes("Channels/Item"); var ch = an.Sequences.data_items[0].Sequences[b].Channels;
              for (int c = 0; c < cx.Count; c++) { var v = cx[c].SelectSingleNode("Values"); if (v == null) continue; int k = 0;
                foreach (var w in v.InnerText.Split(' ')) { ecart = Math.Max(ecart, Math.Abs(ch[c].EvaluateFloat(k++) - float.Parse(w, System.Globalization.CultureInfo.InvariantCulture))); lues++; } } } }
          if (lues == 0 || ecart > 1e-3) throw new Exception($"animation infidèle : écart {ecart} sur {lues} valeurs");
          Console.WriteLine($"{nom} clips={string.Join(",", y.ClipMapEntries.Select(c => c.Clip.Name))} anims={y.AnimMapEntries.Length} amplitude={amp:0.000} écart={ecart:0.00000}");
          if (y.ClipMapEntries.Any(c => (c.Clip as ClipAnimation)?.Animation == null)) throw new Exception("clip sans animation");
        } else if (fmt == MetaFormat.Ytd) {
          var y = new YtdFile(); RpfFile.LoadResourceFile(y, d, 13); var tx = y.TextureDict.Textures.data_items;
          if (tx.Length == 0 || tx.Any(q => q.Data?.FullData == null || q.Data.FullData.Length == 0)) throw new Exception("texture vide");
          Console.WriteLine($"{nom} {d.Length/1024} Ko tex={string.Join(",", tx.Select(q => q.Name + ":" + q.Width))}");
        } else {
          var y = new YtypFile(); RpfFile.LoadResourceFile(y, d, 2);
          Console.WriteLine($"{nom} archetypes={y.AllArchetypes?.Length}");
        }
      } catch (Exception e) { ko++; Console.WriteLine($"ECHEC {nom}: {e.Message}\n{e.StackTrace}"); }
    }
    return ko;
  }
}
