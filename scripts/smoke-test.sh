#!/usr/bin/env bash
set -euo pipefail
API="${1:-http://127.0.0.1:3002}"

echo "health..."
curl -sf "$API/health" | head -c 200
echo ""

echo "login buyer A..."
A=$(curl -sf -X POST "$API/auth/login" -H 'Content-Type: application/json' \
  -d '{"code":"smoke_a","inviterShareCode":"guanstore"}')
AID=$(echo "$A" | node -pe "JSON.parse(fs.readFileSync(0,'utf8')).userId")
SCODE=$(echo "$A" | node -pe "JSON.parse(fs.readFileSync(0,'utf8')).shareCode")
echo "A=$AID share=$SCODE"

echo "login buyer B via A share..."
B=$(curl -sf -X POST "$API/auth/login" -H 'Content-Type: application/json' \
  -d "{\"code\":\"smoke_b\",\"inviterShareCode\":\"$SCODE\"}")
BID=$(echo "$B" | node -pe "JSON.parse(fs.readFileSync(0,'utf8')).userId")

echo "B order milk..."
O=$(curl -sf -X POST "$API/orders" -H "Content-Type: application/json" -H "x-user-id: $BID" \
  -d '{"productType":"milk","receiverPhone":"13800001111","receiverAddress":"河北省廊坊市固安县冒烟测试","preferPickup":true}')
OID=$(echo "$O" | node -pe "JSON.parse(fs.readFileSync(0,'utf8')).id")

echo "mock pay..."
curl -sf -X POST "$API/orders/$OID/pay/mock" -H "x-user-id: $BID" > /dev/null

echo "A commissions..."
curl -sf "$API/commissions" -H "x-user-id: $AID" | node -pe "JSON.parse(fs.readFileSync(0,'utf8')).length+' commission(s)'"

echo "OK: smoke test passed"
