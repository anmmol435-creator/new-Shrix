# Hostinger Static Deployment

This project is a static React + Vite website. It does not need a backend server.

## File Manager Upload

1. Open a terminal in the project root folder.
2. Create a production build:

   ```bash
   npm install
   npm run build
   ```

3. Upload the contents of `dist` to Hostinger's `public_html` folder.
4. Make sure `.htaccess` is uploaded too. It is included in `dist` after the build and keeps direct page refreshes such as `/crm` or `/contact` working.

If you upload a zip file in Hostinger File Manager, zip the files inside `dist`, not the `dist` folder itself. After extraction, `index.html` should be directly inside `public_html`.

Use `hostinger-upload.zip` for File Manager upload. Extract it inside `public_html`.

## Hostinger Project Import Settings

Use these settings if Hostinger builds the project for you:

```text
Framework: Vite
Install command: npm install
Build command: npm run build
Output directory: dist
Root directory: /
Node.js version: 20 or newer
```

The repository root is configured as the Vite project for Hostinger. The source files live in `Shrix`, and `vite.config.js` builds them into the root `dist` folder.

## Forms

The Contact and Register forms are static-hosting friendly and send submissions to:

```text
shrixtechnologies@gmail.com
```

They use FormSubmit, so the first submission may require confirming an activation email sent to `shrixtechnologies@gmail.com`.
