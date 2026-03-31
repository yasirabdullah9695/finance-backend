const express = require('express');
const { pool, ensureSchema } = require('./db');
const dotenv = require('dotenv');

dotenv.config();
const app = express();
app.use(express.json());

function validateSchoolFields({ name, address, latitude, longitude }) {
  if (!name || typeof name !== 'string' || !name.trim()) return 'name is required and must be a non-empty string';
  if (!address || typeof address !== 'string' || !address.trim()) return 'address is required and must be a non-empty string';
  if (latitude === undefined || latitude === null || isNaN(Number(latitude))) return 'latitude is required and must be a number';
  if (longitude === undefined || longitude === null || isNaN(Number(longitude))) return 'longitude is required and must be a number';

  const latNum = Number(latitude);
  const lngNum = Number(longitude);
  if (latNum < -90 || latNum > 90) return 'latitude must be between -90 and 90';
  if (lngNum < -180 || lngNum > 180) return 'longitude must be between -180 and 180';

  return null;
}

app.post('/addSchool', async (req, res) => {
  try {
    const { name, address, latitude, longitude } = req.body;
    const error = validateSchoolFields({ name, address, latitude, longitude });
    if (error) return res.status(400).json({ success: false, error });

    const [result] = await pool.execute(
      'INSERT INTO schools (name, address, latitude, longitude) VALUES (?, ?, ?, ?)',
      [name.trim(), address.trim(), Number(latitude), Number(longitude)]
    );

    return res.status(201).json({ success: true, data: { id: result.insertId, name, address, latitude: Number(latitude), longitude: Number(longitude) } });
  } catch (e) {
    console.error('addSchool error', e);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

app.get('/listSchools', async (req, res) => {
  try {
    const userLat = parseFloat(req.query.latitude || req.query.lat);
    const userLng = parseFloat(req.query.longitude || req.query.lng);

    if (Number.isNaN(userLat) || Number.isNaN(userLng)) {
      return res.status(400).json({ success: false, error: 'Query parameters "latitude" and "longitude" are required and must be numbers' });
    }

    // Haversine formula in SQL
    const sql = `
      SELECT id, name, address, latitude, longitude,
        (6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(latitude)) * COS(RADIANS(longitude) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(latitude))
        )) AS distance_km
      FROM schools
      ORDER BY distance_km ASC
    `;

    const [rows] = await pool.execute(sql, [userLat, userLng, userLat]);

    return res.json({ success: true, userLocation: { latitude: userLat, longitude: userLng }, data: rows });
  } catch (e) {
    console.error('listSchools error', e);
    return res.status(500).json({ success: false, error: 'Internal Server Error' });
  }
});

// Healthcheck endpoint for deployment verification
app.get('/health', (req, res) => {
  res.json({ success: true, status: 'ok' });
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Endpoint not found' });
});

const port = Number(process.env.PORT || 3000);

(async function start() {
  try {
    await ensureSchema();
    app.listen(port, () => {
      console.log(`School Locator API listening on port ${port}`);
    });
  } catch (e) {
    console.error('startup error', e);
    process.exit(1);
  }
})();
