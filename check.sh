#!/usr/bin/env bash
# Pre-publish gate. Exits non-zero while any placeholder is still visible, or
# while any LAWYER or CA note is in docs/: this repo and the pages are public,
# so questions for the lawyer and the accountant are kept privately
# (trim-time docs/LAWYER-NOTES.md and docs/CA-NOTES.md).
set -u
cd "$(dirname "$0")/docs"
fail=0
echo "== Visible placeholders (must be zero to publish) =="
if grep -rn --include=*.html 'class="fill"' . ; then fail=1; else echo "none"; fi
echo
echo "== LAWYER notes in the public pages (must be zero; kept in trim-time docs/LAWYER-NOTES.md) =="
if grep -rnI 'LAWYER' . ; then fail=1; else echo "none"; fi
echo
echo "== CA notes in the public pages (must be zero; kept in trim-time docs/CA-NOTES.md) =="
if grep -rnI 'CA:' . ; then fail=1; else echo "none"; fi
echo
echo "== Tamil pages not yet reviewed (must be zero to publish) =="
if grep -rln --include=*.html 'TAMIL-REVIEW' . ; then fail=1; else echo "none"; fi
echo
echo "== Early access form without its address (must be zero to publish) =="
if grep -rln --include=*.html 'data-api=""' . ; then fail=1; else echo "none"; fi
echo
echo "== FILL-IN comments =="
grep -rn --include=*.html 'FILL-IN' . || echo "none"
echo
echo "== Open CHECK / PENDING-DECISION notes =="
grep -rn --include=*.html -E 'CHECK:|PENDING-DECISION' . | sed 's/^\(.\{160\}\).*/\1…/' || echo "none"
echo
echo "== Internal links resolve =="
broken=0
for f in $(find . -name '*.html'); do
  dir=$(dirname "$f")
  for href in $(grep -o 'href="[^"#:]*"' "$f" | sed 's/href="//; s/"$//'); do
    case "$href" in /*) t=".${href}" ;; *) t="$dir/$href" ;; esac
    [ -d "$t" ] && t="$t/index.html"
    [ -e "$t" ] || { echo "BROKEN: $f -> $href"; broken=1; fail=1; }
  done
done
[ $broken -eq 0 ] && echo "all links ok"
exit $fail
