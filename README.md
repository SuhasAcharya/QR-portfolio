# QR Code Page Builder

A Next.js application that allows users to create unique QR codes with customizable landing pages. Each user gets a unique UUID-based QR code, and can customize the page that appears when someone scans their QR code using a drag-and-drop page builder.

## Features

- ✅ **User Authentication** - Secure login and registration
- ✅ **Unique QR Codes** - Each user gets a UUID-based unique QR code
- ✅ **Customizable Landing Pages** - Drag-and-drop page builder
- ✅ **Component Library** - Add text, images, buttons, and dividers
- ✅ **Real-time Preview** - See your page as you build it
- ✅ **QR Code Download** - Download your QR code as PNG

## Tech Stack

- **Next.js 15** with App Router
- **TypeScript**
- **Tailwind CSS**
- **Prisma** with SQLite
- **NextAuth.js** for authentication
- **@dnd-kit** for drag-and-drop
- **qrcode** for QR code generation
- **Zustand** for state management

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. **Install dependencies:**

```bash
npm install
```

2. **Set up environment variables:**

Create a `.env` file in the root directory:

```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key-here-change-in-production
DATABASE_URL="file:./dev.db"
```

Generate a secure `NEXTAUTH_SECRET`:
```bash
openssl rand -base64 32
```

3. **Set up the database:**

```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. **Run the development server:**

```bash
npm run dev
```

5. **Open your browser:**

Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
├── app/
│   ├── api/
│   │   ├── auth/          # Authentication endpoints
│   │   ├── qr/            # QR code generation
│   │   └── page-config/   # Page configuration API
│   ├── dashboard/         # User dashboard and editor
│   ├── login/             # Login page
│   ├── register/          # Registration page
│   ├── qr/[uuid]/         # Dynamic QR landing pages
│   └── layout.tsx         # Root layout
├── components/
│   ├── PageBuilder.tsx    # Drag-and-drop page builder
│   └── PageRenderer.tsx   # Renders custom pages
├── lib/
│   ├── auth.ts           # NextAuth configuration
│   └── prisma.ts          # Prisma client
├── prisma/
│   └── schema.prisma      # Database schema
└── types/
    └── next-auth.d.ts     # NextAuth type definitions
```

## Usage

1. **Register an account** - Create a new account at `/register`
2. **Get your QR code** - After registration, you'll automatically get a unique QR code
3. **Customize your page** - Go to the dashboard and click "Edit Page" to customize your landing page
4. **Add components** - Use the drag-and-drop editor to add text, images, buttons, and more
5. **Save and share** - Save your page and share your QR code!

## Database Schema

- **User** - User accounts with authentication
- **QRCode** - Unique QR codes linked to users
- **PageConfig** - Customizable page configurations

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [NextAuth.js Documentation](https://next-auth.js.org/)
- [@dnd-kit Documentation](https://docs.dndkit.com/)

