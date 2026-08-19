import getUrlFromOptions from '../../../src/utils/get-url-from-options';

describe('Unit | Utils | getUrlFromOptions', function () {
  it('should exist', function () {
    expect(getUrlFromOptions).to.be.a('function');
  });

  it('should build the url from host and path', function () {
    expect(
      getUrlFromOptions({
        protocol: 'https:',
        host: 'echo.free.beeceptor.com',
        path: '/great-shot-kid',
        method: 'GET'
      })
    ).to.equal('https://echo.free.beeceptor.com/great-shot-kid');
  });

  it('should ignore a conflicting href when host and path are set', function () {
    expect(
      getUrlFromOptions({
        protocol: 'https:',
        host: 'echo.free.beeceptor.com',
        path: '/great-shot-kid',
        method: 'GET',
        href: 'https://echo.free.beeceptor.com/these-are-not-the-droids-you-are-looking-for'
      })
    ).to.equal('https://echo.free.beeceptor.com/great-shot-kid');
  });

  it('should fall back to href when no standard url fields are present', function () {
    expect(
      getUrlFromOptions({
        href: 'https://example.com/from-href'
      })
    ).to.equal('https://example.com/from-href');
  });
});
