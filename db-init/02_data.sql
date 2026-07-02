INSERT INTO material_stock (code, description, quantity) VALUES
('MAT-1', 'Steel Pipe 2 inch', 120),
('MAT-2', 'Steel Pipe 4 inch', 80),
('MAT-3', 'Elbow 90 degree 2 inch', 100),
('MAT-4', 'Tee 2 inch', 60),
('MAT-5', 'Flange 150lb 2 inch', 70);

INSERT INTO isos (iso_no, revision) VALUES
('ISO-1', 0),
('ISO-2', 0),
('ISO-3', 0),
('ISO-4', 0),
('ISO-5', 0);

INSERT INTO spools (spool_no, iso_id, status) VALUES
('SPL-I1S1', 1, 'pending'),
('SPL-I2S1', 2, 'pending'),
('SPL-I3S1', 3, 'pending'),
('SPL-I4S1', 4, 'pending'),
('SPL-I5S1', 5, 'pending');

INSERT INTO spool_materials (spool_id, material_id, qty_required) VALUES
(1, 1, 8),
(2, 2, 6),
(3, 3, 10),
(4, 4, 4),
(5, 5, 12);
