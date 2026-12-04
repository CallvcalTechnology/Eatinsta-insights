#!/bin/bash
# From eatinsta-pos-admin 808a6e4 (deploy/server/pull.sh); keep in step.
set -e
source "$(dirname "$0")/common.sh"

# Fetch the image without restarting anything. IMAGE_TAG=<env>-<sha> ./pull.sh for one build.
login_ecr
docker pull "$IMAGE"
