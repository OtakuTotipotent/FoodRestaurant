# FoodRest

`FoodRest Frontend and Client-Side Source Code`

## Tech Stack

- React 19
- Vite
- Tailwind CSS v4
- React Router
- Redux Toolkit
- React Redux
- Axios
- Formik
- Yup
- React Icons

## Project Structure

```tree
src/
├── api/              # Axios instance and API modules
├── components/       # Reusable UI components
│   ├── auth/
│   ├── common/
│   ├── home/
│   ├── layout/
│   └── products/
├── hooks/            # Reusable React hooks
├── pages/            # Route-level pages
├── schemas/          # Form validation schemas
├── store/            # Redux state management
└── utils/            # Reusable utilities
```

## Prerequisites

- Node.js
- npm
- FoodRest backend running locally or accessible through its API URL

## Setup

- Install dependencies from the frontend directory:

```bash
npm install
```

- Create a `.env` file using `.env.example` as a reference, then set the values required for your environment.

- Start the development server:

```bash
npm run dev
```

## TODOs

- Sync theme to system

## Color Palette

- **Body**: bg-white, dark:bg-gray-900
- **Heading**: text-blue-950, dark:text-white, dark:text-green-600
- **Text**: text-gray-600, dark:text-gray-200
- **elements**: bg-gray-200, dark:bg-gray-700
- **Error**: bg-red-400, dark:bg-red-500/50, text-white, dark:text-gray-200, text-red-400/500
- **Borders**: border-gray-200, dark:border-gray-700/40,
- **Shadow**: shadow-md, shadow-gray-100, dark:shadow-gray-950/30

## Credits

[Afnan Muhammad](https://github.com/OtakuTotipotent) has designed, built, and maintained this project since November 2026.
