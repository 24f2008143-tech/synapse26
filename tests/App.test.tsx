import { render, screen } from '@testing-library/react';
import React from 'react';
import App from '../src/App';

test('renders app header', () => {
  render(<App />);
  const headerElement = screen.getByText(/SYNAPSE/i);
  expect(headerElement).toBeDefined();
});
