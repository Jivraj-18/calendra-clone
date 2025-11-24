#!/bin/bash
echo "Starting Backend..."
npm install
npx prisma generate
npx prisma db push
npm run dev