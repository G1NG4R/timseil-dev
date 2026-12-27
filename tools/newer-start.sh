#!/bin/sh
# Is one /api/health `.startedAt` later than another?
#
#   newer-start.sh <candidate> <baseline>     exit 0 when candidate is later
#
# "A new process" has to mean NEWER, not DIFFERENT. During a rollout the old
# process still answers next to the new one, so a different value may just as
# well be an older one: on 0e0fdf3 the gate accepted a process 43 minutes older
# than its baseline and called the rollback verified (#467).
#
# Go drops trailing zeros and, on a whole second, the fraction. Compared with
# its `Z`, `…28Z` sorts after `…28.5Z`; without it the order is the order in time.
#
# Anything that is not a UTC instant is never newer: a caller that cannot read
# the field has to keep waiting, not to pass.
set -eu

[ "$#" -eq 2 ] || { printf 'usage: newer-start.sh <candidate> <baseline>\n' >&2; exit 2; }

LC_ALL=C awk -v a="$1" -v b="$2" '
  function instant(s) {
    return s ~ /^[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]T[0-9][0-9]:[0-9][0-9]:[0-9][0-9](\.[0-9]+)?Z$/
  }
  BEGIN {
    if (!instant(a) || !instant(b)) exit 1
    sub(/Z$/, "", a); sub(/Z$/, "", b)
    exit !((a "") > (b ""))
  }'
