const cheerio = require('cheerio');

function countWords(text) {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) {
    return 0;
  }

  return cleaned.split(' ').filter(Boolean).length;
}

function parseHtml(html) {
  const $ = cheerio.load(html || '');

  $('script, style, noscript').remove();

  const title = $('title').first().text().trim();
  const metaDescription = $('meta[name="description"]').attr('content')?.trim() || '';
  const h1Count = $('h1').length;
  const missingAltImages = $('img')
    .filter((_, element) => {
      const alt = $(element).attr('alt');
      return !alt || !alt.trim();
    })
    .length;
  const wordCount = countWords($('body').text());

  return {
    title,
    metaDescription,
    h1Count,
    missingAltImages,
    wordCount,
  };
}

module.exports = {
  parseHtml,
  countWords,
};
