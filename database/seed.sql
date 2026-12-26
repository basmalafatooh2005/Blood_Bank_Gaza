-- ============================================================================
-- Blood Bank Cloud Platform (Gaza) - Realistic Sample Data (Seed)
-- Privacy Notice: 100% synthetic/sample data for testing only. No real PII.
-- Aligned 100% with Team General & Frontend/Backend Agreement.
--
-- Summary of seeded records:
--   - institutions    : 8 rows  (4 Blood Banks + 4 Hospitals)
--   - users           : 10 rows (1 Admin, 4 Blood Bank Staff, 4 Hospital Staff, 1 Inactive)
--   - blood_inventory : 64 rows (4 Blood Banks x 8 Blood Groups x 2 Components) -> exceeds 50-record rule
--   - blood_requests  : 8 rows  (covering Pending, Accepted, Completed, Rejected, Cancelled)
--   - request_history : 14 rows (full audit trail for the 8 requests)
--   - alerts          : 8 rows  (low_stock, urgent_request, status_change)
--   Total records     : 112 rows
--
-- Demo Login Password for ALL seeded users: password
-- (Stored as standard bcrypt hash compatible with Python passlib/bcrypt & PHP/Laravel)
-- ============================================================================

BEGIN;

-- ----------------------------------------------------------------------------
-- 1. Institutions (IDs 1..4 = Blood Banks, IDs 5..8 = Hospitals)
-- ----------------------------------------------------------------------------
INSERT INTO institutions (institution_id, name, institution_type, location, phone, is_active) VALUES
(1, 'Central Gaza Blood Bank (Demo)',    'blood_bank', 'Gaza City',       '08-2800001', TRUE),
(2, 'Middle Area Blood Bank (Demo)',     'blood_bank', 'Deir al-Balah',   '08-2500002', TRUE),
(3, 'Southern Gaza Blood Bank (Demo)',   'blood_bank', 'Khan Younis',     '08-2000003', TRUE),
(4, 'Northern Gaza Blood Bank (Demo)',   'blood_bank', 'Jabalia',         '08-2400004', TRUE),
(5, 'Al-Amal Field Hospital (Demo)',     'hospital',   'Gaza City',       '08-2800005', TRUE),
(6, 'Al-Wafa Central Hospital (Demo)',   'hospital',   'Nuseirat',        '08-2500006', TRUE),
(7, 'Al-Salam Medical Center (Demo)',    'hospital',   'Khan Younis',     '08-2000007', TRUE),
(8, 'North Care Hospital (Demo)',        'hospital',   'Beit Lahia',      '08-2400008', TRUE);

