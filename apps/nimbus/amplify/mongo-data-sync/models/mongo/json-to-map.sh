#!/bin/bash

# Input JSON file
#INPUT_FILE="strapi-uat-course-lesson.json"

# Check if jq is installed
if ! command -v jq &> /dev/null; then
    echo "Error: jq is not installed. Install it to proceed."
    exit 1
fi

# Extract and format the data
echo "export const idToNameUUID = {"
jq -r '.["api::course.course"] | to_entries[] | "\(.value.id): \"\(.value.titleUid)\","' "$1"
echo "};"
