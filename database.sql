-- Create table structures
CREATE TABLE material_stock (
    id SERIAL PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    quantity INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE isos (
    id SERIAL PRIMARY KEY,
    iso_no VARCHAR(50) UNIQUE NOT NULL,
    revision INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE spools (
    id SERIAL PRIMARY KEY,
    spool_no VARCHAR(50) UNIQUE NOT NULL,
    iso_id INTEGER REFERENCES isos(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL
);

CREATE TABLE spool_materials (
    id SERIAL PRIMARY KEY,
    spool_id INTEGER REFERENCES spools(id) ON DELETE CASCADE,
    material_id INTEGER REFERENCES material_stock(id),
    qty_required INTEGER NOT NULL
);

CREATE TABLE batches (
    id SERIAL PRIMARY KEY,
    batch_no VARCHAR(50) UNIQUE NOT NULL,
    created_date TIMESTAMP NOT NULL
);

CREATE TABLE batch_spools (
    id SERIAL PRIMARY KEY,
    batch_id INTEGER REFERENCES batches(id) ON DELETE CASCADE,
    spool_id INTEGER REFERENCES spools(id)
);
