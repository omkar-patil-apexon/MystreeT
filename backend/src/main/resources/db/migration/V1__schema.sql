CREATE TABLE users (
 id UUID PRIMARY KEY, email VARCHAR(254) NOT NULL UNIQUE, password_hash VARCHAR(255) NOT NULL,
 is_admin BOOLEAN NOT NULL DEFAULT FALSE, created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE product (
 id UUID PRIMARY KEY, name VARCHAR(150) NOT NULL, brand VARCHAR(80) NOT NULL, description VARCHAR(4000) NOT NULL,
 price NUMERIC(12,2) NOT NULL CHECK (price > 0), image_url VARCHAR(2000) NOT NULL, sizes_csv VARCHAR(255) NOT NULL,
 stock_qty INTEGER NOT NULL CHECK (stock_qty >= 0), deleted BOOLEAN NOT NULL DEFAULT FALSE,
 created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE orders (
 id UUID PRIMARY KEY, user_id UUID NOT NULL REFERENCES users(id), status VARCHAR(255) NOT NULL DEFAULT 'PLACED' CHECK (status = 'PLACED'),
 shipping_address VARCHAR(2000) NOT NULL, payment_mode VARCHAR(255) NOT NULL CHECK (payment_mode IN ('COD','MOCK','MOCK_UPI')),
 total NUMERIC(12,2) NOT NULL CHECK (total > 0), created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE order_item (
 id UUID PRIMARY KEY, order_id UUID NOT NULL REFERENCES orders(id), product_id UUID NOT NULL REFERENCES product(id),
 name VARCHAR(255) NOT NULL, image_url VARCHAR(2000) NOT NULL, size VARCHAR(255) NOT NULL,
 quantity INTEGER NOT NULL CHECK (quantity > 0), unit_price NUMERIC(12,2) NOT NULL CHECK (unit_price > 0)
);
CREATE INDEX idx_product_brand ON product(brand);
CREATE INDEX idx_orders_user ON orders(user_id,created_at);
CREATE INDEX idx_order_item_order ON order_item(order_id);
CREATE INDEX idx_order_item_product ON order_item(product_id);
