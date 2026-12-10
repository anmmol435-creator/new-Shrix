# Shrix Technologies - Web Application

This repository contains the full source code, backend, and static production build for Shrix Technologies website deployment on Hostinger.

## Folder Structure
- `Shrix/`: React + Vite frontend source files and assets.
- `backend/`: Node.js + Express backend server routes and configuration.
- `dist/`: Built production web app ready for static hosting (includes `.htaccess`).
- `HOSTINGER_DEPLOY.md`: Hostinger upload & deployment instructions.

## Building & Deploying
```bash
npm install
npm run build
```
Upload the contents of `dist/` directly into Hostinger `public_html`.
