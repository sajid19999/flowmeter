const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class Device {
  // Get all devices
  static async findAll() {
    const query = `
      SELECT id, name, device_id, ip_address, location, status, last_seen, created_at 
      FROM devices ORDER BY created_at DESC
    `;
    const result = await db.query(query);
    return result.rows;
  }

  // Find device by ID
  static async findById(id) {
    const query = `
      SELECT id, name, device_id, ip_address, location, status, last_seen, created_at 
      FROM devices WHERE id = $1
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Find device by device_id
  static async findByDeviceId(deviceId) {
    const query = `
      SELECT id, name, device_id, ip_address, location, status, last_seen, created_at 
      FROM devices WHERE device_id = $1
    `;
    const result = await db.query(query, [deviceId]);
    return result.rows[0];
  }

  // Create new device
  static async create(deviceData) {
    const { name, device_id, ip_address, location, status = 'offline' } = deviceData;
    const id = uuidv4();
    
    const query = `
      INSERT INTO devices (id, name, device_id, ip_address, location, status) 
      VALUES ($1, $2, $3, $4, $5, $6) 
      RETURNING id, name, device_id, ip_address, location, status, created_at
    `;
    
    const values = [id, name, device_id, ip_address, location, status];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Update device status
  static async updateStatus(id, status) {
    const query = `
      UPDATE devices 
      SET status = $1, last_seen = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP 
      WHERE id = $2 
      RETURNING *
    `;
    const result = await db.query(query, [status, id]);
    return result.rows[0];
  }

  // Delete device
  static async delete(id) {
    const query = 'DELETE FROM devices WHERE id = $1';
    await db.query(query, [id]);
    return true;
  }
}

module.exports = Device;