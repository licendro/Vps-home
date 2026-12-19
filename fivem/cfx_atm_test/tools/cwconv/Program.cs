// cwconv : XML CodeWalker (export Sollumz) -> binaires GTA V, sous Linux, sans PyMateria.
//   cwconv <entree.ydr.xml|.ytd.xml|.ytyp.xml> <sortie> [dossier_textures]
// Chaque fichier ecrit est relu et reexporte en XML pour verifier qu'il est valide.
using System;
using System.IO;
using System.Xml;
using CodeWalker.GameFiles;

static class Program
{
    static int Main(string[] args)
    {
        if (args.Length < 2) { Console.Error.WriteLine("usage: cwconv <in.xml> <out> [textures_dir]"); return 2; }
        string input = Path.GetFullPath(args[0]), output = Path.GetFullPath(args[1]);
        string texdir = args.Length > 2 ? Path.GetFullPath(args[2]) : Path.GetDirectoryName(input);
        var doc = new XmlDocument();
        doc.Load(input);
        string name = Path.GetFileName(input).ToLowerInvariant();
        byte[] data;
        string check;
        try
        {
            if (name.EndsWith(".ydr.xml"))
            {
                var ydr = XmlYdr.GetYdr(doc, texdir);
                data = ydr.Save();
                var back = new YdrFile(); back.Load(data);
                check = YdrXml.GetXml(back);
                Console.WriteLine($"ydr: {back.Drawable?.Name}  modeles={back.Drawable?.AllModels?.Length}  bounds={(back.Drawable?.Bound != null)}");
            }
            else if (name.EndsWith(".ytd.xml"))
            {
                var ytd = XmlYtd.GetYtd(doc, texdir);
                data = ytd.Save();
                var back = new YtdFile(); back.Load(data);
                check = YtdXml.GetXml(back);
                Console.WriteLine($"ytd: {back.TextureDict?.Textures?.Count} textures");
            }
            else if (name.EndsWith(".ytyp.xml"))
            {
                data = XmlMeta.GetData(doc, MetaFormat.RSC, texdir);
                var back = new YtypFile(); back.Load(data);
                check = MetaXml.GetXml(back, out _);
                Console.WriteLine($"ytyp: {back.AllArchetypes?.Length} archetype(s)");
            }
            else { Console.Error.WriteLine("extension non geree"); return 2; }
        }
        catch (Exception e) { Console.Error.WriteLine("ECHEC: " + e); return 1; }

        if (string.IsNullOrEmpty(check)) { Console.Error.WriteLine("ECHEC: relecture vide"); return 1; }
        File.WriteAllBytes(output, data);
        Console.WriteLine($"OK {output} ({data.Length} octets, relu sans erreur)");
        return 0;
    }
}
