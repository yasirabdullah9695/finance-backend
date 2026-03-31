# School Locator API

Node.js + Express API for managing schools with proximity search.

## Features
- MySQL schema creation / migration at startup
- `POST /addSchool` for school creation
- `GET /listSchools` to list schools sorted by proximity

## Setup
1. Install dependencies
   - `npm install`
2. Copy `.env.example` to `.env` and configure MySQL credentials.
3. Run server
   - `npm run dev` (for hot reload)
   - `npm start` (production)

## Database schema
- Table: `schools`
  - `id` INT PRIMARY KEY AUTO_INCREMENT
  - `name` VARCHAR(255) NOT NULL
  - `address` VARCHAR(255) NOT NULL
  - `latitude` FLOAT NOT NULL
  - `longitude` FLOAT NOT NULL
  - `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP

## API
### POST /addSchool
- Body JSON:
  - `name` (string, required)
  - `address` (string, required)
  - `latitude` (number, required -90..90)
  - `longitude` (number, required -180..180)

#### Success response
- `201`
- `{ success: true, data: { id, name, address, latitude, longitude }}`

### GET /listSchools
- Query params:
  - `latitude` (number, required)
  - `longitude` (number, required)

#### Success response
- `200`
- `{ success: true, userLocation: {...}, data: [ { id, name, address, latitude, longitude, distance_km } ... ] }

## Postman
- `postman_collection.json` in repository includes example requests and expected responses.

## Deploy
1. Ensure hosting can connect to MySQL (hosted DB or cloud DB).
2. Set env vars: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `PORT`.
3. `npm install && npm start`.

## Testing
- Use Postman collection or curl.
- Add school:
  `POST /addSchool` JSON `{ "name": "Example School", "address": "123 St", "latitude": 40.7128, "longitude": -74.0060 }`
- List schools:
  `GET /listSchools?latitude=40.7128&longitude=-74.0060`
- Health check:
  `GET /health` returns `{ "success": true, "status": "ok" }`

## Submission Checklist
1. Push all files to GitHub repo:
   - `git init`
   - `git add .`
   - `git commit -m "Complete assignment"`
   - `git branch -M main`
   - `git remote add origin https://github.com/<your-username>/<repo>.git`
   - `git push -u origin main`
2. Provide these links to reviewer:
   - GitHub repository URL
   - Live API base URL (Railway/Render/Heroku/ngrok)
   - Postman collection public share URL
3. Verify API is online:
   - `curl https://<live-url>/health`
   - `curl -X POST https://<live-url>/addSchool -H "Content-Type: application/json" -d '{"name":"A","address":"B","latitude":1,"longitude":2}'`
   - `curl "https://<live-url>/listSchools?latitude=1&longitude=2"`
4. Optional: Attach `postman_collection.json` and README in submission package.

