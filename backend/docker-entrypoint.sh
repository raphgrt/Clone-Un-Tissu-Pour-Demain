#!/bin/sh
set -e

echo "🚀 Starting backend entrypoint script..."

# Attendre que la base de données soit prête
echo "⏳ Waiting for database to be ready..."
until nc -z postgres 5432 2>/dev/null; do
  echo "⏳ Database is unavailable - sleeping for 2 seconds"
  sleep 2
done

echo "✅ Database connection available!"

# Générer le client Prisma
echo "🔧 Generating Prisma client..."
npx prisma generate

echo "✅ Prisma client generated!"

# Déployer les migrations Prisma
echo "📦 Deploying Prisma migrations..."
npx prisma migrate deploy

echo "✅ Prisma migrations deployed!"

# Démarrer l'application en mode dev
echo "🚀 Starting NestJS application..."
npm run start:dev &
APP_PID=$!

# Attendre que l'application soit prête
echo "⏳ Waiting for application to be ready..."
sleep 10

# Appeler l'endpoint de seed
echo "🌱 Seeding database with test data..."
MAX_RETRIES=5
RETRY_COUNT=0

while [ $RETRY_COUNT -lt $MAX_RETRIES ]; do
  if curl -X POST http://127.0.0.1:3000/seed/reset -f -s > /dev/null 2>&1; then
    echo "✅ Database seeded successfully!"
    break
  else
    RETRY_COUNT=$((RETRY_COUNT + 1))
    if [ $RETRY_COUNT -lt $MAX_RETRIES ]; then
      echo "⏳ Seed attempt $RETRY_COUNT/$MAX_RETRIES failed, retrying in 3 seconds..."
      sleep 3
    else
      echo "⚠️  Warning: Failed to seed database after $MAX_RETRIES attempts"
      echo "⚠️  You can manually seed by calling: POST http://localhost:3001/seed/reset"
    fi
  fi
done

echo "✅ Backend is ready!"

wait $APP_PID
