# Node.js Backend

This is a Node.js backend server built with Express.js for the React project.

## Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Or start the production server:
   ```bash
   npm start
   ```

The server will run on `http://localhost:5000` by default.

## API Endpoints

- `GET /` - Welcome message
- `GET /api/health` - Health check
- `GET /api/data` - Get all data items
- `POST /api/data` - Create new data item (requires `name` in body)
- `PUT /api/data/:id` - Update data item by ID
- `DELETE /api/data/:id` - Delete data item by ID

## Environment Variables

Create a `.env` file in the backend directory with:

```
PORT=5000
NODE_ENV=development
```

## Integration with React Frontend

The backend is configured with CORS to allow requests from the React frontend. You can make API calls from your React components using fetch or axios.</content>
<parameter name="filePath">c:\Users\JC-16\Desktop\pres3\presintaion\backend\README.md