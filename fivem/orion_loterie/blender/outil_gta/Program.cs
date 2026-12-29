using System; using System.IO; using System.Xml; using CodeWalker.GameFiles;
// cw <sortie> <fichiers.xml...> : XML CodeWalker -> binaire ; cw -x <sortie> <binaires...> : l'inverse
class P{ static int Main(string[] a){
 if(a[0]=="-x"){ foreach(var f in a[2..]){ var d=File.ReadAllBytes(f); var n=Path.GetFileName(f); var dir=Path.Combine(a[1],Path.GetFileNameWithoutExtension(n)); Directory.CreateDirectory(dir);
   var e=RpfFile.CreateResourceFileEntry(ref d,0); e.Name=n; e.NameLower=n.ToLower(); d=ResourceBuilder.Decompress(d);
   string x= n.EndsWith(".ydr")? Y(e,d,dir): n.EndsWith(".ytd")? T(e,d,dir): n.EndsWith(".ytyp")? M(e,d): throw new Exception(n);
   File.WriteAllText(Path.Combine(a[1],n+".xml"),x); Console.WriteLine(n+" lu"); } return 0; }
 foreach(var f in a[1..]){ var doc=new XmlDocument(); doc.Load(f); var n=Path.GetFileNameWithoutExtension(f);
   var fmt=XmlMeta.GetXMLFormat(Path.GetFileName(f).ToLower(),out int trim); var data=XmlMeta.GetData(doc,fmt,Path.Combine(Path.GetDirectoryName(f)!,Path.GetFileNameWithoutExtension(n)));
   File.WriteAllBytes(Path.Combine(a[0],n),data); Console.WriteLine($"{n} {data.Length}"); } return 0; }
 static string Y(RpfFileEntry e,byte[] d,string dir){var y=new YdrFile();y.Load(d,e);return YdrXml.GetXml(y,dir);}
 static string T(RpfFileEntry e,byte[] d,string dir){var y=new YtdFile();y.Load(d,e);return YtdXml.GetXml(y,dir);}
 static string M(RpfFileEntry e,byte[] d){var y=new YtypFile();y.Load(d,e);return MetaXml.GetXml(y,out _);}
}
