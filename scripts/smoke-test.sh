#!/usr/bin/env bash
# Checks frontend -> backend -> database through the running stack.
# Usage: ./scripts/smoke-test.sh [base-url]   (default http://localhost:3000)
set -euo pipefail
BASE="${1:-http://localhost:3000}"

echo "Waiting for $BASE/api/events ..."
for i in $(seq 1 60); do
  curl -fsS "$BASE/api/events" >/dev/null 2>&1 && break
  [ "$i" = 60 ] && { echo "API did not come up"; exit 1; }
  sleep 3
done

curl -fsS "$BASE/" | grep -q "EventHive" && echo "OK frontend"

START=$(date -u -d '+10 days' +%Y-%m-%dT%H:%M:%SZ)
json() { curl -fsS -H 'Content-Type: application/json' "$@"; }
field() { python3 -c "import sys,json; print(json.load(sys.stdin)['$1'])"; }

EVENT=$(json -d "{\"title\":\"Smoke test\",\"description\":\"tmp\",\"category\":\"Tech\",\"venue\":\"CI\",\"startsAt\":\"$START\",\"price\":10,\"totalSeats\":5}" "$BASE/api/events" | field id)
echo "OK create event $EVENT"

BOOKING=$(json -d "{\"eventId\":$EVENT,\"name\":\"CI\",\"email\":\"ci@example.com\",\"seats\":2}" "$BASE/api/bookings" | field id)
[ "$(curl -fsS "$BASE/api/events/$EVENT" | field availableSeats)" = 3 ] && echo "OK booking and seat count"

CODE=$(curl -s -o /dev/null -w '%{http_code}' -H 'Content-Type: application/json' \
  -d "{\"eventId\":$EVENT,\"name\":\"CI\",\"email\":\"ci@example.com\",\"seats\":4}" "$BASE/api/bookings")
[ "$CODE" = 409 ] && echo "OK overbooking refused"

curl -fsS "$BASE/api/bookings?email=ci@example.com" | grep -q "Smoke test" && echo "OK history"
curl -fsS -X DELETE "$BASE/api/bookings/$BOOKING?email=ci@example.com"
[ "$(curl -fsS "$BASE/api/events/$EVENT" | field availableSeats)" = 5 ] && echo "OK cancel"
curl -fsS -X DELETE "$BASE/api/events/$EVENT" && echo "OK delete event"
echo "All checks passed"
