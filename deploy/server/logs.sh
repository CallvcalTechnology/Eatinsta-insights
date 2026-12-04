#!/bin/bash
# From eatinsta-pos-admin 808a6e4 (deploy/server/logs.sh), changed for business.eatinsta.com: "the site" where the admin says "the console"; keep the rest in step.
source "$(dirname "$0")/config.sh"

# ./logs.sh [lines, default 200]   follows the site's log; Ctrl-C to stop
docker logs -f --tail "${1:-200}" "$APP_CONTAINER"
