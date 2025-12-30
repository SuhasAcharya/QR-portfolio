# Quick Setup Guide

## Fix "Server Configuration" Error

This error occurs when `NEXTAUTH_SECRET` is missing. Follow these steps:

### 1. Create `.env` file in the root directory

Create a file named `.env` with the following content:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here
DATABASE_URL="file:./prisma/dev.db"
```

### 2. Generate a secure NEXTAUTH_SECRET

Run this command in your terminal:

```bash
openssl rand -base64 32
```

Copy the output and replace `your-secret-key-here` in your `.env` file.

### 3. Restart your dev server

After creating the `.env` file, restart your Next.js dev server:

```bash
npm run dev
```

## Complete Setup Checklist

- [ ] Install dependencies: `npm install`
- [ ] Create `.env` file with NEXTAUTH_SECRET
- [ ] Run database migrations: `npx prisma migrate dev --name init`
- [ ] Start dev server: `npm run dev`

## Example .env file

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=+X64jTadDWB1hzn1BWCmptBFvWLP46uDcI/S2ReApRc=
DATABASE_URL="file:./prisma/dev.db"
```

**Important:** Never commit your `.env` file to git! It contains sensitive information.

