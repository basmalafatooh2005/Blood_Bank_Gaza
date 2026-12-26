-- ============================================================================
-- Blood Bank Cloud Platform (Gaza) - PostgreSQL Database Schema
-- Aligned 100% with: Blood_Bank_Phase1_Planning.pdf & Team General/API Agreement
--
-- Agreed Enum / Programmatic Values:
--   - institution_type : 'hospital', 'blood_bank'
--   - users.role       : 'hospital', 'blood_bank', 'admin'
--   - blood_group      : 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'
--   - blood_component  : 'Whole Blood', 'Red Cells', 'Platelets', 'Plasma'
--   - priority         : 'Normal', 'Urgent', 'Critical'
--   - status           : 'Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled'
--   - alert_type       : 'low_stock', 'urgent_request', 'status_change'
-- ============================================================================

DROP TABLE IF EXISTS request_history CASCADE;
DROP TABLE IF EXISTS alerts CASCADE;
DROP TABLE IF EXISTS blood_requests CASCADE;
DROP TABLE IF EXISTS blood_inventory CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS institutions CASCADE;

-- ============================================================================
-- Table 1: institutions (المستشفيات وبنوك الدم)
-- ============================================================================
CREATE TABLE institutions (
    institution_id   SERIAL PRIMARY KEY,
    name             VARCHAR(120) NOT NULL,
    institution_type VARCHAR(20)  NOT NULL
                     CHECK (institution_type IN ('hospital', 'blood_bank')),
    location         VARCHAR(150) NOT NULL,
    phone            VARCHAR(25),
    is_active        BOOLEAN      NOT NULL DEFAULT TRUE
);

-- ============================================================================
-- Table 2: users (حسابات المستخدمين والصلاحيات)
-- ============================================================================
CREATE TABLE users (
    user_id        SERIAL PRIMARY KEY,
    institution_id INT NULL REFERENCES institutions(institution_id) ON DELETE RESTRICT,
    full_name      VARCHAR(100) NOT NULL,
    email          VARCHAR(150) NOT NULL UNIQUE,
    password_hash  VARCHAR(255) NOT NULL,
    role           VARCHAR(20)  NOT NULL
                   CHECK (role IN ('hospital', 'blood_bank', 'admin')),
    is_active      BOOLEAN      NOT NULL DEFAULT TRUE,

    -- Non-admin users must belong to an institution; admin may have NULL institution_id
    CONSTRAINT chk_user_institution_role
        CHECK (role = 'admin' OR institution_id IS NOT NULL)
);

-- ============================================================================
-- Table 3: blood_inventory (مخزون الدم المجمّع لكل بنك دم)
-- Note: available_quantity is NOT stored as a column; it is always computed
--       as (total_quantity - reserved_quantity) in API responses.
-- ============================================================================
CREATE TABLE blood_inventory (
    inventory_id      SERIAL PRIMARY KEY,
    institution_id    INT         NOT NULL REFERENCES institutions(institution_id) ON DELETE RESTRICT,
    blood_group       VARCHAR(5)  NOT NULL
                      CHECK (blood_group IN ('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-')),
    blood_component   VARCHAR(30) NOT NULL
                      CHECK (blood_component IN ('Whole Blood', 'Red Cells', 'Platelets', 'Plasma')),
    total_quantity    INT         NOT NULL DEFAULT 0 CHECK (total_quantity >= 0),
    reserved_quantity INT         NOT NULL DEFAULT 0 CHECK (reserved_quantity >= 0),
    minimum_stock     INT         NOT NULL DEFAULT 5 CHECK (minimum_stock >= 0),
    last_updated      TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Reserved units can never exceed total registered units
    CONSTRAINT chk_inventory_reserved_le_total
        CHECK (reserved_quantity <= total_quantity),

    -- Prevent duplicate rows for the same blood bank + blood group + component
    CONSTRAINT uq_inventory_bank_group_component
        UNIQUE (institution_id, blood_group, blood_component)
);

-- ============================================================================
-- Table 4: blood_requests (طلبات الدم بين المستشفيات وبنوك الدم)
-- ============================================================================
CREATE TABLE blood_requests (
    request_id         SERIAL PRIMARY KEY,
    hospital_id        INT         NOT NULL REFERENCES institutions(institution_id) ON DELETE RESTRICT,
    blood_bank_id      INT         NOT NULL REFERENCES institutions(institution_id) ON DELETE RESTRICT,
    requested_by       INT         NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    inventory_id       INT         NOT NULL REFERENCES blood_inventory(inventory_id) ON DELETE RESTRICT,
    requested_quantity INT         NOT NULL CHECK (requested_quantity > 0),
    priority           VARCHAR(15) NOT NULL DEFAULT 'Normal'
                       CHECK (priority IN ('Normal', 'Urgent', 'Critical')),
    status             VARCHAR(20) NOT NULL DEFAULT 'Pending'
                       CHECK (status IN ('Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled')),
    created_at         TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at         TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP,

    -- Requesting hospital and receiving blood bank must be two different institutions
    CONSTRAINT chk_request_distinct_institutions
        CHECK (hospital_id <> blood_bank_id)
);

-- ============================================================================
-- Table 5: alerts (التنبيهات داخل المؤسسات)
-- ============================================================================
CREATE TABLE alerts (
    alert_id       SERIAL PRIMARY KEY,
    institution_id INT         NOT NULL REFERENCES institutions(institution_id) ON DELETE RESTRICT,
    request_id     INT NULL    REFERENCES blood_requests(request_id) ON DELETE RESTRICT,
    alert_type     VARCHAR(30) NOT NULL
                   CHECK (alert_type IN ('low_stock', 'urgent_request', 'status_change')),
    message        TEXT        NOT NULL,
    is_read        BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Table 6: request_history (سجل تغييرات حالة كل طلب)
-- ============================================================================
CREATE TABLE request_history (
    history_id SERIAL PRIMARY KEY,
    request_id INT         NOT NULL REFERENCES blood_requests(request_id) ON DELETE RESTRICT,
    changed_by INT         NOT NULL REFERENCES users(user_id) ON DELETE RESTRICT,
    old_status VARCHAR(20) NULL
               CHECK (old_status IS NULL OR old_status IN ('Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled')),
    new_status VARCHAR(20) NOT NULL
               CHECK (new_status IN ('Pending', 'Accepted', 'Rejected', 'Completed', 'Cancelled')),
    changed_at TIMESTAMP   NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================================
-- Indexes for Search & Filtering (blood_group, blood_component, location, institution_id)
-- ============================================================================
CREATE INDEX idx_institutions_location    ON institutions(location);
CREATE INDEX idx_users_institution        ON users(institution_id);
CREATE INDEX idx_inventory_search         ON blood_inventory(blood_group, blood_component, institution_id);
CREATE INDEX idx_requests_hospital        ON blood_requests(hospital_id, status);
CREATE INDEX idx_requests_blood_bank      ON blood_requests(blood_bank_id, status);
CREATE INDEX idx_requests_inventory       ON blood_requests(inventory_id);
CREATE INDEX idx_alerts_institution_read  ON alerts(institution_id, is_read);
CREATE INDEX idx_history_request          ON request_history(request_id, changed_at);
