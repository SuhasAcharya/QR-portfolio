#!/bin/bash

echo "Installing dependencies..."
npm install

echo "Generating Prisma client..."
npx prisma generate

echo "Setting up database..."
npx prisma migrate dev --name init

echo "Setup complete! Don't forget to create a .env file with:"
echo "NEXTAUTH_URL=http://localhost:3000"
echo "NEXTAUTH_SECRET=your-secret-key-here"
echo "DATABASE_URL=\"file:./dev.db\""

