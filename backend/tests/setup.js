const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let mongod;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  process.env.JWT_SECRET = 'test_jwt_secret_key_for_testing_only';
  process.env.JWT_REFRESH_SECRET = 'test_refresh_secret';
  process.env.RESET_PASSWORD_SECRET = 'test_reset_secret';
  process.env.JWT_EXPIRES_IN = '7d';
  process.env.JWT_REFRESH_EXPIRES_IN = '30d';
  process.env.RESET_PASSWORD_EXPIRES_IN = '1h';
  process.env.NODE_ENV = 'test';
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
  await mongod.stop();
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});
