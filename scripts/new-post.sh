#!/usr/bin/env bash
# Create a new post with front matter filled in.
#
# usage: scripts/new-post.sh "<title>" <folder under _posts> [banner image] [category]
#
#   scripts/new-post.sh "Sparse4D v2 리뷰" papers/object_detection
#   scripts/new-post.sh "BOJ 1234 문제" Algo_BOJ /assets/images/bannerimage/boj-logo.png Algorithm
#
# The banner can be a path under assets/ or a full https:// URL.
# Leave it out and the post shows no banner (the list views show the site logo).
set -euo pipefail

if [ $# -lt 2 ]; then
  sed -n '2,10p' "$0" | sed 's/^# \{0,1\}//'
  exit 1
fi

title=$1
folder=$2
banner=${3:-}
category=${4:-$(basename "$folder")}

root=$(cd "$(dirname "$0")/.." && pwd)
dir="$root/_posts/$folder"
date=$(date +%F)
slug=$(python3 -c 'import re,sys; print(re.sub(r"[^\w가-힣]+", "-", sys.argv[1].lower()).strip("-_"))' "$title")
file="$dir/$date-$slug.md"

if [ -e "$file" ]; then
  echo "already exists: $file" >&2
  exit 1
fi

if [ -n "$banner" ] && [[ "$banner" != http* ]] && [ ! -e "$root/${banner#/}" ]; then
  echo "warning: banner file not found: $banner" >&2
fi

mkdir -p "$dir"
{
  echo "---"
  echo "title: \"$title\""
  echo "excerpt: \"\""
  [ -n "$banner" ] && echo "banner: \"$banner\""
  echo "categories:"
  echo "  - $category"
  echo "tags:"
  echo "  - "
  echo "---"
  echo
} > "$file"

echo "created: ${file#$root/}"
