-- MySQL initialization script
-- Runs on first container startup

-- Ensure database exists (handled by MYSQL_DATABASE env var)
-- Set proper charset and collation
ALTER DATABASE dscondominio CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create additional users if needed
-- GRANT ALL PRIVILEGES ON dscondominio.* TO 'dscondominio_user'@'%';
-- FLUSH PRIVILEGES;