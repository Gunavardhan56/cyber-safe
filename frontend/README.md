# Frontend - CyberSafe Complaint Management System

A React-based frontend application for managing cybersecurity complaints with user and admin interfaces.

## Prerequisites

- **Node.js** (v14 or higher recommended)
- **npm** (comes with Node.js) or **yarn**

## Installation

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
   
   **Note:** The `--legacy-peer-deps` flag is required due to a version conflict between `react-day-picker` and `date-fns`. Alternatively, if you have yarn installed:
   ```bash
   yarn install
   ```

## Running the Project

### Development Mode

Start the development server:
```bash
npm start
```

The application will open automatically in your browser at [http://localhost:3000](http://localhost:3000).

The page will reload automatically when you make changes to the code.

### Building for Production

Create a production build:
```bash
npm run build
```

This creates an optimized production build in the `build` folder.

### Running Tests

Run the test suite:
```bash
npm test
```

## Project Structure

```
frontend/
├── public/              # Static assets
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/          # Page components
│   ├── hooks/          # Custom React hooks
│   ├── lib/            # Utility libraries
│   ├── utils/          # Helper functions
│   ├── App.js          # Main App component
│   └── index.js        # Entry point
├── plugins/            # Custom webpack plugins
└── package.json        # Dependencies and scripts
```

## Features

- **User Authentication**: Login system with localStorage-based auth
- **Complaint Management**: Create, view, and track cybersecurity complaints
- **Admin Dashboard**: Admin interface for reviewing and managing complaints
- **Modern UI**: Built with Radix UI components and Tailwind CSS

## Available Scripts

- `npm start` - Starts the development server
- `npm run build` - Creates a production build
- `npm test` - Runs the test suite

## Technologies Used

- **React** 19.0.0
- **React Router** 7.5.1
- **Tailwind CSS** 3.4.17
- **Radix UI** - UI component library
- **CRACO** - Create React App Configuration Override
- **Axios** - HTTP client

## Troubleshooting

### Port Already in Use

If port 3000 is already in use, the development server will prompt you to use a different port.

### Dependency Conflicts

If you encounter dependency conflicts, use:
```bash
npm install --legacy-peer-deps
```

### Missing Dependencies

If you see import errors after installation, try:
```bash
rm -rf node_modules package-lock.json
npm install --legacy-peer-deps
```

### Error: Cannot find module 'ajv/dist/compile/codegen'

If you encounter this error, install the missing dependency:
```bash
npm install ajv --legacy-peer-deps
```
This dependency is now included in package.json and should be installed automatically.

## Browser Support

This project supports the latest versions of:
- Chrome
- Firefox
- Safari
- Edge

## License

This project is private and proprietary.
