module.exports = {
    testEnvironment: 'jsdom',
    testMatch: ['**/tests/**/*.test.js'],
    collectCoverageFrom: ['main.js', 'script.js'],
    coverageReporters: ['text', 'lcov']
};
