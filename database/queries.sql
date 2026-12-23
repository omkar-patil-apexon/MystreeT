-- Read / inspect (safe to run against the local application database).
SELECT id, name, brand, price, sizes_csv, stock_qty FROM product WHERE deleted = FALSE ORDER BY name;
SELECT id, email, is_admin FROM users;
SELECT id, user_id, status, total FROM orders ORDER BY created_at DESC;

-- CRUD examples only. Application CRUD is implemented with Spring Data JPA and services.
-- Uncomment individually in a disposable database. Do not bypass API validation in normal use.
-- INSERT INTO product(id,name,brand,description,price,image_url,sizes_csv,stock_qty)
-- VALUES(gen_random_uuid(),'Everyday Sneaker','MyStreeT','A simple example',99.99,'/images/air.svg','7,8,9,10',10);
-- UPDATE product SET price=89.99 WHERE id='replace-with-product-uuid';
-- UPDATE product SET deleted=TRUE WHERE id='replace-with-product-uuid'; -- logical DELETE
-- SELECT * FROM orders WHERE user_id='replace-with-user-uuid';
-- SELECT * FROM order_item WHERE order_id='replace-with-order-uuid';
