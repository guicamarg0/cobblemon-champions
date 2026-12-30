# Fetches a pinned upstream commit: get.sh <repo> <dir>
case $1 in pokemon-showdown) SHA=3d04c821e98f0eb57591433cd517e0a25963319e;; pokemon-showdown-client) SHA=ff6bfb926cc2b8a576300ce286fad4ef7f34aa8b;; esac
rm -rf "$2" && git init -q "$2" && git -C "$2" fetch -q --depth 1 https://github.com/smogon/$1.git $SHA && git -C "$2" checkout -q FETCH_HEAD
