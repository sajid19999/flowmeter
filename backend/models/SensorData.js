const db = require('../config/database');
const { v4: uuidv4 } = require('uuid');

class SensorData {
  // Store sensor data
  static async create(data) {
    const { device_id, instant_flow, total_flow, pulse_width, density, low_alarm, high_alarm } = data;
    const id = uuidv4();
    
    const query = `
      INSERT INTO sensor_data (id, device_id, instant_flow, total_flow, pulse_width, density, low_alarm, high_alarm) 
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
      RETURNING *
    `;
    
    const values = [id, device_id, instant_flow, total_flow, pulse_width, density, low_alarm, high_alarm];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Get latest sensor data for a device
  static async getLatest(deviceId) {
    const query = `
      SELECT * FROM sensor_data 
      WHERE device_id = $1 
      ORDER BY timestamp DESC 
      LIMIT 1
    `;
    const result = await db.query(query, [deviceId]);
    return result.rows[0];
  }

  // Get historical data for charts
  static async getHistoricalData(deviceId, days = 30) {
    const query = `
      SELECT 
        DATE(timestamp) as date,
        AVG(instant_flow) as avg_instant_flow,
        MAX(instant_flow) as max_flow,
        MIN(instant_flow) as min_flow
      FROM sensor_data 
      WHERE device_id = $1 AND timestamp >= CURRENT_DATE - INTERVAL '${days} days'
      GROUP BY DATE(timestamp)
      ORDER BY date ASC
    `;
    const result = await db.query(query, [deviceId]);
    return result.rows;
  }

  // Get data for specific time range
  static async getDataByTimeRange(deviceId, startDate, endDate) {
    const query = `
      SELECT * FROM sensor_data 
      WHERE device_id = $1 AND timestamp BETWEEN $2 AND $3 
      ORDER BY timestamp ASC
    `;
    const result = await db.query(query, [deviceId, startDate, endDate]);
    return result.rows;
  }
}

module.exports = SensorData;