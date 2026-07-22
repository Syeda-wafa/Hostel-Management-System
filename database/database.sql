
--USE master;
--GO
--ALTER DATABASE SafeXhostel SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
--GO
--DROP DATABASE SafeXhostel;
--GO
USE master;
GO

DROP DATABASE IF EXISTS SafeXhostel;
GO

CREATE DATABASE SafeXhostel;
GO

USE SafeXhostel;
GO

DROP VIEW IF EXISTS vw_RoomAvailability;
DROP VIEW IF EXISTS vw_StudentAllocations;
DROP TABLE IF EXISTS RoomAllocationHistory;
DROP TABLE IF EXISTS RoomAllocationRequests;
DROP TABLE IF EXISTS InventoryItems;
DROP TABLE IF EXISTS Visitors;
DROP TABLE IF EXISTS Complaints;
DROP TABLE IF EXISTS FeePayments;
DROP TABLE IF EXISTS WaitingList;
DROP TABLE IF EXISTS RoomAllocations;
DROP TABLE IF EXISTS Rooms;
DROP TABLE IF EXISTS Staff;
DROP TABLE IF EXISTS Residents;
DROP TABLE IF EXISTS Floors;
DROP TABLE IF EXISTS Users;
GO


CREATE TABLE Users (
    user_id INT IDENTITY(1,1) PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('admin','warden')),
    created_at DATETIME DEFAULT GETDATE()
);

CREATE TABLE Floors (
    floor_id INT IDENTITY(1,1) PRIMARY KEY,
    floor_number INT NOT NULL,
    warden_id INT,
    FOREIGN KEY (warden_id) REFERENCES Users(user_id)
);

CREATE TABLE Rooms (
    room_id INT IDENTITY(1,1) PRIMARY KEY,
    room_number VARCHAR(10) NOT NULL,
    floor_id INT NOT NULL,
    capacity INT NOT NULL,
    current_occupancy INT DEFAULT 0,
    block CHAR(1) NOT NULL DEFAULT 'A',
    room_type VARCHAR(10) NOT NULL DEFAULT 'Double' CHECK (room_type IN ('Single','Double','Triple')),
    maintenance BIT DEFAULT 0,
    is_active BIT DEFAULT 1,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT CHK_Occupancy CHECK (current_occupancy <= capacity),
    FOREIGN KEY (floor_id) REFERENCES Floors(floor_id)
);

CREATE TABLE Residents (
    resident_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    room_id INT,
    contact VARCHAR(20),
    guardian_name VARCHAR(100),
    guardian_contact VARCHAR(20),
    gender VARCHAR(10) CHECK (gender IN ('Male','Female','Other')),
    emergency_contact VARCHAR(20),
    email VARCHAR(100),
    cnic VARCHAR(20) UNIQUE,
    username VARCHAR(50) UNIQUE,
    password VARCHAR(255),
    status VARCHAR(20) DEFAULT 'active' CONSTRAINT CHK_Residents_Status CHECK (status IN ('active','vacated','pending','allocated','unassigned')),
    preferred_type VARCHAR(10) CHECK (preferred_type IN ('Single','Double','Triple')),
    requested_on DATE NULL,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (room_id) REFERENCES Rooms(room_id)
);

CREATE TABLE Staff (
    staff_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('cook','maintenance')),
    floor_id INT,
    contact VARCHAR(20),
    FOREIGN KEY (floor_id) REFERENCES Floors(floor_id)
);


CREATE TABLE RoomAllocations (
    allocation_id INT IDENTITY(1,1) PRIMARY KEY,
    resident_id INT NOT NULL,
    room_id INT NOT NULL,
    allocated_date DATE NOT NULL,
    bed_number INT NOT NULL DEFAULT 1,
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active','cancelled','transferred')),
    allocated_by INT NULL,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    CONSTRAINT FK_RoomAllocations_Users FOREIGN KEY (allocated_by) REFERENCES Users(user_id),
    FOREIGN KEY (resident_id) REFERENCES Residents(resident_id),
    FOREIGN KEY (room_id) REFERENCES Rooms(room_id)
);

