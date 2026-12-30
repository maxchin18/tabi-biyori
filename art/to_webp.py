import sys,glob,os
from PIL import Image
tmp,out=sys.argv[1],sys.argv[2]; names=sys.argv[3:]
for p in sorted(glob.glob(os.path.join(tmp,'*.png'))):
    n=os.path.splitext(os.path.basename(p))[0]
    if names and n not in names: continue
    im=Image.open(p).convert('RGBA')
    sz=p[:-4]+'.size'
    if os.path.exists(sz): im=im.crop((0,0,*map(int,open(sz).read().split())))
    if n=='hero': im=im.convert('RGB')
    im.save(os.path.join(out,n+'.webp'),quality=84 if n.startswith(('map','hero')) else 86,method=6)
    print(n,im.size,os.path.getsize(os.path.join(out,n+'.webp'))//1024,'KB')
