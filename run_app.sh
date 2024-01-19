#!/bin/bash

echo -e "Starting the ${MS_NAME} microservice\n"
if [ "${ENABLE_DEBUG}" == "true" ]; then
  echo -e "Debug flag enabled\n"
  /usr/local/bin/npm run start:dev lqc-${MS_NAME}
else
  /usr/local/bin/npm run start:dev lqc-${MS_NAME}
#   /usr/local/bin/node dist/apps/lqc-${MS_NAME}/main.js
fi
