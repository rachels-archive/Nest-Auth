export default () => ({
  jwt: {
    secret: process.env.JWT_SECRET,
    validity: process.env.JWT_VALIDITY,
  },
  database: {
    url: process.env.DATABASE_URL,
  },
});
