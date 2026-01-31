// lib/db.js
import { JsonDB, Config } from 'node-json-db';

// ایجاد فایل دیتابیس در روت پروژه به نام myDatabase.json
// پارامتر دوم true برای ذخیره اتوماتیک است
const db = new JsonDB(new Config('myDatabase', true, false, '/'));

export default db;
