import { assertTestDatabase } from './test-env.js';

describe('assertTestDatabase', () => {
  it('accepts a database whose name ends in _test', () => {
    expect(() =>
      assertTestDatabase('postgresql://u:p@localhost:5433/trackbar_test'),
    ).not.toThrow();
  });

  it.each([
    ['the dev database', 'postgresql://u:p@localhost:5433/trackbar'],
    ['a name that only contains test', 'postgresql://u:p@localhost:5433/test_trackbar'],
    ['a missing URL', undefined],
  ])('refuses %s', (_label, url) => {
    expect(() => assertTestDatabase(url)).toThrow(/must end in _test/);
  });
});
