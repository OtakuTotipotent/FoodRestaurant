# FoodRest Frontend

React storefront and admin interface built with Vite and Tailwind CSS 4.

## Stack

- React 19 and Vite
- React Router
- Redux Toolkit and React Redux
- Tailwind CSS 4
- Axios
- React Icons

## Install and run

```bash
npm install
```

Create `.env` from `.env.example`, then start the development server:

```bash
npm run dev
```

PowerShell environment-file setup:

```powershell
Copy-Item .env.example .env
```

Set `VITE_INTERNAL_API_URL` to the backend API origin. The default is `http://localhost:5000`.

## Source structure

```text
src/
├── api/          # API clients grouped by domain
├── components/   # Shared UI, layout, product, order and home components
├── context/      # Theme and public restaurant settings
├── hooks/        # Reusable data hooks
├── pages/        # Storefront and admin pages
├── schemas/      # Client-side validation schemas
├── store/        # Redux state
└── utils/        # Shared formatting and data helpers
```

## Design system

- **Light theme:** white surfaces, green-600 primary actions and headings, neutral gray text.
- **Dark theme:** black surfaces, white/gray text and blurred glass navigation surfaces.
- **Primary actions:** green background, white text and a subtle scale hover.
- **Secondary actions:** white/transparent surface with green border and text, opacity hover.
- **Cards:** no translate hover; use a subtle green border on hover.
- **Loading:** shared spinner, button loading state and reusable card skeletons.

Restaurant contact information and ordering options are loaded from the backend. Administrators can change those settings without editing frontend source files.