CREATE TABLE RoomAllocationRequests (
    request_id INT IDENTITY(1,1) PRIMARY KEY,
    resident_id INT NOT NULL,
    preferred_type VARCHAR(10) NOT NULL CHECK (preferred_type IN ('Single','Double','Triple')),
    status VARCHAR(15) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected','allocated')),
    requested_date DATE NOT NULL DEFAULT CAST(GETDATE() AS DATE),
    admin_remarks VARCHAR(MAX) NULL,
    created_at DATETIME DEFAULT GETDATE(),
    updated_at DATETIME DEFAULT GETDATE(),
    FOREIGN KEY (resident_id) REFERENCES Residents(resident_id) ON DELETE CASCADE
);

CREATE TABLE RoomAllocationHistory (
    history_id INT IDENTITY(1,1) PRIMARY KEY,
    allocation_id INT NOT NULL,
    resident_id INT NOT NULL,
    room_id INT NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('assigned','removed','transferred','updated')),
    old_bed_number INT NULL,
    new_bed_number INT NULL,
    old_room_id INT NULL,
    new_room_id INT NULL,
    performed_by INT NOT NULL,
    action_date DATETIME DEFAULT GETDATE(),
    remarks VARCHAR(MAX) NULL,
    FOREIGN KEY (resident_id) REFERENCES Residents(resident_id) ON DELETE CASCADE,
    FOREIGN KEY (room_id) REFERENCES Rooms(room_id),
    FOREIGN KEY (performed_by) REFERENCES Users(user_id)
);

CREATE TABLE WaitingList (
    waitlist_id INT IDENTITY(1,1) PRIMARY KEY,
    resident_id INT NOT NULL,
    requested_date DATE NOT NULL,
    FOREIGN KEY (resident_id) REFERENCES Residents(resident_id)
);

CREATE TABLE FeePayments (
    payment_id INT IDENTITY(1,1) PRIMARY KEY,
    resident_id INT NOT NULL,
    fee_type VARCHAR(20) CHECK (fee_type IN ('hostel','mess')),
    amount DECIMAL(10,2) NOT NULL,
    due_date DATE NOT NULL,
    payment_date DATE,
    payment_method VARCHAR(20) CHECK (payment_method IN ('cash','card','bank_transfer','online')),
    fine_amount DECIMAL(10,2) DEFAULT 0,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('paid','pending','overdue')),
    collected_by INT,
    FOREIGN KEY (resident_id) REFERENCES Residents(resident_id),
    FOREIGN KEY (collected_by) REFERENCES Users(user_id)
);

CREATE TABLE Complaints (
    complaint_id INT IDENTITY(1,1) PRIMARY KEY,
    resident_id INT NOT NULL,
    title VARCHAR(100) NOT NULL DEFAULT 'General issue',
    priority VARCHAR(10) NOT NULL DEFAULT 'Medium' CHECK (priority IN ('Low','Medium','High')),
    category VARCHAR(30) CHECK (category IN ('Maintenance','Cleanliness','Mess','Noise','Wifi','Security','Other')),
    description VARCHAR(MAX),
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open','in-progress','resolved')),
    assigned_staff_id INT,
    remarks VARCHAR(MAX),
    submitted_at DATETIME DEFAULT GETDATE(),
    resolved_at DATETIME,
    FOREIGN KEY (resident_id) REFERENCES Residents(resident_id),
    FOREIGN KEY (assigned_staff_id) REFERENCES Staff(staff_id)
);

CREATE TABLE Visitors (
    visitor_id INT IDENTITY(1,1) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    resident_id INT NOT NULL,
    time_in DATETIME NOT NULL,
    time_out DATETIME,
    FOREIGN KEY (resident_id) REFERENCES Residents(resident_id)
);

