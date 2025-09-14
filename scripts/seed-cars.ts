/**
 * Direct Car Database Seeding Script
 * This script directly populates the car database with all generated cars
 * Run this script to instantly add all cars to the platform
 */

import { carDb } from '../lib/car-db';
import { largeCarsDataset } from './generate-cars-dataset';

async function seedCarDatabase() {
  console.log('🚗 Starting direct car database seeding...\n');

  try {
    // Get current car count
    const existingCars = await carDb.getAllCars();
    console.log(`📊 Current cars in database: ${existingCars.length}`);
    console.log(`📦 Cars to import: ${largeCarsDataset.length}`);
    console.log(`📈 Total after import: ${existingCars.length + largeCarsDataset.length}\n`);

    // Show sample of what will be imported
    console.log('🔍 Sample cars to be imported:');
    largeCarsDataset.slice(0, 5).forEach((car, index) => {
      console.log(`   ${index + 1}. ${car.year} ${car.brand} ${car.model} (${car.type}) - ${car.dailyRate} MAD/day`);
    });
    console.log('');

    // Start seeding process
    console.log('🚀 Starting seeding process...');
    let successCount = 0;
    let errorCount = 0;
    const errors: string[] = [];

    for (let i = 0; i < largeCarsDataset.length; i++) {
      try {
        const carData = largeCarsDataset[i];
        
        // Ensure all required fields are present
        const processedCarData = {
          ...carData,
          features: carData.features || [],
          isAvailable: carData.isAvailable ?? true,
          averageRating: carData.averageRating || 0,
          totalReviews: carData.totalReviews || 0,
          availability: carData.availability || [
            {
              startDate: new Date().toISOString().split('T')[0],
              endDate: '2025-12-31',
              isBooked: false
            }
          ]
        };

        // Create the car directly in the database
        await carDb.createCar(processedCarData);
        successCount++;

        // Log progress every 50 cars
        if ((i + 1) % 50 === 0) {
          console.log(`   ✅ Imported ${i + 1}/${largeCarsDataset.length} cars...`);
        }

      } catch (error) {
        errorCount++;
        const errorMessage = `Car ${i + 1} (${largeCarsDataset[i]?.brand} ${largeCarsDataset[i]?.model}): ${error instanceof Error ? error.message : 'Unknown error'}`;
        errors.push(errorMessage);
        console.error(`   ❌ ${errorMessage}`);
      }
    }

    // Final results
    console.log('\n🎉 Seeding completed!');
    console.log(`   ✅ Successfully imported: ${successCount} cars`);
    console.log(`   ❌ Failed imports: ${errorCount} cars`);
    console.log(`   📊 Success rate: ${((successCount / largeCarsDataset.length) * 100).toFixed(1)}%`);

    if (errors.length > 0) {
      console.log('\n⚠️  Import errors (first 10):');
      errors.slice(0, 10).forEach(error => {
        console.log(`   • ${error}`);
      });
      if (errors.length > 10) {
        console.log(`   • ... and ${errors.length - 10} more errors`);
      }
    }

    // Final database stats
    const finalCars = await carDb.getAllCars();
    const brands = Array.from(new Set(finalCars.map(c => c.brand))).sort();
    
    console.log('\n📊 Final Database Statistics:');
    console.log(`   • Total cars: ${finalCars.length}`);
    console.log(`   • Unique brands: ${brands.length}`);
    console.log(`   • Available cars: ${finalCars.filter(c => c.isAvailable).length}`);
    console.log(`   • Average daily rate: ${(finalCars.reduce((sum, c) => sum + c.dailyRate, 0) / finalCars.length).toFixed(0)} MAD`);
    
    console.log('\n🎯 Popular brands:');
    const brandCounts = finalCars.reduce((acc, car) => {
      acc[car.brand] = (acc[car.brand] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    Object.entries(brandCounts)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 10)
      .forEach(([brand, count]) => {
        console.log(`   • ${brand}: ${count} cars`);
      });

    console.log('\n✨ Car fleet seeding completed successfully!');
    console.log('🌐 Your platform now has a comprehensive car inventory ready for customers.');

  } catch (error) {
    console.error('💥 Fatal error during seeding:', error);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Make sure the car database is properly initialized');
    console.log('   • Check that all dependencies are installed');
    console.log('   • Verify the generate-cars-dataset script is working');
    process.exit(1);
  }
}

// Run the seeding if this script is executed directly
if (require.main === module) {
  seedCarDatabase()
    .then(() => {
      console.log('\n🚀 Ready to serve customers with your expanded car fleet!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('Seeding failed:', error);
      process.exit(1);
    });
}

export { seedCarDatabase };
export default seedCarDatabase;