// lib/db.ts
// Conexión a PostgreSQL - Laboratorio RCE

import { Pool } from "pg";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Inicializa la tabla de productos
export async function initDB() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS products (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        description TEXT,
        price DECIMAL(10,2) DEFAULT 0,
        image VARCHAR(10) DEFAULT '📦'
      )
    `);

    // Insertar productos de ejemplo
    const count = await client.query("SELECT COUNT(*) FROM products");
    if (parseInt(count.rows[0].count) === 0) {
      await client.query(`
        INSERT INTO products (name, description, price, image) VALUES
          ('Laptop Pro', 'Laptop de alta gama para desarrollo', 1299.99, '💻'),
          ('Mechanical Keyboard', 'Teclado mecánico RGB Cherry MX', 149.99, '⌨️'),
          ('Gaming Mouse', 'Mouse ergonómico 16000 DPI', 79.99, '🖱️'),
          ('4K Monitor', 'Monitor 27 pulgadas 144Hz', 449.99, '🖥️'),
          ('Wireless Headset', 'Auriculares con cancelación de ruido', 199.99, '🎧'),
          ('USB-C Hub', 'Hub 7 en 1 con HDMI', 59.99, '🔌')
      `);
    }
  } finally {
    client.release();
  }
}

// Ejecutar query con prepared statements (seguro)
export async function query(text: string, params?: unknown[]) {
  const result = await pool.query(text, params);
  return result.rows;
}

export default pool;
