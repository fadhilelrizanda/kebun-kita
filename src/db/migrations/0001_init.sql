CREATE TABLE members (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  joined_at TEXT NOT NULL
);

CREATE TABLE crops (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL,
  days_to_harvest INTEGER NOT NULL
);

CREATE TABLE plots (
  id INTEGER PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  "row" TEXT NOT NULL,
  "col" INTEGER NOT NULL,
  size_m2 INTEGER NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('growing', 'ready', 'empty')),
  member_id INTEGER REFERENCES members(id)
);

CREATE TABLE plantings (
  id INTEGER PRIMARY KEY,
  plot_id INTEGER NOT NULL REFERENCES plots(id),
  crop_id INTEGER NOT NULL REFERENCES crops(id),
  planted_at TEXT NOT NULL,
  expected_harvest_at TEXT NOT NULL
);

CREATE TABLE harvests (
  id INTEGER PRIMARY KEY,
  plot_id INTEGER NOT NULL REFERENCES plots(id),
  crop_id INTEGER NOT NULL REFERENCES crops(id),
  kg REAL NOT NULL,
  harvested_at TEXT NOT NULL
);

CREATE TABLE rainfall (
  month TEXT PRIMARY KEY,
  mm INTEGER NOT NULL
);

CREATE TABLE users (
  id INTEGER PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL
);

CREATE INDEX idx_harvests_harvested_at ON harvests(harvested_at);
CREATE INDEX idx_plantings_plot_id ON plantings(plot_id);
