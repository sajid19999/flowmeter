const db = require('../config/database');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

class User {
  // Create new user
  static async create(userData) {
    const { username, email, password, role = 'user' } = userData;
    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 12);
    
    const query = `
      INSERT INTO users (id, username, email, password, role) 
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING id, username, email, role, created_at
    `;
    
    const values = [id, username, email, hashedPassword, role];
    const result = await db.query(query, values);
    return result.rows[0];
  }

  // Find user by email
  static async findByEmail(email) {
    const query = `
      SELECT id, username, email, password, role, created_at 
      FROM users WHERE email = $1
    `;
    const result = await db.query(query, [email]);
    return result.rows[0];
  }

  // Find user by username
  static async findByUsername(username) {
    const query = `
      SELECT id, username, email, password, role, created_at 
      FROM users WHERE username = $1
    `;
    const result = await db.query(query, [username]);
    return result.rows[0];
  }

  // Find user by ID
  static async findById(id) {
    const query = `
      SELECT id, username, email, role, created_at 
      FROM users WHERE id = $1
    `;
    const result = await db.query(query, [id]);
    return result.rows[0];
  }

  // Verify password
  static async verifyPassword(plainPassword, hashedPassword) {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }

  // Check if email or username exists
  static async exists(email, username) {
    const query = `
      SELECT EXISTS(
        SELECT 1 FROM users WHERE email = $1 OR username = $2
      )
    `;
    const result = await db.query(query, [email, username]);
    return result.rows[0].exists;
  }
}

module.exports = User;