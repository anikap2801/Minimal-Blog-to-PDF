# Minimal Blog-to-PDF Converter

A full-stack web application that converts online blog articles into clean, downloadable PDF documents. Users simply provide a blog URL, and the application extracts the main article content, removes advertisements and unnecessary page elements, and generates a well-formatted PDF for offline reading or printing.

The project follows a client-server architecture with a **React** frontend and an **Express.js** backend. It leverages **Cheerio** for HTML parsing and **Puppeteer/PDFKit** for PDF generation. The development process followed **Agile methodologies**, with **Jira** used for sprint planning, backlog management, user story tracking, and task assignment. Additional security measures such as URL validation, content sanitization, authentication, and automated testing ensure a secure and reliable application.

---

## Features

- Convert blog URLs into downloadable PDF documents
- Extract only the main article content
- Remove advertisements and unnecessary HTML elements
- Generate clean, print-friendly PDF files
- Secure URL validation and content sanitization
- Authentication and protected routes
- RESTful API architecture
- Automated testing using Jest
- Agile project management using Jira for sprint planning and issue tracking

---

## Tech Stack

### Frontend
- React
- HTML5
- CSS3
- JavaScript

### Backend
- Node.js
- Express.js

### Libraries & Tools
- Puppeteer
- PDFKit
- Cheerio
- Axios
- JWT Authentication
- Jest

### Project Management
- Jira (Agile Scrum)

### Version Control
- Git
- GitHub

---

## How It Works

1. Enter a valid blog URL.
2. The backend fetches the webpage.
3. Cheerio extracts the main article content.
4. Unwanted elements such as advertisements and sidebars are removed.
5. Puppeteer/PDFKit generates a clean, downloadable PDF.
6. The user downloads the generated PDF.

---

## Development Workflow

This project was developed following **Agile Scrum** practices.

- Sprint Planning
- Product Backlog Management
- User Story Tracking
- Task Assignment
- Progress Monitoring using **Jira**
- Version Control using **Git & GitHub**

---

## Team

**Error-418**

Developed as part of the **Software Engineering** course project at **PES University**.