CREATE TABLE InventoryItems (
    item_id INT IDENTITY(1,1) PRIMARY KEY,
    item_name VARCHAR(50) NOT NULL,
    room_id INT NOT NULL,
    quantity INT NOT NULL,
    condition_status VARCHAR(20) CHECK (condition_status IN ('new','used','damaged')),
    FOREIGN KEY (room_id) REFERENCES Rooms(room_id)
);
GO


INSERT INTO Users (username, password, role) VALUES
('admin1', 'admin123', 'admin'),
('warden_f1', 'warden123', 'warden'),
('warden_f2', 'warden123', 'warden'),
('warden_f3', 'warden123', 'warden');

INSERT INTO Floors (floor_number, warden_id) VALUES
(1, 2),
(2, 3),
(3, 4);

-- ===== FLOOR 1: Rooms 1-20 =====
INSERT INTO Rooms (room_number, floor_id, capacity, current_occupancy) VALUES
('1', 1, 2, 0),
('2', 1, 2, 0),
('3', 1, 3, 0),
('4', 1, 2, 0),
('5', 1, 4, 0),
('6', 1, 2, 0),
('7', 1, 2, 0),
('8', 1, 3, 0),
('9', 1, 2, 0),
('10', 1, 4, 0),
('11', 1, 2, 0),
('12', 1, 2, 0),
('13', 1, 3, 0),
('14', 1, 2, 0),
('15', 1, 4, 0),
('16', 1, 2, 0),
('17', 1, 2, 0),
('18', 1, 3, 0),
('19', 1, 2, 0),
('20', 1, 4, 0);

-- ===== FLOOR 2: Rooms 21-40 =====
INSERT INTO Rooms (room_number, floor_id, capacity, current_occupancy) VALUES
('21', 2, 2, 0),
('22', 2, 2, 0),
('23', 2, 3, 0),
('24', 2, 2, 0),
('25', 2, 4, 0),
('26', 2, 2, 0),
('27', 2, 2, 0),
('28', 2, 3, 0),
('29', 2, 2, 0),
('30', 2, 4, 0),
('31', 2, 2, 0),
('32', 2, 2, 0),
('33', 2, 3, 0),
('34', 2, 2, 0),
('35', 2, 4, 0),
('36', 2, 2, 0),
('37', 2, 2, 0),
('38', 2, 3, 0),
('39', 2, 2, 0),
('40', 2, 4, 0);

-- ===== FLOOR 3: Rooms 41-50 =====
INSERT INTO Rooms (room_number, floor_id, capacity, current_occupancy) VALUES
('41', 3, 2, 0),
('42', 3, 2, 0),
('43', 3, 3, 0),
('44', 3, 2, 0),
('45', 3, 4, 0),
('46', 3, 2, 0),
('47', 3, 2, 0),
('48', 3, 3, 0),
('49', 3, 2, 0),
('50', 3, 4, 0);
GO

