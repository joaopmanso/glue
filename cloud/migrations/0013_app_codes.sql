-- GLUE's phone app signs in through Safari (ADR 0211): the website, signed in there, asks for a single-use code bound to
-- the app's challenge (the hash of a secret only the app holds, as PKCE), valid two minutes, and hands it to the app by
-- its glueapp:// link; the app trades the code and its secret once for a session as its own device. Stored hashed.
CREATE TABLE app_codes (
  hash TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER
);
