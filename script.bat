@echo off
REM Create folder structure
mkdir src
mkdir src\config
mkdir src\controllers
mkdir src\middlewares
mkdir src\models
mkdir src\routes

REM Create empty .ts files
type nul > src\config\config.ts
type nul > src\controllers\itemController.ts
type nul > src\middlewares\errorHandler.ts
type nul > src\models\item.ts
type nul > src\routes\itemRoutes.ts
type nul > src\app.ts
type nul > src\server.ts

REM Create common config files (optional placeholders)
type nul > .env
type nul > .eslintrc.js
type nul > .prettierrc

echo Project structure created successfully!
pause