# Malaysia Scholarship Backend

Express API using the MongoDB Native Driver.

## Setup

1. Open this folder in VS Code.
2. Run `npm install`.
3. Create a local `.env` file in the project root with your MongoDB settings:

   ```env
   MONGODB_URI=mongodb+srv://USERNAME:URL_ENCODED_PASSWORD@YOUR_CLUSTER.mongodb.net/agiledesk?retryWrites=true&w=majority&authSource=admin
   DB_NAME=agiledesk
   PORT=5000
   ```

4. Run `npm run dev`.
5. Check `http://localhost:5000/api/health`.

## Endpoints

- `GET /` — API status
- `GET /api/health` — database status
- `GET /api/scholarships` — list records
- `POST /api/scholarships` — create a record
- `PUT /api/scholarships/:id` — update a record
- `DELETE /api/scholarships/:id` — delete a record

## Security

This is a local development scaffold. Before public deployment, add authentication and authorization and restrict CORS to your site origin. Keep `.env` out of source control, and never put the MongoDB URI or database password in frontend code.
# Malaysia
