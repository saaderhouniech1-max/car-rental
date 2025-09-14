import { MigrationInterface, QueryRunner, Table, TableIndex, TableForeignKey } from 'typeorm';

export class CreateInitialTables1700000000000 implements MigrationInterface {
  name = 'CreateInitialTables1700000000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create ENUM types
    await queryRunner.query(`
      CREATE TYPE "public"."user_role_enum" AS ENUM('user', 'admin', 'moderator')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."fuel_type_enum" AS ENUM('gasoline', 'diesel', 'electric', 'hybrid')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."transmission_enum" AS ENUM('manual', 'automatic')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."car_status_enum" AS ENUM('available', 'maintenance', 'rented', 'inactive')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."booking_status_enum" AS ENUM('pending', 'confirmed', 'active', 'completed', 'cancelled')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."payment_status_enum" AS ENUM('pending', 'paid', 'refunded')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."payment_method_enum" AS ENUM('credit_card', 'paypal', 'stripe', 'cash')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."maintenance_type_enum" AS ENUM('scheduled', 'repair', 'inspection')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."maintenance_status_enum" AS ENUM('scheduled', 'in_progress', 'completed')
    `);

    await queryRunner.query(`
      CREATE TYPE "public"."notification_type_enum" AS ENUM('booking', 'payment', 'maintenance', 'system')
    `);

