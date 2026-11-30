from pathlib import Path
import shutil,re,sys
here=Path(__file__).parent;source=Path(sys.argv[1]);dest=Path(sys.argv[2])
shutil.copytree(source,dest,dirs_exist_ok=True)
p=dest/'print.html';s=p.read_text();m=re.search(r'src="(?:/|\./)assets/(print-[^"]+\.js)"',s)
assert m
js=next(f for f in (dest/'assets').glob('*.js') if b'as Previewer,' in f.read_bytes() and b'renderOnIdle' in f.read_bytes())
w=(here/'wrap.mjs').read_text().replace('PAGED_ASSET',js.name).replace('PRINT_ASSET',m.group(1))
(dest/'batch-diagnostics.js').write_text(w);p.write_text(s[:m.start()]+ 'src="/batch-diagnostics.js"' +s[m.end():])
