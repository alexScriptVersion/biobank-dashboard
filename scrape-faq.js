// Run this in the page console at https://biobanksverige.se/fragor-svar/

const categories = document.querySelectorAll('details.faq'); // outer category <details>
const faqs = [];

categories.forEach(category => {
  // direct child details (the actual QA items)
  const items = category.querySelectorAll(':scope > details');

  items.forEach(item => {
    const qEl = item.querySelector(':scope > summary');
    const question = qEl ? qEl.textContent.trim().replace(/\s+/g, ' ') : '';

    // pick every direct child element except the summary, get their textContent
    const answerEls = item.querySelectorAll(':scope > :not(summary)');
    const answer = Array.from(answerEls)
      .map(el => el.textContent.trim().replace(/\s+/g, ' '))
      .filter(Boolean)
      .join('\n');

    faqs.push({ question, answer });
  });
});

console.log(faqs);
