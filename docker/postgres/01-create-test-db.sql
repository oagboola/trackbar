-- Runs once, when the Postgres volume is first created (docker-entrypoint-initdb.d).
-- e2e tests use this database so they never read or wipe development data.
CREATE DATABASE trackbar_test OWNER trackbar;
