#!/bin/bash
# 파이어스토어 보안 규칙을 올린다 (Cloud Shell에서 실행)
set -e
P=boardgames-49790
cd "$(dirname "$0")"
T=$(gcloud auth print-access-token)
BODY=$(python3 -c 'import json;print(json.dumps({"source":{"files":[{"name":"firestore.rules","content":open("firestore.rules").read()}]}}))')
RS=$(curl -s -X POST -H "Authorization: Bearer $T" -H "Content-Type: application/json" -H "X-Goog-User-Project: $P" \
  "https://firebaserules.googleapis.com/v1/projects/$P/rulesets" -d "$BODY")
NAME=$(echo "$RS" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("name",""))')
[ -z "$NAME" ] && { echo "규칙 만들기 실패: $RS"; exit 1; }
echo "규칙 묶음: $NAME"
REL="projects/$P/releases/cloud.firestore"
OUT=$(curl -s -X PATCH -H "Authorization: Bearer $T" -H "Content-Type: application/json" -H "X-Goog-User-Project: $P" \
  "https://firebaserules.googleapis.com/v1/$REL" -d "{\"release\":{\"name\":\"$REL\",\"rulesetName\":\"$NAME\"}}")
if echo "$OUT" | grep -q '"error"'; then
  OUT=$(curl -s -X POST -H "Authorization: Bearer $T" -H "Content-Type: application/json" -H "X-Goog-User-Project: $P" \
    "https://firebaserules.googleapis.com/v1/projects/$P/releases" -d "{\"name\":\"$REL\",\"rulesetName\":\"$NAME\"}")
fi
echo "$OUT"
