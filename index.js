import express from 'express';
import bodyParser from 'body-parser';
import authRouter from './routes/auth.js';
import usersRouter from './routes/users.js';
import recordsRouter from './routes/records.js';
import dashboardRouter from './routes/dashboard.js';
import { init } from './db.js';
import { authenticate } from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 3000;

await init();

app.use(bodyParser.json());

app.use('/auth', authRouter);
app.use('/users', authenticate, usersRouter);
app.use('/records', authenticate, recordsRouter);
app.use('/dashboard', authenticate, dashboardRouter);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error', details: err.message });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
