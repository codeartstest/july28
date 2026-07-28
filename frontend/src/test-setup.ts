import '@testing-library/jest-dom';

// Polyfill TextEncoder/TextDecoder for react-router-dom v7 in jsdom
if (typeof globalThis.TextEncoder === 'undefined') {
  const { TextEncoder, TextDecoder } = require('util');
  globalThis.TextEncoder = TextEncoder;
  globalThis.TextDecoder = TextDecoder;
}
