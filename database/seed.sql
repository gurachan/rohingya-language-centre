-- RLC seed data.
-- Select your database first (DB_NAME in .env); none is hard-coded here.
--
-- WARNING: replace the placeholder password_hash with a real bcrypt
-- hash before using this owner account anywhere reachable.

INSERT INTO categories (name, description) VALUES
    ('Daily Life', 'Everyday vocabulary'),
    ('Family', 'Family and relationships'),
    ('Food', 'Food and drink'),
    ('Animals', 'Animals and nature'),
    ('Human Body', 'Body and health basics'),
    ('Health', 'Medical vocabulary'),
    ('Education', 'School and learning'),
    ('Culture', 'Culture, traditions, and society'),
    ('Religion', 'Religious vocabulary'),
    ('Nature', 'Environment and weather')
ON DUPLICATE KEY UPDATE description = VALUES(description);

INSERT INTO users
(
    full_name,
    email,
    password_hash,
    role,
    status
)
VALUES
(
    'Project Owner',
    'owner@rlc.org',
    '$2b$10$abcdefghijklmnopqrstuv',
    'owner',
    'active'
)
ON DUPLICATE KEY UPDATE full_name = VALUES(full_name);