INSERT INTO Residents (name, room_id, contact, guardian_name, guardian_contact, gender, emergency_contact, email, cnic, username, password, status) VALUES
('Ali Raza', 1, '03001234567', 'Raza Ahmed', '03019876543', 'Male', '03019876543', 'ali.raza@safex.com', '37405-1234567-1', 'ali.raza', 'res123', 'active'),
('Bilal Khan', 2, '03002234567', 'Khalid Khan', '03029876543', 'Male', '03029876543', 'bilal.khan@safex.com', '37405-1234567-2', 'bilal.khan', 'res123', 'active'),
('Hamza Tariq', 2, '03003234567', 'Tariq Mehmood', '03039876543', 'Male', '03039876543', 'hamza.tariq@safex.com', '37405-1234567-3', 'hamza.tariq', 'res123', 'active'),
('Usman Shah', 4, '03004234567', 'Shah Nawaz', '03049876543', 'Male', '03049876543', 'usman.shah@safex.com', '37405-1234567-4', 'usman.shah', 'res123', 'active'),
('Ahmed Iqbal', 5, '03005234567', 'Iqbal Hussain', '03059876543', 'Male', '03059876543', 'ahmed.iqbal@safex.com', '37405-1234567-5', 'ahmed.iqbal', 'res123', 'active'),
('Fahad Malik', 5, '03006234567', 'Malik Rauf', '03069876543', 'Male', '03069876543', 'fahad.malik@safex.com', '37405-1234567-6', 'fahad.malik', 'res123', 'active'),
('Zain Abbas', 5, '03007234567', 'Abbas Ali', '03079876543', 'Male', '03079876543', 'zain.abbas@safex.com', '37405-1234567-7', 'zain.abbas', 'res123', 'active'),
('Danish Farooq', 6, '03008234567', 'Farooq Ahmed', '03089876543', 'Male', '03089876543', 'danish.farooq@safex.com', '37405-1234567-8', 'danish.farooq', 'res123', 'active'),
('Saad Rehman', 6, '03009234567', 'Rehman Malik', '03099876543', 'Male', '03099876543', 'saad.rehman@safex.com', '37405-1234567-9', 'saad.rehman', 'res123', 'active'),
('Omar Siddiqui', 8, '03011234567', 'Siddiqui Hassan', '03011876543', 'Male', '03011876543', 'omar.siddiqui@safex.com', '37405-1234567-10', 'omar.siddiqui', 'res123', 'active'),
('Talha Naeem', 9, '03012234567', 'Naeem Aslam', '03012876543', 'Male', '03012876543', 'talha.naeem@safex.com', '37405-1234567-11', 'talha.naeem', 'res123', 'vacated'),
('Haris Javed', 9, '03013234567', 'Javed Iqbal', '03013876543', 'Male', '03013876543', 'haris.javed@safex.com', '37405-1234567-12', 'haris.javed', 'res123', 'active');

INSERT INTO Staff (name, role, floor_id, contact) VALUES
('Riaz Cook', 'cook', 1, '03101234567'),
('Aslam Cook', 'cook', 2, '03102234567'),
('Nasir Cook', 'cook', 3, '03103234567'),
('Shakeel Plumber', 'maintenance', 1, '03104234567'),
('Waqas Electrician', 'maintenance', 2, '03105234567'),
('Imran Carpenter', 'maintenance', 3, '03106234567');

INSERT INTO RoomAllocations (resident_id, room_id, allocated_date) VALUES
(1, 1, '2026-01-05'),
(2, 2, '2026-01-05'),
(3, 2, '2026-01-06'),
(4, 4, '2026-01-06'),
(5, 5, '2026-01-07'),
(6, 5, '2026-01-07'),
(7, 5, '2026-01-08'),
(8, 6, '2026-01-08'),
(9, 6, '2026-01-09'),
(10, 8, '2026-01-09'),
(12, 9, '2026-01-10');

INSERT INTO WaitingList (resident_id, requested_date) VALUES
(11, '2026-01-11'),
(1, '2026-01-12');

INSERT INTO FeePayments (resident_id, fee_type, amount, due_date, payment_date, payment_method, fine_amount, status, collected_by) VALUES
(1, 'hostel', 15000.00, '2026-02-05', '2026-02-03', 'cash', 0, 'paid', 2),
(2, 'hostel', 15000.00, '2026-02-05', NULL, NULL, 0, 'pending', NULL),
(3, 'mess', 8000.00, '2026-02-05', '2026-02-04', 'online', 0, 'paid', 2),
(4, 'hostel', 15000.00, '2026-01-05', NULL, NULL, 500.00, 'overdue', NULL),
(5, 'hostel', 15000.00, '2026-02-05', '2026-02-01', 'bank_transfer', 0, 'paid', 3),
(6, 'mess', 8000.00, '2026-02-05', NULL, NULL, 0, 'pending', NULL),
(7, 'hostel', 15000.00, '2026-01-05', NULL, NULL, 500.00, 'overdue', NULL),
(8, 'mess', 8000.00, '2026-02-05', '2026-02-02', 'card', 0, 'paid', 3),
(9, 'hostel', 15000.00, '2026-02-05', NULL, NULL, 0, 'pending', NULL),
(10, 'hostel', 15000.00, '2026-02-05', '2026-02-05', 'cash', 0, 'paid', 4),
(12, 'mess', 8000.00, '2026-02-05', NULL, NULL, 0, 'pending', NULL);

