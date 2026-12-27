'use strict';

// Pool accepted spellings for a pair. Exact labels outrank short forms shared
// by two different answers, and a label that occurs in both topics counts once.
function combineEntries(left, right, normalize) {
  const merged = new Map();
  const owners = new Map();
  for (const {label, accept} of [...left, ...right]) {
    const key = normalize(label);
    const exactOwners = owners.get(key);
    let known = merged.has(key) ? key : accept.find(alias => merged.has(alias));
    if (!known && exactOwners?.size === 1) [known] = exactOwners;
    if (!known) {
      const shared = new Map();
      for (const alias of accept.filter(alias => alias.length >= 5)) {
        for (const owner of owners.get(alias) || []) {
          const count = (shared.get(owner) || 0) + 1;
          shared.set(owner,count);
          if (count === 2) known ||= owner;
        }
      }
    }

    const id = known || key;
    if (!merged.has(id)) merged.set(id,{label,aliases:new Set()});
    const {aliases} = merged.get(id);
    for (const alias of [key,...accept]) {
      aliases.add(alias);
      if (!owners.has(alias)) owners.set(alias,new Set());
      owners.get(alias).add(id);
    }
  }

  return [...merged].map(([id,{label,aliases}]) => ({
    label,
    accept:[...aliases].filter(alias => alias === id || (!merged.has(alias) && owners.get(alias).size === 1)),
  }));
}

module.exports = function combineTopics(topics, normalize) {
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
      const entries = combineEntries(left.entries,right.entries,normalize);
      if (entries.length < 14) continue;
      const id = 'name-duo-' + left.id.slice(5) + '-' + right.id.slice(5);
      pairs.push({
        id, themes, entries,
        title:left.title + ' oder ' + right.title,
        prompt:left.prompt + ' Oder: ' + right.prompt,
        prompts:[left.prompt,right.prompt],
        voice:'name-duo',
        spokenPrompt:'Zwei Themen stehen zur Auswahl. Ihr könnt aus beiden Listen antworten.',
      });
    }
  }
  return pairs;
};
