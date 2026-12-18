CREATE TABLE installation (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  entity TEXT NOT NULL,
  environment TEXT NOT NULL CHECK (environment IN ('local', 'staging', 'production'))
);

CREATE TABLE grants (
  subject TEXT NOT NULL,
  scope TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('reader', 'operator', 'approver', 'founder', 'publisher')),
  PRIMARY KEY (subject, scope)
);

CREATE TABLE records (
  id TEXT PRIMARY KEY,
  module TEXT NOT NULL,
  kind TEXT NOT NULL,
  title TEXT NOT NULL,
  details TEXT NOT NULL,
  state TEXT NOT NULL DEFAULT 'open',
  created_by TEXT NOT NULL,
  last_actor TEXT NOT NULL,
  submitted_by TEXT,
  version INTEGER NOT NULL DEFAULT 1,
  hold INTEGER NOT NULL DEFAULT 0 CHECK (hold IN (0, 1)),
  created_at INTEGER NOT NULL DEFAULT (unixepoch()),
  expires_at INTEGER
);
CREATE INDEX record_feed ON records (module, created_at DESC, id DESC);
CREATE INDEX record_expiry ON records (expires_at) WHERE hold = 0;

CREATE TABLE audit (
  seq INTEGER PRIMARY KEY AUTOINCREMENT,
  at INTEGER NOT NULL DEFAULT (unixepoch()),
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  scope TEXT NOT NULL,
  target TEXT
);
CREATE TRIGGER audit_immutable_update BEFORE UPDATE ON audit BEGIN
  SELECT RAISE(ABORT, 'audit rows are append only');
END;
CREATE TRIGGER audit_immutable_delete BEFORE DELETE ON audit BEGIN
  SELECT RAISE(ABORT, 'audit rows are append only');
END;
CREATE TRIGGER records_created AFTER INSERT ON records BEGIN
  INSERT INTO audit (actor, action, scope, target)
  VALUES (NEW.last_actor, 'create:' || NEW.kind, NEW.module, NEW.id);
END;
CREATE TRIGGER records_changed AFTER UPDATE ON records BEGIN
  INSERT INTO audit (actor, action, scope, target)
  VALUES (NEW.last_actor,
    CASE WHEN OLD.hold <> NEW.hold THEN 'hold:' || NEW.hold
    ELSE OLD.state || '->' || NEW.state END, NEW.module, NEW.id);
END;
CREATE TRIGGER records_purged AFTER DELETE ON records BEGIN
  INSERT INTO audit (actor, action, scope, target)
  VALUES ('system:retention', 'purge', OLD.module, OLD.id);
END;

CREATE TABLE intake_receipts (
  record_id TEXT PRIMARY KEY REFERENCES records(id) ON DELETE CASCADE,
  notice_version TEXT NOT NULL,
  purpose TEXT NOT NULL,
  lawful_basis TEXT NOT NULL,
  acknowledged_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TRIGGER grant_added AFTER INSERT ON grants BEGIN
  INSERT INTO audit (actor, action, scope, target)
  VALUES ('system:identity-admin', 'grant:' || NEW.role, NEW.scope, NEW.subject);
END;
CREATE TRIGGER grant_changed AFTER UPDATE ON grants BEGIN
  SELECT CASE WHEN NEW.subject <> OLD.subject OR NEW.scope <> OLD.scope
    THEN RAISE(ABORT, 'revoke and regrant to change scope or subject') END;
  INSERT INTO audit (actor, action, scope, target)
  VALUES ('system:identity-admin', 'grant:' || OLD.role || '->' || NEW.role, NEW.scope, NEW.subject);
END;
CREATE TRIGGER grant_removed AFTER DELETE ON grants BEGIN
  INSERT INTO audit (actor, action, scope, target)
  VALUES ('system:identity-admin', 'revoke:' || OLD.role, OLD.scope, OLD.subject);
END;
