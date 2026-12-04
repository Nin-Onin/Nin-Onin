// Lighthouse CI budgets (mobile profile, median of 3 runs). CI hardware is noisy, so performance fails
// below 85 as a regression guard; the 90+ target is checked with PageSpeed Insights on the live site.
module.exports = {
  ci: {
    collect: {
      staticDistDir: './.vercel/output/static',
      url: ['http://localhost/index.html', 'http://localhost/works/phytoscan/index.html', 'http://localhost/privacy/index.html'],
      numberOfRuns: 3,
      settings: { chromeFlags: '--no-sandbox --headless=new' },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.85, aggregationMethod: 'median-run' }],
        'categories:accessibility': ['error', { minScore: 0.95, aggregationMethod: 'median-run' }],
        'categories:best-practices': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
        'categories:seo': ['error', { minScore: 0.9, aggregationMethod: 'median-run' }],
      },
    },
    upload: { target: 'filesystem', outputDir: './.lighthouseci' },
  },
};
