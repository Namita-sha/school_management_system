# School Management System

A full-stack school management system built as an internship project. It has a public website, online admissions, and separate portals for the principal, teachers and students.

## Features

- **Public website:** hero slider, academics, extracurriculars and an admissions guide
- **Online admission form:** families apply online, and the principal approves or rejects
- **Principal portal:** manage teachers, students and admission requests
- **Teacher portal:** mark attendance by class, subject and date
- **Student portal:** view personal attendance with a summary
- **Secure login:** role-based access and a forced password change at first login

## Screenshots

![Homepage](docs/screenshots/home.png)
![Portal select](docs/screenshots/login.png)
![Dashboard](docs/screenshots/dashboard.png)

## Tech stack

- **Client:** React, TypeScript, Vite, Tailwind CSS v4
- **Server:** Node.js, Express, MongoDB

## Run the client

```bash
cd client
npm install
npm run dev
```

The site opens at http://localhost:5173.

## Run the server

```bash
cd server
npm install
```

Copy the example environment file, fill in your values, then start the server with your usual command.

## Note on images

The photos used on the website are for demonstration purposes only. This is an internship project and not a public website.