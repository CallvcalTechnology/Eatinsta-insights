#!/bin/bash
# From eatinsta-pos-admin 808a6e4 (deploy/server/stop.sh), changed for business.eatinsta.com: "the site" where the admin says "the console"; keep the rest in step.
source "$(dirname "$0")/common.sh"

# Stop and remove the site's container; the image stays. Start it again with ./app.sh
stop_remove_container "$APP_CONTAINER" 10
echo "==> $APP_CONTAINER stopped"
