const { parseHtml } = require('../parser');

describe('HTML Parser', () => {
  // TEST 1 — Happy Path
  test('Happy Path: extracts all webpage metrics correctly from valid HTML', () => {
    const html = `
      <!DOCTYPE html>
      <html lang="en">
        <head>
          <title>Awesome Product Page</title>
          <meta name="description" content="This is an awesome product page for testing purposes." />
        </head>
        <body>
          <h1>Main Product Heading</h1>
          <p>Welcome to our awesome platform where we build incredible modern web tools.</p>
          <img src="/hero.png" alt="Hero Banner Image" />
        </body>
      </html>
    `;

    const result = parseHtml(html);

    expect(result.title).toBe('Awesome Product Page');
    expect(result.metaDescription).toBe('This is an awesome product page for testing purposes.');
    expect(result.h1Count).toBe(1);
    expect(result.missingAltImages).toBe(0);
    expect(result.wordCount).toBeGreaterThan(0);
  });

  // TEST 2 — Failure Case: Missing Meta Description
  test('Failure Case: handles missing meta description gracefully without crashing', () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Page Without Meta Description</title>
        </head>
        <body>
          <h1>Simple Page Title</h1>
          <p>Some content on the page.</p>
        </body>
      </html>
    `;

    const result = parseHtml(html);

    expect(result.title).toBe('Page Without Meta Description');
    expect(result.metaDescription).toBe('');
    expect(result.h1Count).toBe(1);
  });

  // TEST 3 — Failure Case: Images Missing Alt Attributes
  test('Failure Case: counts missing image alt attributes accurately', () => {
    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Image Alt Test</title>
        </head>
        <body>
          <img src="img1.jpg" alt="Valid alt description" />
          <img src="img2.jpg" />
          <img src="img3.jpg" alt="" />
        </body>
      </html>
    `;

    const result = parseHtml(html);

    expect(result.missingAltImages).toBe(2);
  });

  // BONUS TESTS
  describe('Bonus Edge Cases', () => {
    test('handles empty HTML document without error', () => {
      const result = parseHtml('');

      expect(result).toEqual({
        title: '',
        metaDescription: '',
        h1Count: 0,
        missingAltImages: 0,
        wordCount: 0,
      });
    });

    test('counts multiple H1 tags accurately', () => {
      const html = `
        <body>
          <h1>First Heading</h1>
          <h1>Second Heading</h1>
          <h1>Third Heading</h1>
        </body>
      `;

      const result = parseHtml(html);

      expect(result.h1Count).toBe(3);
    });

    test('parses HTML fragment without body or html tags', () => {
      const html = `
        <div>
          <h1>Fragment Title</h1>
          <p>Just a simple text block without document wrappers.</p>
        </div>
      `;

      const result = parseHtml(html);

      expect(result.h1Count).toBe(1);
      expect(result.wordCount).toBeGreaterThan(0);
    });
  });
});
