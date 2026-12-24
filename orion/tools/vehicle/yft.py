import re, numpy as np
SZ={'Position':3,'BlendWeights':4,'BlendIndices':4,'Normal':3,'Colour0':4,'Colour1':4,'Tangent':4}
def shaders(s):
    sh=re.search(r'<Shaders>(.*?)</Shaders>',s,re.S).group(1)
    out=[]
    for n,f,b in re.findall(r'<Item>\s*<Name>(\w+)</Name>\s*<FileName>(\w+)</FileName>(.*?)\n    </Item>',sh,re.S):
        out.append((f,dict(re.findall(r'name="(\w+)" type="Texture">\s*<Name>(\w+)</Name>',b))))
    return out
def geos(s):
    res=[]
    for g in re.finditer(r'<ShaderIndex value="(\d+)" />(.*?)</IndexBuffer>',s,re.S):
        si=int(g.group(1)); body=g.group(2)
        els=re.findall(r'<(\w+) />',re.search(r'<Layout type="\w+">(.*?)</Layout>',body,re.S).group(1))
        off={}; o=0
        for e in els: off[e]=o; o+=SZ.get(e,2)
        vd=re.search(r'<VertexBuffer>.*?<Data>(.*?)</Data>',body,re.S).group(1)
        V=np.array([[float(x) for x in l.split()] for l in vd.strip().split('\n')])
        I=np.array([int(x) for x in re.search(r'<IndexBuffer>\s*<Data>(.*?)</Data>',body+'</IndexBuffer>',re.S).group(1).split()]).reshape(-1,3) if False else None
        res.append([si,off,V,body])
    # index buffers
    idx=re.findall(r'<IndexBuffer>\s*<Data>(.*?)</Data>',s,re.S)
    for r,d in zip(res,idx): r[3]=np.array([int(x) for x in d.split()]).reshape(-1,3)
    return res
