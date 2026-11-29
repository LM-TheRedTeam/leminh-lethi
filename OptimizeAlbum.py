"""Update album lists and previews. Original large files are preserved outside the site."""
import json, shutil, os
from pathlib import Path
from PIL import Image, ImageOps
root=Path(__file__).resolve().parent
album=root/'album'; previews=root/'assets'/'album-previews'; previews.mkdir(parents=True,exist_ok=True)
backup=root.parent/(root.name+'_Originals')
files=sorted((p for p in album.rglob('*') if p.is_file() and p.suffix.lower() in {'.jpg','.jpeg','.png','.webp','.avif','.gif'}),key=lambda p:p.relative_to(root).as_posix())
entries=[]; mapping={}
for p in files:
    rel=p.relative_to(root).as_posix()
    with Image.open(p) as raw:
        image=ImageOps.exif_transpose(raw)
        if p.suffix.lower() in {'.jpg','.jpeg'} and (max(image.size)>2560 or p.stat().st_size>1300000):
            dest=backup/p.relative_to(album); dest.parent.mkdir(parents=True,exist_ok=True)
            if not dest.exists(): shutil.copy2(p,dest)
            image=image.convert('RGB'); image.thumbnail((2560,2560),Image.Resampling.LANCZOS)
            tmp=p.with_suffix('.tmp'); image.save(tmp,format='JPEG',quality=88,optimize=True,progressive=True,subsampling=0,icc_profile=raw.info.get('icc_profile')); os.replace(tmp,p)
        image.thumbnail((1000,1000),Image.Resampling.LANCZOS)
        target=previews/(p.relative_to(album).as_posix()+'.webp'); target.parent.mkdir(parents=True,exist_ok=True)
        image.convert('RGB').save(target,'WEBP',quality=83,method=5)
    entries.append(rel); mapping[rel]=target.relative_to(root).as_posix()
for name,var,obj in [('album-list.js','ALBUM_PHOTOS',entries),('album-previews.js','ALBUM_PREVIEWS',mapping)]:
    (root/name).write_text('window.'+var+' = '+json.dumps(obj,ensure_ascii=False)+';\n',encoding='utf-8')
print(f'Updated {len(entries)} photos. Originals of resized JPEGs: {backup}')