INSERT INTO Complaints (resident_id, title, priority, category, description, status, assigned_staff_id, remarks, submitted_at, resolved_at) VALUES
(1, 'Fan not working', 'High', 'Maintenance', 'Fan not working in room 101', 'resolved', 4, 'Fan motor replaced', '2026-02-01T09:00:00', '2026-02-02T14:00:00'),
(2, 'No internet on floor 1', 'High', 'Wifi', 'No internet connection on floor 1', 'in-progress', 5, NULL, '2026-02-03T10:30:00', NULL),
(3, 'Washroom not cleaned', 'Medium', 'Cleanliness', 'Washroom not cleaned for 3 days', 'open', NULL, NULL, '2026-02-04T08:15:00', NULL),
(4, 'Poor food quality', 'Medium', 'Mess', 'Food quality is poor', 'open', NULL, NULL, '2026-02-04T13:00:00', NULL),
(5, 'Loud music at night', 'Low', 'Noise', 'Loud music from room 105 at night', 'resolved', NULL, 'Warden issued warning', '2026-01-28T22:00:00', '2026-01-29T09:00:00'),
(6, 'Bathroom tap leaking', 'Medium', 'Maintenance', 'Bathroom tap leaking', 'in-progress', 4, NULL, '2026-02-05T11:00:00', NULL),
(7, 'Main gate lock broken', 'High', 'Security', 'Main gate lock is broken', 'resolved', 5, 'Lock replaced same day', '2026-02-02T07:00:00', '2026-02-02T18:00:00'),
(8, 'More variety in dinner', 'Low', 'Mess', 'Need more variety in dinner menu', 'open', NULL, NULL, '2026-02-06T20:00:00', NULL),
(9, 'Room light flickering', 'Medium', 'Maintenance', 'Room light flickering', 'open', NULL, NULL, '2026-02-06T09:30:00', NULL),
(10, 'Extra study table request', 'Low', 'Other', 'Request for extra study table', 'in-progress', NULL, NULL, '2026-02-07T12:00:00', NULL);

INSERT INTO Visitors (name, resident_id, time_in, time_out) VALUES
('Ahmed Sr.', 1, '2026-02-01T10:00:00', '2026-02-01T11:30:00'),
('Fatima Bibi', 2, '2026-02-01T14:00:00', '2026-02-01T15:00:00'),
('Kamran Malik', 3, '2026-02-02T16:00:00', '2026-02-02T17:00:00'),
('Nadia Shah', 4, '2026-02-02T12:00:00', NULL),
('Waseem Iqbal', 5, '2026-02-03T09:00:00', '2026-02-03T10:00:00'),
('Sadia Rauf', 6, '2026-02-03T18:00:00', '2026-02-03T19:30:00'),
('Junaid Abbas', 7, '2026-02-04T11:00:00', '2026-02-04T12:00:00'),
('Rabia Farooq', 8, '2026-02-04T15:30:00', NULL),
('Hassan Rehman', 9, '2026-02-05T10:00:00', '2026-02-05T11:00:00'),
('Sara Siddiqui', 10, '2026-02-06T13:00:00', '2026-02-06T14:00:00');

