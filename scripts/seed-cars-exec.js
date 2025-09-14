#!/usr/bin/env node

/**
 * Executable Car Fleet Seeding Script
 * Run with: npm run seed-cars or node scripts/seed-cars-exec.js
 */

const { exec } = require('child_process');
const path = require('path');

console.log('🚗 Car Fleet Seeding Utility');
console.log('============================\n');

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3004';

async function checkServerStatus() {
  console.log('🔍 Checking server status...');
  try {
    const response = await fetch(`${API_BASE}/api/health`);
    if (response.ok) {
      console.log('✅ Server is running\n');
      return true;
    }
  } catch (error) {
    console.log('❌ Server is not running');
    console.log('💡 Please start the development server first: npm run dev\n');
    return false;
  }
}

async function seedViaAPI() {
  try {
    console.log('📊 Getting current database status...');
    
    const statsResponse = await fetch(`${API_BASE}/api/cars/admin/bulk`, {
      headers: {
        'Authorization': 'Bearer dev-mock-jwt-token-for-testing'
      }
    });

    if (statsResponse.ok) {
      const stats = await statsResponse.json();
      if (stats.success) {
        console.log(`   Current cars: ${stats.data.currentCarsCount}`);
        console.log(`   Available to import: ${stats.data.availableForImport}`);
        console.log(`   Total after import: ${stats.data.totalAfterImport}\n`);
      }
    }

    console.log('🚀 Starting car fleet import...');
    
    const importResponse = await fetch(`${API_BASE}/api/cars/admin/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer dev-mock-jwt-token-for-testing'
      },
      body: JSON.stringify({ 
        action: 'import', 
        confirm: true 
      })
    });

    if (!importResponse.ok) {
      throw new Error(`Import failed: ${importResponse.status} ${importResponse.statusText}`);
    }

    const result = await importResponse.json();
    
    if (result.success) {
      console.log('✅ Import completed successfully!');
      console.log(`   Successfully imported: ${result.data.success} cars`);
      console.log(`   Failed imports: ${result.data.failed} cars`);
      console.log(`   Success rate: ${((result.data.success / result.data.total) * 100).toFixed(1)}%`);
      
      if (result.data.errors.length > 0) {
        console.log('\n⚠️  Some errors occurred:');
        result.data.errors.slice(0, 5).forEach(error => {
          console.log(`   • ${error}`);
        });
        if (result.data.errors.length > 5) {
          console.log(`   • ... and ${result.data.errors.length - 5} more errors`);
        }
      }
      
      console.log('\n🎉 Your car rental platform now has a comprehensive fleet!');
      console.log('🌐 Access the admin panel to view all cars: http://localhost:3004/admin/cars');
      
    } else {
      console.error('❌ Import failed:', result.message);
    }

  } catch (error) {
    console.error('💥 Error during import:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Ensure the development server is running (npm run dev)');
    console.log('   • Check that you have admin privileges');
    console.log('   • Try accessing the admin interface manually');
  }
}

async function seedDirectly() {
  console.log('🔄 Attempting direct database seeding...');
  console.log('⚠️  This method requires TypeScript compilation\n');
  
  // Try to compile and run the TypeScript seeding script
  const tsConfigPath = path.join(process.cwd(), 'tsconfig.json');
  const seedScript = path.join(process.cwd(), 'scripts', 'seed-cars.ts');
  
  const command = `npx tsx "${seedScript}"`;
  
  exec(command, (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Direct seeding failed:', error.message);
      console.log('\n💡 Try using the API method instead');
      console.log('   1. Start the dev server: npm run dev');
      console.log('   2. Run this script again');
      return;
    }
    
    if (stderr) {
      console.log('⚠️  Warnings:', stderr);
    }
    
    console.log(stdout);
  });
}

async function main() {
  console.log('🎯 Choose seeding method:');
  console.log('   1. API-based seeding (recommended)');
  console.log('   2. Direct database seeding\n');
  
  // Check if server is running for API method
  const serverRunning = await checkServerStatus();
  
  if (serverRunning) {
    console.log('📡 Using API-based seeding method...\n');
    await seedViaAPI();
  } else {
    console.log('💾 Attempting direct seeding method...\n');
    await seedDirectly();
  }
}

// Add fetch polyfill for Node.js
if (typeof fetch === 'undefined') {
  global.fetch = require('node-fetch');
}

main().catch(console.error);