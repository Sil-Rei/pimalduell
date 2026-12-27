'use strict';

module.exports = function combineTopics(topics) {
  const pairs = [];
  for (const [i,left] of topics.entries()) {
    const spellings = new Set(left.entries.flatMap(entry => entry.accept));
    for (let j=i+1; j<topics.length; j++) {
      const right = topics[j];
      // Kategorie-Filter gelten für beide Hälften der Frage.
      const themes = left.themes.filter(theme => right.themes.includes(theme));
      if (!themes.length) continue;
      const overlap = right.entries.filter(entry => entry.accept.some(alias => spellings.has(alias))).length;
      if (overlap >= Math.min(left.entries.length,right.entries.length) * .45) continue;
      const id = 'name-duo-' + left.id.slice(5) + '-' + right.id.slice(5);
      pairs.push({id, themes, choices:[left,right]});
    }
  }
  return pairs;
};
