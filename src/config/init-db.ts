import fs from 'node:fs';
import path from 'node:path';
import { pool } from './db';

async function initializeDatabase() {
    try {
        const sql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
        await pool.query(sql);
        console.log('Database tables initialized successfully.');
    } catch (error) {
        console.error('Database initialization failed:', error);
        process.exitCode = 1;
    } finally {
        await pool.end();
    }
}

void initializeDatabase();
