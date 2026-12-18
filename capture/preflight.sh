#!/bin/zsh
# Checks the prerequisites for building a demo video; run from the repo root with npm run preflight.
[[ -d $HOME/.nvm/versions/node/v24.22.1/bin ]] && export PATH=$HOME/.nvm/versions/node/v24.22.1/bin:$PATH
envval() { grep -E "^$1=" .env.local 2>/dev/null | head -1 | cut -d= -f2- | tr -d '"'; }
fails=0
ok() { print -P "%F{green}OK%f   $1"; }
warn() { print -P "%F{yellow}WARN%f $1"; }
fail() { print -P "%F{red}FAIL%f $1"; fails=$((fails + 1)); }

print "Toolchain"
command -v node >/dev/null && [[ $(node -v) == v24* ]] && ok "Node $(node -v)" || fail "Node 24 not found (nvm install 24.22.1)"
[[ -d node_modules/@remotion/cli && -d node_modules/playwright ]] && ok "Dependencies installed" || fail "Run npm install"
npx remotion ffmpeg -version >/dev/null 2>&1 && ok "Remotion ffmpeg available" || fail "npx remotion ffmpeg does not run"
ls ~/Library/Caches/ms-playwright ~/.cache/ms-playwright 2>/dev/null | grep -q '^chromium' && ok "Playwright Chromium downloaded" || fail "Run npx playwright install chromium"
for f in click soft whoosh ding; do [[ -f public/sfx/$f.wav ]] || fail "Missing public/sfx/$f.wav (npm run sfx)"; done
ok "Sound effects checked"

print "\nKeys (.env.local)"
[[ -f .env.local ]] || fail "No .env.local (cp .env.example .env.local)"
[[ -n $(envval ELEVENLABS_API_KEY) ]] && ok "ELEVENLABS_API_KEY set" || fail "ELEVENLABS_API_KEY missing"
curl -s -o /dev/null --max-time 8 https://api.elevenlabs.io && ok "ElevenLabs reachable" || warn "Cannot reach api.elevenlabs.io"

print "\nTarget app"
app=$(envval APP_URL); app=${app:-http://localhost:4173}
curl -sk -o /dev/null --max-time 5 $app && ok "App answers at $app" || warn "Nothing at $app yet (start the app, or npm run sample-app for the example)"
[[ -n $(envval CAPTURE_EMAIL) ]] && ok "Test login configured" || warn "CAPTURE_EMAIL/CAPTURE_PASSWORD not set (only needed for apps with a login)"
[[ $(envval ALLOW_TEST_ADMIN) == yes ]] && warn "ALLOW_TEST_ADMIN=yes: admin adapters enabled; make sure APP_URL is a test environment" || ok "Admin adapters disabled"

print
(( fails == 0 )) && print -P "%F{green}Ready.%f" || print -P "%F{red}$fails item(s) to fix before starting.%f"
exit $fails
