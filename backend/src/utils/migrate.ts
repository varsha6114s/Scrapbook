import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query, testConnection, closePool } from '../config/database.config.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

interface Migration {
  filename: string;
  sql: string;
}

// Get all migration files
const getMigrationFiles = (): Migration[] => {
  const migrationsDir = path.join(__dirname, '../../migrations');
  
  if (!fs.existsSync(migrationsDir)) {
    console.error('❌ Migrations directory not found:', migrationsDir);
    return [];
  }

  const files = fs.readdirSync(migrationsDir)
    .filter(file => file.endsWith('.sql'))
    .sort(); // Ensure migrations run in order

  return files.map(filename => ({
    filename,
    sql: fs.readFileSync(path.join(migrationsDir, filename), 'utf-8'),
  }));
};

// Create migrations tracking table
const createMigrationsTable = async () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) UNIQUE NOT NULL,
      executed_at TIMESTAMP DEFAULT NOW()
    );
  `;
  await query(sql);
};

// Check if migration has been executed
const isMigrationExecuted = async (filename: string): Promise<boolean> => {
  const result = await query(
    'SELECT 1 FROM migrations WHERE filename = $1',
    [filename]
  );
  return result.rowCount! > 0;
};

// Record migration execution
const recordMigration = async (filename: string) => {
  await query(
    'INSERT INTO migrations (filename) VALUES ($1)',
    [filename]
  );
};

// Run a single migration
const runMigration = async (migration: Migration) => {
  console.log(`📝 Running migration: ${migration.filename}`);
  
  try {
    // Execute the migration SQL
    await query(migration.sql);
    
    // Record the migration
    await recordMigration(migration.filename);
    
    console.log(`✅ Migration completed: ${migration.filename}`);
  } catch (error) {
    console.error(`❌ Migration failed: ${migration.filename}`);
    throw error;
  }
};

// Run all pending migrations
export const runMigrations = async () => {
  try {
    console.log('🚀 Starting database migrations...\n');

    // Test database connection
    const connected = await testConnection();
    if (!connected) {
      throw new Error('Database connection failed');
    }

    // Create migrations tracking table
    await createMigrationsTable();

    // Get all migration files
    const migrations = getMigrationFiles();
    
    if (migrations.length === 0) {
      console.log('⚠️  No migration files found');
      return;
    }

    console.log(`Found ${migrations.length} migration file(s)\n`);

    // Run each migration
    let executedCount = 0;
    for (const migration of migrations) {
      const executed = await isMigrationExecuted(migration.filename);
      
      if (executed) {
        console.log(`⏭️  Skipping (already executed): ${migration.filename}`);
      } else {
        await runMigration(migration);
        executedCount++;
      }
    }

    console.log(`\n✨ Migrations complete! Executed ${executedCount} new migration(s)`);
  } catch (error) {
    console.error('\n❌ Migration error:', error);
    throw error;
  }
};

// Reset database (drop all tables) - USE WITH CAUTION
export const resetDatabase = async () => {
  console.log('⚠️  WARNING: Resetting database (dropping all tables)...');
  
  try {
    await query(`
      DROP TABLE IF EXISTS ai_generations CASCADE;
      DROP TABLE IF EXISTS shares CASCADE;
      DROP TABLE IF EXISTS versions CASCADE;
      DROP TABLE IF EXISTS assets CASCADE;
      DROP TABLE IF EXISTS projects CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
      DROP TABLE IF EXISTS migrations CASCADE;
      DROP FUNCTION IF EXISTS update_updated_at_column CASCADE;
    `);
    
    console.log('✅ Database reset complete');
  } catch (error) {
    console.error('❌ Database reset failed:', error);
    throw error;
  }
};

// CLI interface
const main = async () => {
  const command = process.argv[2];

  try {
    if (command === 'reset') {
      await resetDatabase();
      await runMigrations();
    } else if (command === 'run' || !command) {
      await runMigrations();
    } else {
      console.log('Usage: npm run migrate [run|reset]');
      console.log('  run   - Run pending migrations (default)');
      console.log('  reset - Drop all tables and run all migrations');
    }
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  } finally {
    await closePool();
  }
};

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
