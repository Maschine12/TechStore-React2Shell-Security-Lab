-- init.sql
-- React2Shell Lab - Solo productos

CREATE TABLE IF NOT EXISTS products (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10,2) DEFAULT 0,
    image VARCHAR(10) DEFAULT '📦'
);

INSERT INTO products (name, description, price, image) VALUES
    ('Laptop Pro', 'Laptop de alta gama para desarrollo', 1299.99, '💻'),
    ('Mechanical Keyboard', 'Teclado mecánico RGB Cherry MX', 149.99, '⌨️'),
    ('Gaming Mouse', 'Mouse ergonómico 16000 DPI', 79.99, '🖱️'),
    ('4K Monitor', 'Monitor 27 pulgadas 144Hz', 449.99, '🖥️'),
    ('Wireless Headset', 'Auriculares con cancelación de ruido', 199.99, '🎧'),
    ('USB-C Hub', 'Hub 7 en 1 con HDMI', 59.99, '🔌');
