#!/usr/bin/env node

/**
 * Nas Laan AI Platform - Database Seeding Script
 * This script populates the database with sample data for testing
 */

const { Client } = require('pg');
const fs = require('fs');
const path = require('path');

// Database configuration
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USERNAME || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  database: process.env.DB_NAME || 'naslaan',
};

async function seedDatabase() {
  const client = new Client(dbConfig);
  
  try {
    console.log('🌱 Starting database seeding...');
    
    // Connect to database
    await client.connect();
    console.log('✅ Connected to database');
    
    // Read and execute seed data SQL
    const seedDataPath = path.join(__dirname, 'seed-data.sql');
    const seedData = fs.readFileSync(seedDataPath, 'utf8');
    
    // Split SQL into individual statements
    const statements = seedData
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0);
    
    console.log(`📝 Executing ${statements.length} SQL statements...`);
    
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i];
      if (statement.trim()) {
        try {
          await client.query(statement);
          console.log(`✅ Statement ${i + 1} executed successfully`);
        } catch (error) {
          console.error(`❌ Error in statement ${i + 1}:`, error.message);
        }
      }
    }
    
    console.log('🎉 Database seeding completed successfully!');
    
    // Display summary
    const summary = await getDatabaseSummary(client);
    console.log('\n📊 Database Summary:');
    console.log(`👥 Users: ${summary.users}`);
    console.log(`🚗 Cars: ${summary.cars}`);
    console.log(`📅 Bookings: ${summary.bookings}`);
    console.log(`💳 Payments: ${summary.payments}`);
    console.log(`⭐ Reviews: ${summary.reviews}`);
    console.log(`🔔 Notifications: ${summary.notifications}`);
    console.log(`🔧 Maintenance: ${summary.maintenance}`);
    
  } catch (error) {
    console.error('❌ Database seeding failed:', error);
    process.exit(1);
  } finally {
    await client.end();
  }
}

async function getDatabaseSummary(client) {
  const tables = ['users', 'cars', 'bookings', 'payments', 'reviews', 'notifications', 'maintenance'];
  const summary = {};
  
  for (const table of tables) {
    try {
      const result = await client.query(`SELECT COUNT(*) FROM ${table}`);
      summary[table] = parseInt(result.rows[0].count);
    } catch (error) {
      summary[table] = 0;
    }
  }
  
  return summary;
}

// Run the seeding script
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('\n🚀 Seeding script completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding script failed:', error);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
