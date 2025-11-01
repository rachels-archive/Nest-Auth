export default () => ({
  jwt: {
    secret: process.env.JWT_SECRET,
    validity: process.env.ACCESS_TOKEN_VALIDITY_DURATION_IN_SEC,
  },
  database: {
    connectionString: process.env.MONGODB_URI,
  },
});
