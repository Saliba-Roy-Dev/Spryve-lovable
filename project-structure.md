# Ignitia Project Structure

This is the complete source code for the Ignitia startup program discovery platform.

## Project Structure
```
ignitia/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── index.css
│   ├── lib/
│   │   └── utils.ts
│   ├── pages/
│   │   ├── Index.tsx
│   │   ├── StartupPrograms.tsx
│   │   ├── Resources.tsx
│   │   └── NotFound.tsx
│   ├── components/
│   │   ├── hero-section.tsx
│   │   ├── tableone-layout.tsx
│   │   ├── theme-toggle.tsx
│   │   ├── category-buttons.tsx
│   │   ├── program-filters.tsx
│   │   ├── program-card.tsx
│   │   ├── programs-section.tsx
│   │   └── ui/
│   │       ├── navigation.tsx
│   │       ├── button.tsx
│   │       ├── card.tsx
│   │       ├── badge.tsx
│   │       ├── input.tsx
│   │       ├── select.tsx
│   │       ├── separator.tsx
│   │       ├── dropdown-menu.tsx
│   │       ├── dialog.tsx
│   │       ├── drawer.tsx
│   │       ├── checkbox.tsx
│   │       ├── collapsible.tsx
│   │       └── [other UI components]
│   └── hooks/
│       └── use-mobile.tsx
└── package.json (managed by system)
```

## Installation
1. Extract all files to your project directory
2. Run `npm install` or `yarn install`
3. Run `npm run dev` or `yarn dev` to start development server

## Features
- Responsive design with dark/light mode
- Startup program discovery
- Resource hub
- Interactive navigation with dropdowns
- Modern UI with shadcn components
- Tailwind CSS with custom design system