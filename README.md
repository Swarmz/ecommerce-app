# Ecommerce Search Filter

A full-stack ecommerce application featuring a search and filter system. This project consists of a Ruby on Rails API backend and a React frontend built with TypeScript and Vite.

## Project Structure

- **`api/`**: The backend API powered by Ruby on Rails.
- **`frontend/`**: The frontend application built with React, TypeScript, and Vite.

## Tech Stack

### Backend
- **Framework**: Ruby on Rails (API mode)
- **Database**: PostgreSQL
- **Authentication**: Custom authentication (User model with `has_secure_password`)

### Frontend
- **Framework**: React 19
- **Build Tool**: Vite
- **Language**: TypeScript
- **Icons**: Lucide React
- **HTTP Client**: Axios
- **Utilities**: Lodash

## Getting Started

To get the project up and running locally, follow the instructions for both the backend and frontend.

### Prerequisites

- Ruby (refer to `api/.ruby-version`)
- Node.js and npm/yarn/pnpm
- PostgreSQL (or the database configured in `api/config/database.yml`)

### Backend Setup (API)

1. Navigate to the `api` directory:
   ```bash
   cd api
   ```
2. Install dependencies:
   ```bash
   bundle install
   ```
3. Setup the database:
   ```bash
   bin/rails db:prepare
   ```
4. Start the Rails server:
   ```bash
   bin/rails server
   ```

The API will be available at `http://localhost:3000`.

### Frontend Setup

1. Navigate to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```

The frontend will be available at the URL provided by Vite (usually `http://localhost:5173`).

## Features

- [x] Product listing with categories
- [x] User authentication (API side)
- [x] Search functionality (to be implemented/documented)
- [x] Category filtering (to be implemented/documented)

## License

This project is open-source and available under the [MIT License](LICENSE).
