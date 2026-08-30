# Learnique Frontend

React.js frontend for the Learnique education platform.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Setup environment:**
   ```bash
   cp .env.example .env
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

## Environment Variables

```env
VITE_API_URL=http://localhost:8000/api
```

## Features

- **Browse Classes**: Filter by subject, grade level, search
- **Teacher Profiles**: View details and send enquiries
- **Enrollment System**: Complete online enrollment
- **Admin Dashboard**: Manage all platform data
- **Responsive Design**: Mobile-first approach
- **Animations**: Smooth Framer Motion animations

## Pages

- `/` - Home
- `/about` - About Us
- `/classes` - Browse Classes
- `/classes/:id` - Class Details
- `/teachers` - Browse Teachers
- `/teachers/:id` - Teacher Profile
- `/enroll` - Enrollment Form
- `/enroll/:classId` - Enroll in Specific Class
- `/contact` - Contact Us
- `/login` - Admin Login
- `/admin/dashboard` - Admin Dashboard

## Development

```bash
npm run dev     # Start dev server
npm run build   # Build for production
npm run preview # Preview production build
```

## Deployment

1. Build: `npm run build`
2. Deploy `dist` folder to hosting service
3. Set `VITE_API_URL` environment variable

## Tech Stack

- React 18.2
- Vite 5.0
- React Router DOM 6.20
- Tailwind CSS 3.3
- Framer Motion 10.16
- Axios 1.6
