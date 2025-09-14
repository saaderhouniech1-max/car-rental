#!/usr/bin/env node

/**
 * Nas Laan AI Platform - Simple Database Seeding Script
 * This script populates the database with sample data that matches the current schema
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

async function seedSimpleDatabase() {
  const client = new Client(dbConfig);
  
  try {
    console.log('🌱 Starting simple database seeding...');
    
    // Connect to database
    await client.connect();
    console.log('✅ Connected to database');
    
    // Read and execute simple seed data SQL
    const seedDataPath = path.join(__dirname, 'seed-data-simple.sql');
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
    
    console.log('🎉 Simple database seeding completed successfully!');
    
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
    
    console.log('\n🔑 Login Credentials:');
    console.log('Admin: admin@naslaan.com / password123');
    console.log('User: user1@example.com / password123');
    
  } catch (error) {
    console.error('❌ Simple database seeding failed:', error);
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
  seedSimpleDatabase()
    .then(() => {
      console.log('\n🚀 Simple seeding script completed!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Simple seeding script failed:', error);
      process.exit(1);
    });
}

module.exports = { seedSimpleDatabase };
