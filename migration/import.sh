set -euo pipefail
rev=b17f154e9099f19832d4779cd092f0b5c552e410
src=$(mktemp -d)
git -C "$src" init -q
git -C "$src" remote add origin https://github.com/jtdevzero/onismeret.git
git -C "$src" fetch --filter=blob:none --depth=1 origin "$rev"
git -C "$src" checkout FETCH_HEAD -- forma2
test "$(find "$src/forma2" -type f | wc -l)" = 247
mv README.md migration/initial.md
cp -a "$src/forma2/." .
git config user.name "github-actions[bot]"
git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
git add -f .
git commit -m "chore: preserve FORMA 2 snapshot from jtdevzero/onismeret@$rev"
