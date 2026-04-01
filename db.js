import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import bcrypt from 'bcrypt';

const adapter = new JSONFile('data.json');
const db = new Low(adapter, { users: [], records: [] });

const init = async () => {
  await db.read();
  db.data = db.data || { users: [], records: [] };

  if (!db.data.users.find((u) => u.username === 'admin')) {
    const hashed = bcrypt.hashSync('admin123', 10);
    const now = new Date().toISOString();
    db.data.users.push({
      id: 1,
      username: 'admin',
      password: hashed,
      role: 'admin',
      status: 'active',
      createdAt: now,
      updatedAt: now
    });
    await db.write();
    console.log('Seeded admin user: admin/admin123');
  }
};

const _nextId = (items) => (items.length ? Math.max(...items.map((i) => i.id)) + 1 : 1);

const getUserByUsername = async (username) => {
  await db.read();
  return db.data.users.find((u) => u.username === username);
};

const getUserById = async (id) => {
  await db.read();
  return db.data.users.find((u) => u.id === Number(id));
};

const createUser = async ({ username, password, role, status }) => {
  await db.read();
  const id = _nextId(db.data.users);
  const now = new Date().toISOString();

  const user = {
    id,
    username,
    password,
    role,
    status,
    createdAt: now,
    updatedAt: now
  };
  db.data.users.push(user);
  await db.write();
  return user;
};

const updateUser = async (id, updates) => {
  await db.read();
  const user = db.data.users.find((u) => u.id === Number(id));
  if (!user) return null;
  Object.assign(user, updates, { updatedAt: new Date().toISOString() });
  await db.write();
  return user;
};

const getAllUsers = async () => {
  await db.read();
  return db.data.users;
};

const getRecords = async (filter = {}) => {
  await db.read();
  let records = db.data.records;
  if (filter.type) records = records.filter((r) => r.type === filter.type);
  if (filter.category) records = records.filter((r) => r.category === filter.category);
  if (filter.from) records = records.filter((r) => new Date(r.date) >= new Date(filter.from));
  if (filter.to) records = records.filter((r) => new Date(r.date) <= new Date(filter.to));
  records = records.sort((a, b) => new Date(b.date) - new Date(a.date));
  return records;
};

const getRecordById = async (id) => {
  await db.read();
  return db.data.records.find((r) => r.id === Number(id));
};

const createRecord = async (record) => {
  await db.read();
  const id = _nextId(db.data.records);
  const now = new Date().toISOString();
  const newRecord = { id, ...record, createdAt: now, updatedAt: now };
  db.data.records.push(newRecord);
  await db.write();
  return newRecord;
};

const updateRecord = async (id, updates) => {
  await db.read();
  const record = db.data.records.find((r) => r.id === Number(id));
  if (!record) return null;
  Object.assign(record, updates, { updatedAt: new Date().toISOString() });
  await db.write();
  return record;
};

const deleteRecord = async (id) => {
  await db.read();
  const idx = db.data.records.findIndex((r) => r.id === Number(id));
  if (idx === -1) return false;
  db.data.records.splice(idx, 1);
  await db.write();
  return true;
};

const getDashboardSummary = async (filter = {}) => {
  const records = await getRecords(filter);
  const totalIncome = records.filter((r) => r.type === 'income').reduce((sum, r) => sum + Number(r.amount), 0);
  const totalExpense = records.filter((r) => r.type === 'expense').reduce((sum, r) => sum + Number(r.amount), 0);
  const netBalance = totalIncome - totalExpense;

  const categoryTotals = Object.values(records.reduce((acc, r) => {
    const key = `${r.category}-${r.type}`;
    if (!acc[key]) acc[key] = { category: r.category, type: r.type, total: 0 };
    acc[key].total += Number(r.amount);
    return acc;
  }, {}));

  const recentActivity = records.slice(0, 10);

  const trendsMap = records.reduce((map, r) => {
    const month = r.date.slice(0, 7);
    if (!map[month]) map[month] = { month, income: 0, expense: 0 };
    map[month][r.type] += Number(r.amount);
    return map;
  }, {});

  const trends = Object.values(trendsMap).sort((a, b) => b.month.localeCompare(a.month)).slice(0, 12);

  return { totalIncome, totalExpense, netBalance, categoryTotals, recentActivity, trends };
};

export { init, getUserByUsername, getUserById, createUser, updateUser, getAllUsers, getRecords, getRecordById, createRecord, updateRecord, deleteRecord, getDashboardSummary };

