-- 真实档案下一阶段的 SQLite 结构草案；前端原型当前未执行或连接此数据库。
PRAGMA foreign_keys = ON;
CREATE TABLE herb (
 id TEXT PRIMARY KEY,
 preferred_name TEXT NOT NULL,
 editorial_status TEXT NOT NULL DEFAULT 'draft' CHECK(editorial_status IN ('draft','reviewed')),
 note TEXT
);
CREATE TABLE taxon (
 id TEXT PRIMARY KEY, scientific_name TEXT NOT NULL,
 author TEXT, family TEXT, authority_url TEXT, verification_status TEXT NOT NULL DEFAULT 'unverified'
);
CREATE TABLE herb_taxon (
 herb_id TEXT NOT NULL REFERENCES herb(id), taxon_id TEXT NOT NULL REFERENCES taxon(id),
 source_id TEXT REFERENCES source(id), note TEXT, PRIMARY KEY(herb_id,taxon_id)
);
CREATE TABLE source (
 id TEXT PRIMARY KEY, title TEXT NOT NULL, author TEXT, date_label TEXT,
 edition TEXT, publisher TEXT, url TEXT, rights TEXT, access_note TEXT
);
CREATE TABLE specimen (
 id TEXT PRIMARY KEY, herb_id TEXT NOT NULL REFERENCES herb(id),
 taxon_id TEXT REFERENCES taxon(id), voucher_number TEXT,
 form TEXT NOT NULL CHECK(form IN ('plant','dry','slice','other')),
 medicinal_part TEXT, preparation TEXT, collector TEXT, collected_at TEXT,
 locality TEXT, scale_note TEXT, verification_status TEXT NOT NULL DEFAULT 'unverified'
);
CREATE TABLE asset (
 id TEXT PRIMARY KEY, specimen_id TEXT NOT NULL REFERENCES specimen(id),
 type TEXT NOT NULL CHECK(type IN ('image','glb','audio','document')),
 file_url TEXT NOT NULL, creator TEXT, source_id TEXT REFERENCES source(id),
 rights TEXT NOT NULL, acquisition_method TEXT, captured_at TEXT,
 is_schematic INTEGER NOT NULL DEFAULT 0 CHECK(is_schematic IN (0,1))
);
CREATE TABLE annotation (
 id TEXT PRIMARY KEY, asset_id TEXT NOT NULL REFERENCES asset(id),
 title TEXT NOT NULL, content TEXT NOT NULL,
 position_x REAL, position_y REAL, position_z REAL, coordinate_system TEXT,
 source_id TEXT REFERENCES source(id), page_label TEXT
);
-- 不将历史性味/归经/功效作为无出处的药材属性：每条陈述独立保留出处与分歧。
CREATE TABLE assertion (
 id TEXT PRIMARY KEY, herb_id TEXT NOT NULL REFERENCES herb(id),
 specimen_id TEXT REFERENCES specimen(id),
 kind TEXT NOT NULL CHECK(kind IN ('nature','flavor','meridian','traditional_use','classification','historical_name','other')),
 statement TEXT NOT NULL, verbatim_excerpt TEXT,
 source_id TEXT NOT NULL REFERENCES source(id), page_label TEXT,
 tradition_label TEXT, editorial_note TEXT,
 verification_status TEXT NOT NULL DEFAULT 'unverified'
);
CREATE TABLE visual_embedding (
 asset_id TEXT NOT NULL REFERENCES asset(id), model_name TEXT NOT NULL,
 model_version TEXT NOT NULL, preprocessing TEXT NOT NULL,
 vector_json TEXT NOT NULL, distance_metric TEXT NOT NULL,
 PRIMARY KEY(asset_id,model_name,model_version)
);
