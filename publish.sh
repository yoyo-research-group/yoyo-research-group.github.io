#!/bin/sh
# Publish the site: stamp asset links with a content hash (so browsers never
# mix old and new files), then commit and push. GitHub Pages updates in ~1 min.
#   ./publish.sh "Describe your change"
set -e
cd "$(dirname "$0")"

python3 - <<'EOF'
import hashlib, pathlib, re
assets = ["assets/css/style.css", "assets/js/data.js", "assets/js/main.js"]
ver = {a: hashlib.md5(pathlib.Path(a).read_bytes()).hexdigest()[:8] for a in assets}
for page in pathlib.Path(".").glob("*.html"):
    s = page.read_text()
    for a, v in ver.items():
        s = re.sub(re.escape(a) + r'(\?v=[0-9a-f]+)?"', a + "?v=" + v + '"', s)
    page.write_text(s)
print("asset versions:", ver)
EOF

git add -A
if git diff --cached --quiet; then echo "Nothing to publish."; exit 0; fi
git commit -m "${1:-Update site}"
git push