INSERT INTO InventoryItems (item_name, room_id, quantity, condition_status) VALUES
('Bed', 1, 2, 'used'),
('Chair', 1, 2, 'used'),
('Fan', 1, 1, 'new'),
('Bed', 2, 2, 'used'),
('Table', 2, 2, 'used'),
('Fan', 2, 1, 'damaged'),
('Bed', 5, 4, 'used'),
('Cupboard', 5, 4, 'new'),
('Fan', 6, 1, 'used'),
('Chair', 6, 2, 'new'),
('Bed', 9, 3, 'used'),
('Table', 9, 3, 'new');
GO

-- ============================================
-- ADDITIONAL STUDENT RECORDS (for a richer dashboard)
-- ============================================

INSERT INTO Residents (name, room_id, contact, guardian_name, guardian_contact, gender, emergency_contact, email, cnic, username, password, status) VALUES
('Owais Ahmed', 1, '03014234567', 'Ahmed Sarwar', '03014876543', 'Male', '03014876543', 'owais.ahmed@safex.com', '37405-1234567-13', 'owais.ahmed', 'res123', 'active'),
('Kashif Rauf', NULL, '03015234567', 'Rauf Baig', '03015876543', 'Male', '03015876543', 'kashif.rauf@safex.com', '37405-1234567-14', 'kashif.rauf', 'res123', 'active'),
('Sami Ullah', 3, '03016234567', 'Ullah Sher', '03016876543', 'Male', '03016876543', 'sami.ullah@safex.com', '37405-1234567-15', 'sami.ullah', 'res123', 'active'),
('Waleed Anwar', NULL, '03017234567', 'Anwar Zaib', '03017876543', 'Male', '03017876543', 'waleed.anwar@safex.com', '37405-1234567-16', 'waleed.anwar', 'res123', 'active'),
('Rayan Fahim', NULL, '03018234567', 'Fahim Latif', '03018876543', 'Male', '03018876543', 'rayan.fahim@safex.com', '37405-1234567-17', 'rayan.fahim', 'res123', 'active'),
('Shayan Bilal', 8, '03019234567', 'Bilal Asghar', '03019876540', 'Male', '03019876540', 'shayan.bilal@safex.com', '37405-1234567-18', 'shayan.bilal', 'res123', 'active'),
('Danyal Waris', 10, '03020234567', 'Waris Khan', '03020876543', 'Male', '03020876543', 'danyal.waris@safex.com', '37405-1234567-19', 'danyal.waris', 'res123', 'active'),
('Ibrahim Sohail', 12, '03021234567', 'Sohail Anjum', '03021876543', 'Male', '03021876543', 'ibrahim.sohail@safex.com', '37405-1234567-20', 'ibrahim.sohail', 'res123', 'active');

-- Assign the new residents to their rooms
INSERT INTO RoomAllocations (resident_id, room_id, allocated_date) VALUES
(13, 1, '2026-01-13'),
(15, 3, '2026-01-15'),
(18, 8, '2026-01-18'),
(19, 10, '2026-01-19'),
(20, 12, '2026-01-20');

-- Update room occupancy counts to reflect the new residents
UPDATE Rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = 1;
UPDATE Rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = 3;
UPDATE Rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = 8;
UPDATE Rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = 10;
UPDATE Rooms SET current_occupancy = current_occupancy + 1 WHERE room_id = 12;

-- More fee payments, spread across different due dates in the month
-- (this is what actually makes the "Fee collection overview" bar chart richer)
INSERT INTO FeePayments (resident_id, fee_type, amount, due_date, payment_date, payment_method, fine_amount, status, collected_by) VALUES
(13, 'hostel', 15000.00, '2026-02-01', '2026-01-30', 'cash', 0, 'paid', 2),
(14, 'mess', 8000.00, '2026-02-04', '2026-02-03', 'online', 0, 'paid', 3),
(15, 'hostel', 15000.00, '2026-02-07', NULL, NULL, 0, 'pending', NULL),
(16, 'mess', 8000.00, '2026-02-10', '2026-02-09', 'bank_transfer', 0, 'paid', 2),
(17, 'hostel', 15000.00, '2026-01-13', NULL, NULL, 600.00, 'overdue', NULL),
(18, 'mess', 8000.00, '2026-02-16', '2026-02-15', 'card', 0, 'paid', 4),
(19, 'hostel', 15000.00, '2026-02-19', NULL, NULL, 0, 'pending', NULL),
(20, 'mess', 8000.00, '2026-01-22', NULL, NULL, 400.00, 'overdue', NULL),
(6, 'hostel', 15000.00, '2026-02-25', '2026-02-24', 'cash', 0, 'paid', 3),
(9, 'mess', 8000.00, '2026-02-28', NULL, NULL, 0, 'pending', NULL);
GO

