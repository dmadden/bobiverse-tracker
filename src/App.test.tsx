import { describe, it, expect } from 'vitest';
import { renderToString } from 'react-dom/server';
import App from './App';

describe('App', () => {
  it('renders the initial timeline point and map without crashing', () => {
    const html = renderToString(<App />);
    expect(html).toContain('2016');
    expect(html).toContain('Sol');
    expect(html).toContain('CryoEterna');
  });
});
