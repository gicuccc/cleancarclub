#!/bin/sh
# Production start script (Railway): run migrations, warm caches, start the app.
set -e

echo "Running database migrations..."
php artisan migrate --force

echo "Caching config and routes..."
php artisan config:cache
php artisan route:cache

PORT="${PORT:-8000}"
echo "Starting server on port ${PORT}..."
exec php artisan serve --host=0.0.0.0 --port="${PORT}"
