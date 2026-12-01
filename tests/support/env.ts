// Integration tests use a separate database so they never touch development data.
process.env.DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgresql://boohood:boohood_local_only@localhost:5432/boohood_test?schema=public";
process.env.APP_URL ??= "http://localhost:3100";
