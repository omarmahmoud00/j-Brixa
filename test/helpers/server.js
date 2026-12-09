const app = require('../../server');

/**
 * Start the real app on a random free port.
 * Returns { base, close } so a test file can do:
 *   before(async () => { ({ base, close } = await startServer()); });
 *   after(() => close());
 */
async function startServer() {
  const server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  return {
    base: `http://127.0.0.1:${server.address().port}`,
    close: () => new Promise((resolve) => server.close(resolve)),
  };
}

module.exports = { startServer };
