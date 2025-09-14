/**
 * Quick script to import all generated cars into the platform
 * Usage: node scripts/import-cars.js
 */

const API_BASE = 'http://localhost:3004';

async function importAllCars() {
  try {
    console.log('🚗 Starting car fleet import process...\n');

    // First, get preview of what will be imported
    console.log('📋 Getting import preview...');
    const previewResponse = await fetch(`${API_BASE}/api/cars/admin/bulk`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer dev-mock-jwt-token-for-testing'
      },
      body: JSON.stringify({ action: 'preview' })
    });

    if (!previewResponse.ok) {
      throw new Error(`Preview failed: ${previewResponse.status} ${previewResponse.statusText}`);
    }

    const previewData = await previewResponse.json();
    
    if (previewData.success) {
      console.log('📊 Import Preview:');
      console.log(`   • Total cars to import: ${previewData.data.totalCars}`);
      console.log(`   • Number of brands: ${previewData.data.brandsCount}`);
      console.log(`   • Car types: ${previewData.data.carTypes.join(', ')}`);
      console.log(`   • Sample cars:`);
      previewData.data.sampleCars.forEach((car, index) => {
        console.log(`     ${index + 1}. ${car.year} ${car.brand} ${car.model} (${car.type}) - ${car.dailyRate} MAD/day`);
      });
      console.log('');
    }

    // Get current database stats
    console.log('📈 Checking current database...');
    const statsResponse = await fetch(`${API_BASE}/api/cars/admin/bulk`, {
      headers: {
        'Authorization': 'Bearer dev-mock-jwt-token-for-testing'
      }
    });

    if (statsResponse.ok) {
      const statsData = await statsResponse.json();
      if (statsData.success) {
        console.log(`   • Current cars in database: ${statsData.data.currentCarsCount}`);
        console.log(`   • Total after import: ${statsData.data.totalAfterImport}`);
        console.log('');
      }
    }

    // Proceed with import
    console.log('🚀 Starting bulk import...');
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

    const importData = await importResponse.json();
    
    if (importData.success) {
      console.log('✅ Import completed successfully!');
      console.log(`   • Successfully imported: ${importData.data.success} cars`);
      console.log(`   • Failed imports: ${importData.data.failed} cars`);
      
      if (importData.data.errors.length > 0) {
        console.log('\n⚠️  Errors encountered:');
        importData.data.errors.slice(0, 10).forEach(error => {
          console.log(`   • ${error}`);
        });
        
        if (importData.data.errors.length > 10) {
          console.log(`   • ... and ${importData.data.errors.length - 10} more errors`);
        }
      }
    } else {
      console.error('❌ Import failed:', importData.message);
    }

  } catch (error) {
    console.error('💥 Error during import:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Make sure the development server is running (npm run dev)');
    console.log('   • Check that the API endpoints are accessible');
    console.log('   • Verify authentication is working properly');
  }
}

// Run the import if this script is executed directly
if (require.main === module) {
  importAllCars();
}

module.exports = { importAllCars };