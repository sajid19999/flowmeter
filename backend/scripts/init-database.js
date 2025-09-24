const db = require('../config/database');

const createTables = async () => {
  try {
    console.log('🚀 Starting database initialization...');

    // Create users table
    const createUsersTable = `
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create devices table
    const createDevicesTable = `
      CREATE TABLE IF NOT EXISTS devices (
        id UUID PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        device_id VARCHAR(100) UNIQUE NOT NULL,
        ip_address INET,
        location VARCHAR(255),
        status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'maintenance')),
        last_seen TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `;

    // Create sensor_data table
    const createSensorDataTable = `
      CREATE TABLE IF NOT EXISTS sensor_data (
        id UUID PRIMARY KEY,
        device_id VARCHAR(100) NOT NULL,
        instant_flow DECIMAL(10, 4),
        total_flow DECIMAL(15, 4),
        pulse_width INTEGER,
        density DECIMAL(8, 4),
        low_alarm BOOLEAN DEFAULT FALSE,
        high_alarm BOOLEAN DEFAULT FALSE,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (device_id) REFERENCES devices(device_id) ON DELETE CASCADE
      );
    `;

    // Create indexes for better performance
    const createIndexes = `
      CREATE INDEX IF NOT EXISTS idx_sensor_data_device_id ON sensor_data(device_id);
      CREATE INDEX IF NOT EXISTS idx_sensor_data_timestamp ON sensor_data(timestamp);
      CREATE INDEX IF NOT EXISTS idx_devices_device_id ON devices(device_id);
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
    `;

    // Create trigger to update updated_at timestamp
    const createUpdatedAtTrigger = `
      CREATE OR REPLACE FUNCTION update_updated_at_column()
      RETURNS TRIGGER AS $$
      BEGIN
        NEW.updated_at = CURRENT_TIMESTAMP;
        RETURN NEW;
      END;
      $$ language 'plpgsql';

      DROP TRIGGER IF EXISTS update_users_updated_at ON users;
      CREATE TRIGGER update_users_updated_at 
        BEFORE UPDATE ON users 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

      DROP TRIGGER IF EXISTS update_devices_updated_at ON devices;
      CREATE TRIGGER update_devices_updated_at 
        BEFORE UPDATE ON devices 
        FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
    `;

    // Execute table creation
    console.log('📊 Creating users table...');
    await db.query(createUsersTable);
    
    console.log('📊 Creating devices table...');
    await db.query(createDevicesTable);
    
    console.log('📊 Creating sensor_data table...');
    await db.query(createSensorDataTable);
    
    console.log('📊 Creating indexes...');
    await db.query(createIndexes);
    
    console.log('📊 Creating triggers...');
    await db.query(createUpdatedAtTrigger);

    console.log('✅ Database initialization completed successfully!');
    console.log('📋 Created tables: users, devices, sensor_data');
    console.log('📋 Created indexes for performance optimization');
    console.log('📋 Created triggers for automatic timestamp updates');

  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    throw error;
  }
};

// Run the initialization
const main = async () => {
  try {
    await createTables();
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    process.exit(1);
  }
};

// Run if this file is executed directly
if (require.main === module) {
  main();
}

module.exports = { createTables };