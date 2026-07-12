import { unlink } from 'fs';
import path from 'path';

/**
 * Global test teardown: remove the test database file after all tests
 */
module.exports = async () => {
  const dbPath = path.resolve(__dirname, '../../test.db');
  unlink(dbPath, () => {}); // Ignore error if file doesn't exist
};
