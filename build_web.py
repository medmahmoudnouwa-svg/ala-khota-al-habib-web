from pathlib import Path
import json, shutil, zipfile, re
root=Path(__file__).resolve().parent
out=root/'_site'
assets=json.loads((root/'offline-assets.json').read_text())
if out.exists(): shutil.rmtree(out)
out.mkdir()
with zipfile.ZipFile(root/'ibn-images.zip') as z:
    assert len(z.namelist())==655
    assert all(re.fullmatch(r'ibn_[a-zA-Z0-9_]+\.png',n) for n in z.namelist())
    assert set(z.namelist()).issubset(assets)
    for n in z.namelist(): (out/n).write_bytes(z.read(n))
for n in assets:
    assert Path(n).name==n
    if not (out/n).exists(): shutil.copy2(root/n,out/n)
(out/'.nojekyll').touch()
print(f'Built {len(assets)} offline files, {sum(x.stat().st_size for x in out.iterdir())/1048576:.2f} MiB')