-- ----------------------------------------------------------------------------
-- 2. Users (Demo password for all accounts: "password")
-- ----------------------------------------------------------------------------
INSERT INTO users (user_id, institution_id, full_name, email, password_hash, role, is_active) VALUES
(1,  NULL, 'System Admin Demo',        'admin@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin',      TRUE),
(2,  1,    'Noor Al-Masri (Demo)',     'bank1@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'blood_bank', TRUE),
(3,  2,    'Omar Al-Najjar (Demo)',    'bank2@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'blood_bank', TRUE),
(4,  3,    'Huda Al-Qassas (Demo)',    'bank3@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'blood_bank', TRUE),
(5,  4,    'Tariq Al-Haddad (Demo)',   'bank4@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'blood_bank', TRUE),
(6,  5,    'Dr. Salma Abed (Demo)',    'hosp1@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'hospital',   TRUE),
(7,  6,    'Dr. Rami Khalil (Demo)',   'hosp2@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'hospital',   TRUE),
(8,  7,    'Dr. Lina Darwish (Demo)',  'hosp3@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'hospital',   TRUE),
(9,  8,    'Dr. Sami Hamdan (Demo)',   'hosp4@bloodbank.local',     '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'hospital',   TRUE),
(10, 5,    'Disabled Account (Demo)',  'disabled@bloodbank.local',  '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'hospital',   FALSE);

-- ----------------------------------------------------------------------------
-- 3. Blood_Inventory (64 rows: 4 Blood Banks x 8 Groups x 2 Components)
-- Components use exact agreed names: 'Whole Blood' and 'Red Cells'
-- ----------------------------------------------------------------------------
INSERT INTO blood_inventory (inventory_id, institution_id, blood_group, blood_component, total_quantity, reserved_quantity, minimum_stock, last_updated) VALUES
-- Blood Bank 1: Central Gaza Blood Bank (IDs 1..16)
(1,  1, 'A+',  'Whole Blood', 18, 0, 6, NOW() - INTERVAL '2 hours'),
(2,  1, 'A+',  'Red Cells',   14, 0, 5, NOW() - INTERVAL '2 hours'),
(3,  1, 'A-',  'Whole Blood',  7, 0, 4, NOW() - INTERVAL '3 hours'),
(4,  1, 'A-',  'Red Cells',    6, 0, 4, NOW() - INTERVAL '3 hours'),
(5,  1, 'B+',  'Whole Blood', 15, 0, 5, NOW() - INTERVAL '1 hour'),
(6,  1, 'B+',  'Red Cells',   11, 0, 5, NOW() - INTERVAL '1 hour'),
(7,  1, 'B-',  'Whole Blood',  4, 0, 5, NOW() - INTERVAL '4 hours'), -- low stock
(8,  1, 'B-',  'Red Cells',    5, 0, 4, NOW() - INTERVAL '4 hours'),
(9,  1, 'AB+', 'Whole Blood',  9, 0, 4, NOW() - INTERVAL '2 hours'),
(10, 1, 'AB+', 'Red Cells',    8, 0, 4, NOW() - INTERVAL '2 hours'),
(11, 1, 'AB-', 'Whole Blood',  3, 0, 4, NOW() - INTERVAL '5 hours'), -- low stock
(12, 1, 'AB-', 'Red Cells',    4, 0, 3, NOW() - INTERVAL '5 hours'),
(13, 1, 'O+',  'Whole Blood', 22, 0, 8, NOW() - INTERVAL '1 hour'),
(14, 1, 'O+',  'Red Cells',   19, 0, 8, NOW() - INTERVAL '1 hour'),
(15, 1, 'O-',  'Whole Blood',  8, 3, 6, NOW() - INTERVAL '30 minutes'), -- 3 reserved by Request #2
(16, 1, 'O-',  'Red Cells',    6, 0, 5, NOW() - INTERVAL '30 minutes'),

-- Blood Bank 2: Middle Area Blood Bank (IDs 17..32)
(17, 2, 'A+',  'Whole Blood', 14, 0, 5, NOW() - INTERVAL '2 hours'),
(18, 2, 'A+',  'Red Cells',   12, 0, 5, NOW() - INTERVAL '2 hours'),
(19, 2, 'A-',  'Whole Blood',  6, 0, 4, NOW() - INTERVAL '3 hours'),
(20, 2, 'A-',  'Red Cells',    5, 0, 4, NOW() - INTERVAL '3 hours'),
(21, 2, 'B+',  'Whole Blood', 13, 0, 5, NOW() - INTERVAL '1 hour'),
(22, 2, 'B+',  'Red Cells',   10, 0, 5, NOW() - INTERVAL '1 hour'),
(23, 2, 'B-',  'Whole Blood',  5, 0, 4, NOW() - INTERVAL '4 hours'),
(24, 2, 'B-',  'Red Cells',    4, 0, 4, NOW() - INTERVAL '4 hours'),
(25, 2, 'AB+', 'Whole Blood',  7, 0, 3, NOW() - INTERVAL '2 hours'),
(26, 2, 'AB+', 'Red Cells',    6, 0, 3, NOW() - INTERVAL '2 hours'),
(27, 2, 'AB-', 'Whole Blood',  2, 0, 4, NOW() - INTERVAL '6 hours'), -- low stock
(28, 2, 'AB-', 'Red Cells',    3, 0, 3, NOW() - INTERVAL '6 hours'),
(29, 2, 'O+',  'Whole Blood', 17, 0, 7, NOW() - INTERVAL '1 hour'),
(30, 2, 'O+',  'Red Cells',   15, 0, 7, NOW() - INTERVAL '1 hour'),
(31, 2, 'O-',  'Whole Blood',  6, 2, 5, NOW() - INTERVAL '45 minutes'), -- 2 reserved by Request #3
(32, 2, 'O-',  'Red Cells',    3, 0, 5, NOW() - INTERVAL '45 minutes'), -- available=3; Request #7 asks 5 -> over-stock test!

-- Blood Bank 3: Southern Gaza Blood Bank (IDs 33..48)
(33, 3, 'A+',  'Whole Blood', 16, 0, 6, NOW() - INTERVAL '2 hours'),
(34, 3, 'A+',  'Red Cells',   13, 0, 5, NOW() - INTERVAL '2 hours'),
(35, 3, 'A-',  'Whole Blood',  8, 0, 4, NOW() - INTERVAL '3 hours'),
(36, 3, 'A-',  'Red Cells',    7, 0, 4, NOW() - INTERVAL '3 hours'),
(37, 3, 'B+',  'Whole Blood', 12, 0, 5, NOW() - INTERVAL '2 hours'),
(38, 3, 'B+',  'Red Cells',    9, 0, 5, NOW() - INTERVAL '2 hours'),
(39, 3, 'B-',  'Whole Blood',  6, 0, 4, NOW() - INTERVAL '5 hours'),
(40, 3, 'B-',  'Red Cells',    5, 0, 4, NOW() - INTERVAL '5 hours'),
(41, 3, 'AB+', 'Whole Blood',  8, 0, 4, NOW() - INTERVAL '3 hours'),
(42, 3, 'AB+', 'Red Cells',    7, 0, 4, NOW() - INTERVAL '3 hours'),
(43, 3, 'AB-', 'Whole Blood',  4, 0, 3, NOW() - INTERVAL '4 hours'),
(44, 3, 'AB-', 'Red Cells',    3, 0, 3, NOW() - INTERVAL '4 hours'),
(45, 3, 'O+',  'Whole Blood', 20, 0, 8, NOW() - INTERVAL '1 hour'),
(46, 3, 'O+',  'Red Cells',   16, 0, 7, NOW() - INTERVAL '1 hour'),
(47, 3, 'O-',  'Whole Blood',  5, 0, 5, NOW() - INTERVAL '1 hour'),
(48, 3, 'O-',  'Red Cells',    4, 0, 5, NOW() - INTERVAL '1 hour'), -- low stock

-- Blood Bank 4: Northern Gaza Blood Bank (IDs 49..64)
(49, 4, 'A+',  'Whole Blood', 11, 0, 5, NOW() - INTERVAL '3 hours'),
(50, 4, 'A+',  'Red Cells',    9, 0, 5, NOW() - INTERVAL '3 hours'),
(51, 4, 'A-',  'Whole Blood',  5, 0, 4, NOW() - INTERVAL '4 hours'),
(52, 4, 'A-',  'Red Cells',    4, 0, 4, NOW() - INTERVAL '4 hours'),
(53, 4, 'B+',  'Whole Blood', 10, 0, 5, NOW() - INTERVAL '2 hours'),
(54, 4, 'B+',  'Red Cells',    8, 0, 4, NOW() - INTERVAL '2 hours'),
(55, 4, 'B-',  'Whole Blood',  3, 0, 4, NOW() - INTERVAL '5 hours'), -- low stock
(56, 4, 'B-',  'Red Cells',    4, 0, 4, NOW() - INTERVAL '5 hours'),
(57, 4, 'AB+', 'Whole Blood',  6, 0, 3, NOW() - INTERVAL '3 hours'),
(58, 4, 'AB+', 'Red Cells',    5, 0, 3, NOW() - INTERVAL '3 hours'),
(59, 4, 'AB-', 'Whole Blood',  2, 0, 3, NOW() - INTERVAL '6 hours'), -- low stock
(60, 4, 'AB-', 'Red Cells',    2, 0, 3, NOW() - INTERVAL '6 hours'), -- low stock
(61, 4, 'O+',  'Whole Blood', 14, 0, 6, NOW() - INTERVAL '2 hours'),
(62, 4, 'O+',  'Red Cells',   11, 0, 6, NOW() - INTERVAL '2 hours'),
(63, 4, 'O-',  'Whole Blood',  5, 0, 5, NOW() - INTERVAL '2 hours'),
(64, 4, 'O-',  'Red Cells',    4, 0, 5, NOW() - INTERVAL '2 hours'); -- low stock

-- ----------------------------------------------------------------------------
-- 4. Blood_Requests (8 realistic requests covering all 5 agreed statuses)
-- ----------------------------------------------------------------------------
INSERT INTO blood_requests (request_id, hospital_id, blood_bank_id, requested_by, inventory_id, requested_quantity, priority, status, created_at, updated_at) VALUES
-- Pending: Hospital 5 -> Bank 1 (A+ Whole Blood, qty 3)
(1, 5, 1, 6, 1,  3, 'Urgent',   'Pending',   NOW() - INTERVAL '40 minutes', NOW() - INTERVAL '40 minutes'),
-- Accepted (3 units reserved in inventory_id=15): Hospital 5 -> Bank 1 (O- Whole Blood)
(2, 5, 1, 6, 15, 3, 'Critical', 'Accepted',  NOW() - INTERVAL '2 hours',    NOW() - INTERVAL '30 minutes'),
-- Accepted (2 units reserved in inventory_id=31): Hospital 6 -> Bank 2 (O- Whole Blood)
(3, 6, 2, 7, 31, 2, 'Critical', 'Accepted',  NOW() - INTERVAL '3 hours',    NOW() - INTERVAL '45 minutes'),
-- Completed (already deducted): Hospital 7 -> Bank 1 (O+ Whole Blood)
(4, 7, 1, 8, 13, 4, 'Urgent',   'Completed', NOW() - INTERVAL '1 day',      NOW() - INTERVAL '20 hours'),
-- Rejected (insufficient stock): Hospital 7 -> Bank 3 (O- Whole Blood)
(5, 7, 3, 8, 47, 9, 'Urgent',   'Rejected',  NOW() - INTERVAL '12 hours',   NOW() - INTERVAL '11 hours'),
-- Cancelled by hospital while Pending: Hospital 8 -> Bank 4 (O+ Whole Blood)
(6, 8, 4, 9, 61, 2, 'Normal',   'Cancelled', NOW() - INTERVAL '8 hours',    NOW() - INTERVAL '7 hours'),
-- Pending (OVER-STOCK TEST CASE: asks 5 units when inventory_id=32 only has 3 available!)
(7, 6, 2, 7, 32, 5, 'Critical', 'Pending',   NOW() - INTERVAL '20 minutes', NOW() - INTERVAL '20 minutes'),
-- Pending (ready for clean Pending -> Accepted -> Completed demo): Hospital 5 -> Bank 3
(8, 5, 3, 6, 45, 2, 'Normal',   'Pending',   NOW() - INTERVAL '15 minutes', NOW() - INTERVAL '15 minutes');

-- ----------------------------------------------------------------------------
-- 5. Request_History (14 audit rows matching exact status transitions)
-- ----------------------------------------------------------------------------
INSERT INTO request_history (history_id, request_id, changed_by, old_status, new_status, changed_at) VALUES
(1,  1, 6, NULL,       'Pending',   NOW() - INTERVAL '40 minutes'),
(2,  2, 6, NULL,       'Pending',   NOW() - INTERVAL '2 hours'),
(3,  2, 2, 'Pending',  'Accepted',  NOW() - INTERVAL '30 minutes'),
(4,  3, 7, NULL,       'Pending',   NOW() - INTERVAL '3 hours'),
(5,  3, 3, 'Pending',  'Accepted',  NOW() - INTERVAL '45 minutes'),
(6,  4, 8, NULL,       'Pending',   NOW() - INTERVAL '1 day'),
(7,  4, 2, 'Pending',  'Accepted',  NOW() - INTERVAL '22 hours'),
(8,  4, 2, 'Accepted', 'Completed', NOW() - INTERVAL '20 hours'),
(9,  5, 8, NULL,       'Pending',   NOW() - INTERVAL '12 hours'),
(10, 5, 4, 'Pending',  'Rejected',  NOW() - INTERVAL '11 hours'),
(11, 6, 9, NULL,       'Pending',   NOW() - INTERVAL '8 hours'),
(12, 6, 9, 'Pending',  'Cancelled', NOW() - INTERVAL '7 hours'),
(13, 7, 7, NULL,       'Pending',   NOW() - INTERVAL '20 minutes'),
(14, 8, 6, NULL,       'Pending',   NOW() - INTERVAL '15 minutes');

-- ----------------------------------------------------------------------------
-- 6. Alerts (8 alerts covering low_stock, urgent_request, status_change)
-- ----------------------------------------------------------------------------
INSERT INTO alerts (alert_id, institution_id, request_id, alert_type, message, is_read, created_at) VALUES
(1, 1, 1,    'urgent_request', 'New urgent request #1 from Al-Amal Field Hospital for 3 units of A+ (Whole Blood).',         FALSE, NOW() - INTERVAL '40 minutes'),
(2, 5, 2,    'status_change',  'Request #2 (3 units of O- Whole Blood) was Accepted by Central Gaza Blood Bank.',           FALSE, NOW() - INTERVAL '30 minutes'),
(3, 6, 3,    'status_change',  'Request #3 (2 units of O- Whole Blood) was Accepted by Middle Area Blood Bank.',            FALSE, NOW() - INTERVAL '45 minutes'),
(4, 7, 4,    'status_change',  'Request #4 (4 units of O+ Whole Blood) was Completed by Central Gaza Blood Bank.',          TRUE,  NOW() - INTERVAL '20 hours'),
(5, 7, 5,    'status_change',  'Request #5 (9 units of O- Whole Blood) was Rejected due to insufficient available stock.',  TRUE,  NOW() - INTERVAL '11 hours'),
(6, 1, NULL, 'low_stock',      'Low stock alert: O- (Whole Blood) available quantity (5) is below minimum stock (6).',      FALSE, NOW() - INTERVAL '30 minutes'),
(7, 2, 7,    'urgent_request', 'New critical request #7 from Al-Wafa Central Hospital for 5 units of O- (Red Cells).',      FALSE, NOW() - INTERVAL '20 minutes'),
(8, 2, NULL, 'low_stock',      'Low stock alert: AB- (Whole Blood) available quantity (2) is below minimum stock (4).',     FALSE, NOW() - INTERVAL '6 hours');

-- ----------------------------------------------------------------------------
-- Synchronize PostgreSQL SERIAL sequences after explicit ID inserts
-- ----------------------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('institutions',    'institution_id'), (SELECT MAX(institution_id) FROM institutions));
SELECT setval(pg_get_serial_sequence('users',           'user_id'),        (SELECT MAX(user_id)        FROM users));
SELECT setval(pg_get_serial_sequence('blood_inventory', 'inventory_id'),   (SELECT MAX(inventory_id)   FROM blood_inventory));
SELECT setval(pg_get_serial_sequence('blood_requests',  'request_id'),     (SELECT MAX(request_id)     FROM blood_requests));
SELECT setval(pg_get_serial_sequence('alerts',          'alert_id'),       (SELECT MAX(alert_id)       FROM alerts));
SELECT setval(pg_get_serial_sequence('request_history', 'history_id'),     (SELECT MAX(history_id)     FROM request_history));

COMMIT;