-- ============================================
-- ROOM ALLOCATION MODULE: views + block mapping
-- ============================================
GO
UPDATE Rooms SET block = 'A' WHERE floor_id = 1;
UPDATE Rooms SET block = 'B' WHERE floor_id = 2;
UPDATE Rooms SET block = 'C' WHERE floor_id = 3;
GO

CREATE VIEW vw_RoomAvailability AS
SELECT
    r.room_number AS id,
    f.floor_number AS floor,
    r.block,
    r.room_type AS type,
    r.capacity,
    r.current_occupancy AS occupants,
    (r.capacity - r.current_occupancy) AS available,
    r.maintenance,
    CASE
        WHEN r.maintenance = 1 THEN 'Maintenance'
        WHEN r.current_occupancy >= r.capacity THEN 'Full'
        WHEN r.current_occupancy = 0 THEN 'Empty'
        ELSE 'Partial'
    END AS status_label
FROM Rooms r
INNER JOIN Floors f ON r.floor_id = f.floor_id
WHERE r.is_active = 1;
GO

CREATE VIEW vw_StudentAllocations AS
SELECT
    re.resident_id AS id,
    re.name,
    re.email,
    re.preferred_type AS preferredType,
    re.status,
    re.requested_on AS requestedOn,
    re.room_id AS roomId,
    r.room_number AS roomNumber,
    f.floor_number AS floor,
    r.block,
    r.room_type AS type,
    r.capacity,
    r.current_occupancy AS occupants,
    ra.bed_number,
    ra.allocated_date
FROM Residents re
LEFT JOIN Rooms r ON re.room_id = r.room_id
LEFT JOIN Floors f ON r.floor_id = f.floor_id
LEFT JOIN RoomAllocations ra ON re.resident_id = ra.resident_id AND ra.status = 'active'
WHERE re.status IN ('allocated', 'pending', 'unassigned');
GO

-- ============================================
-- SEED: pending room-allocation requests (demo data)
-- Uses new residents who don't yet have a RoomAllocations row,
-- so approving/allocating them works through the full flow.
-- Note: their Residents.status becomes 'pending', which also makes
-- them show up in the Rooms module's request tab. Don't use these
-- three usernames for resident login while they're pending.
-- ============================================
INSERT INTO RoomAllocationRequests (resident_id, preferred_type, status, requested_date) VALUES
((SELECT resident_id FROM Residents WHERE username = 'kashif.rauf'), 'Double', 'pending', '2026-02-10'),
((SELECT resident_id FROM Residents WHERE username = 'waleed.anwar'), 'Single', 'pending', '2026-02-12'),
((SELECT resident_id FROM Residents WHERE username = 'rayan.fahim'), 'Triple', 'pending', '2026-02-14');

UPDATE Residents SET status = 'pending', preferred_type = 'Double', requested_on = '2026-02-10' WHERE username = 'kashif.rauf';
UPDATE Residents SET status = 'pending', preferred_type = 'Single', requested_on = '2026-02-12' WHERE username = 'waleed.anwar';
UPDATE Residents SET status = 'pending', preferred_type = 'Triple', requested_on = '2026-02-14' WHERE username = 'rayan.fahim';
GO
