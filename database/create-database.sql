-- Run once as a PostgreSQL administrator: psql -U postgres -f database/create-database.sql
CREATE USER mystreet WITH PASSWORD 'mystreet_local';
CREATE DATABASE mystreet OWNER mystreet;