    // Create USERS table
    await queryRunner.createTable(
      new Table({
        name: 'users',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'email',
            type: 'varchar',
            length: '255',
            isUnique: true,
          },
          {
            name: 'password_hash',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'first_name',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'last_name',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'phone',
            type: 'varchar',
            length: '20',
            isNullable: true,
          },
          {
            name: 'avatar_url',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'role',
            type: 'enum',
            enum: ['user', 'admin', 'moderator'],
            default: "'user'",
          },
          {
            name: 'is_verified',
            type: 'boolean',
            default: false,
          },
          {
            name: 'is_active',
            type: 'boolean',
            default: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create CARS table
    await queryRunner.createTable(
      new Table({
        name: 'cars',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'owner_id',
            type: 'uuid',
          },
          {
            name: 'brand',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'model',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'year',
            type: 'int',
          },
          {
            name: 'license_plate',
            type: 'varchar',
            length: '20',
            isUnique: true,
          },
          {
            name: 'vin',
            type: 'varchar',
            length: '17',
            isNullable: true,
          },
          {
            name: 'color',
            type: 'varchar',
            length: '50',
            isNullable: true,
          },
          {
            name: 'fuel_type',
            type: 'enum',
            enum: ['gasoline', 'diesel', 'electric', 'hybrid'],
            isNullable: true,
          },
          {
            name: 'transmission',
            type: 'enum',
            enum: ['manual', 'automatic'],
            isNullable: true,
          },
          {
            name: 'seats',
            type: 'int',
            default: 5,
          },
          {
            name: 'daily_rate',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'hourly_rate',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'features',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'images',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'location_lat',
            type: 'decimal',
            precision: 10,
            scale: 8,
            isNullable: true,
          },
          {
            name: 'location_lng',
            type: 'decimal',
            precision: 11,
            scale: 8,
            isNullable: true,
          },
          {
            name: 'address',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['available', 'maintenance', 'rented', 'inactive'],
            default: "'available'",
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create BOOKINGS table
    await queryRunner.createTable(
      new Table({
        name: 'bookings',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'car_id',
            type: 'uuid',
          },
          {
            name: 'start_date',
            type: 'timestamp',
          },
          {
            name: 'end_date',
            type: 'timestamp',
          },
          {
            name: 'pickup_location',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'dropoff_location',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'total_amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'confirmed', 'active', 'completed', 'cancelled'],
            default: "'pending'",
          },
          {
            name: 'payment_status',
            type: 'enum',
            enum: ['pending', 'paid', 'refunded'],
            default: "'pending'",
          },
          {
            name: 'notes',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create PAYMENTS table
    await queryRunner.createTable(
      new Table({
        name: 'payments',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'booking_id',
            type: 'uuid',
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'amount',
            type: 'decimal',
            precision: 10,
            scale: 2,
          },
          {
            name: 'currency',
            type: 'varchar',
            length: '3',
            default: "'USD'",
          },
          {
            name: 'payment_method',
            type: 'enum',
            enum: ['credit_card', 'paypal', 'stripe', 'cash'],
          },
          {
            name: 'transaction_id',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['pending', 'completed', 'failed', 'refunded'],
            default: "'pending'",
          },
          {
            name: 'gateway_response',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create REVIEWS table
    await queryRunner.createTable(
      new Table({
        name: 'reviews',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'booking_id',
            type: 'uuid',
          },
          {
            name: 'reviewer_id',
            type: 'uuid',
          },
          {
            name: 'car_id',
            type: 'uuid',
          },
          {
            name: 'rating',
            type: 'int',
          },
          {
            name: 'comment',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create MAINTENANCE table
    await queryRunner.createTable(
      new Table({
        name: 'maintenance',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'car_id',
            type: 'uuid',
          },
          {
            name: 'type',
            type: 'enum',
            enum: ['scheduled', 'repair', 'inspection'],
          },
          {
            name: 'description',
            type: 'text',
          },
          {
            name: 'cost',
            type: 'decimal',
            precision: 10,
            scale: 2,
            isNullable: true,
          },
          {
            name: 'start_date',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'end_date',
            type: 'timestamp',
            isNullable: true,
          },
          {
            name: 'status',
            type: 'enum',
            enum: ['scheduled', 'in_progress', 'completed'],
            default: "'scheduled'",
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Create NOTIFICATIONS table
    await queryRunner.createTable(
      new Table({
        name: 'notifications',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            default: 'gen_random_uuid()',
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'type',
            type: 'enum',
            enum: ['booking', 'payment', 'maintenance', 'system'],
          },
          {
            name: 'title',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'message',
            type: 'text',
          },
          {
            name: 'is_read',
            type: 'boolean',
            default: false,
          },
          {
            name: 'data',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    // Add Foreign Keys
    await queryRunner.createForeignKey(
      'cars',
      new TableForeignKey({
        columnNames: ['owner_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'bookings',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'bookings',
      new TableForeignKey({
        columnNames: ['car_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'cars',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'payments',
      new TableForeignKey({
        columnNames: ['booking_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'bookings',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'payments',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'reviews',
      new TableForeignKey({
        columnNames: ['booking_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'bookings',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'reviews',
      new TableForeignKey({
        columnNames: ['reviewer_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'reviews',
      new TableForeignKey({
        columnNames: ['car_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'cars',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'maintenance',
      new TableForeignKey({
        columnNames: ['car_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'cars',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'notifications',
      new TableForeignKey({
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    // Add Indexes for Performance
    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'idx_users_email',
        columnNames: ['email'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'idx_users_role',
        columnNames: ['role'],
      }),
    );

    await queryRunner.createIndex(
      'users',
      new TableIndex({
        name: 'idx_users_active',
        columnNames: ['is_active'],
      }),
    );

    await queryRunner.createIndex(
      'cars',
      new TableIndex({
        name: 'idx_cars_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'cars',
      new TableIndex({
        name: 'idx_cars_location',
        columnNames: ['location_lat', 'location_lng'],
      }),
    );

    await queryRunner.createIndex(
      'cars',
      new TableIndex({
        name: 'idx_cars_brand_model',
        columnNames: ['brand', 'model'],
      }),
    );

    await queryRunner.createIndex(
      'cars',
      new TableIndex({
        name: 'idx_cars_owner',
        columnNames: ['owner_id'],
      }),
    );

    await queryRunner.createIndex(
      'bookings',
      new TableIndex({
        name: 'idx_bookings_dates',
        columnNames: ['start_date', 'end_date'],
      }),
    );

    await queryRunner.createIndex(
      'bookings',
      new TableIndex({
        name: 'idx_bookings_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'bookings',
      new TableIndex({
        name: 'idx_bookings_user',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createIndex(
      'bookings',
      new TableIndex({
        name: 'idx_bookings_car',
        columnNames: ['car_id'],
      }),
    );

    await queryRunner.createIndex(
      'payments',
      new TableIndex({
        name: 'idx_payments_status',
        columnNames: ['status'],
      }),
    );

    await queryRunner.createIndex(
      'payments',
      new TableIndex({
        name: 'idx_payments_booking',
        columnNames: ['booking_id'],
      }),
    );

    await queryRunner.createIndex(
      'payments',
      new TableIndex({
        name: 'idx_payments_user',
        columnNames: ['user_id'],
      }),
    );

    await queryRunner.createIndex(
      'reviews',
      new TableIndex({
        name: 'idx_reviews_car',
        columnNames: ['car_id'],
      }),
    );

    await queryRunner.createIndex(
      'reviews',
      new TableIndex({
        name: 'idx_reviews_rating',
        columnNames: ['rating'],
      }),
    );

    await queryRunner.createIndex(
      'notifications',
      new TableIndex({
        name: 'idx_notifications_user_read',
        columnNames: ['user_id', 'is_read'],
      }),
    );

    await queryRunner.createIndex(
      'notifications',
      new TableIndex({
        name: 'idx_notifications_type',
        columnNames: ['type'],
      }),
    );

    // Add Constraints
    await queryRunner.query(`
      ALTER TABLE users ADD CONSTRAINT chk_email_format 
      CHECK (email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')
    `);

    await queryRunner.query(`
      ALTER TABLE users ADD CONSTRAINT chk_phone_format 
      CHECK (phone ~* '^\+?[1-9]\d{1,14}$' OR phone IS NULL)
    `);

    await queryRunner.query(`
      ALTER TABLE cars ADD CONSTRAINT chk_year 
      CHECK (year >= 1900 AND year <= EXTRACT(YEAR FROM CURRENT_DATE) + 1)
    `);

    await queryRunner.query(`
      ALTER TABLE cars ADD CONSTRAINT chk_daily_rate 
      CHECK (daily_rate > 0)
    `);

    await queryRunner.query(`
      ALTER TABLE cars ADD CONSTRAINT chk_vin_length 
      CHECK (LENGTH(vin) = 17 OR vin IS NULL)
    `);

    await queryRunner.query(`
      ALTER TABLE bookings ADD CONSTRAINT chk_booking_dates 
      CHECK (end_date > start_date)
    `);

    await queryRunner.query(`
      ALTER TABLE bookings ADD CONSTRAINT chk_total_amount 
      CHECK (total_amount > 0)
    `);

    await queryRunner.query(`
      ALTER TABLE reviews ADD CONSTRAINT chk_rating 
      CHECK (rating >= 1 AND rating <= 5)
    `);

    // Create Triggers for auto-updating updated_at
    await queryRunner.query(`
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
          NEW.updated_at = CURRENT_TIMESTAMP;
          RETURN NEW;
      END;
      $$ language 'plpgsql'
    `);

    await queryRunner.query(`
      CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()
    `);

    await queryRunner.query(`
      CREATE TRIGGER update_cars_updated_at BEFORE UPDATE ON cars
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()
    `);

    await queryRunner.query(`
      CREATE TRIGGER update_bookings_updated_at BEFORE UPDATE ON bookings
      FOR EACH ROW EXECUTE FUNCTION update_updated_at_column()
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop triggers
    await queryRunner.query('DROP TRIGGER IF EXISTS update_bookings_updated_at ON bookings');
    await queryRunner.query('DROP TRIGGER IF EXISTS update_cars_updated_at ON cars');
    await queryRunner.query('DROP TRIGGER IF EXISTS update_users_updated_at ON users');
    await queryRunner.query('DROP FUNCTION IF EXISTS update_updated_at_column()');

    // Drop tables
    await queryRunner.dropTable('notifications');
    await queryRunner.dropTable('maintenance');
    await queryRunner.dropTable('reviews');
    await queryRunner.dropTable('payments');
    await queryRunner.dropTable('bookings');
    await queryRunner.dropTable('cars');
    await queryRunner.dropTable('users');

    // Drop ENUM types
    await queryRunner.query('DROP TYPE IF EXISTS "public"."notification_type_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."maintenance_status_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."maintenance_type_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."payment_method_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."payment_status_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."booking_status_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."car_status_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."transmission_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."fuel_type_enum"');
    await queryRunner.query('DROP TYPE IF EXISTS "public"."user_role_enum"');
  }
}
