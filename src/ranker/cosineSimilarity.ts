export function dotProduct(a: number[], b: number[]): number {
  let dot = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    dot += a[i] * b[i];
  }
  return dot;
}

export function magnitude(a: number[]): number {
  let sum = 0;
  for (let i = 0; i < a.length; i++) {
    sum += a[i] * a[i];
  }
  return Math.sqrt(sum);
}

export function cosineSimilarity(a: number[], b: number[]): number {
  const magA = magnitude(a);
  const magB = magnitude(b);
  if (magA === 0 || magB === 0) return 0;
  return dotProduct(a, b) / (magA * magB);
}

export function tfidfVector(text: string, corpus: string[]): number[] {
  // Simple tokenization
  const tokenize = (t: string) => 
    t.toLowerCase()
     .replace(/[^a-z0-9]/g, " ")
     .split(/\s+/)
     .filter(w => w.length > 1);

  // 1. Compute word frequencies across the whole corpus to find top 500 words
  const wordCounts: Record<string, number> = {};
  const docWordSets: Set<string>[] = [];

  for (const doc of corpus) {
    const tokens = tokenize(doc);
    const uniqueInDoc = new Set<string>();
    for (const token of tokens) {
      wordCounts[token] = (wordCounts[token] || 0) + 1;
      uniqueInDoc.add(token);
    }
    docWordSets.push(uniqueInDoc);
  }

  // Sort and get top 500 most common words
  const vocabulary = Object.entries(wordCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 500)
    .map(([word]) => word);

  // Pad vocabulary to 500 elements if needed
  while (vocabulary.length < 500) {
    vocabulary.push("__pad_word_" + vocabulary.length);
  }

  // 2. Compute IDF for each vocabulary word
  const idfs = vocabulary.map(word => {
    let df = 0;
    for (const docSet of docWordSets) {
      if (docSet.has(word)) {
        df++;
      }
    }
    return Math.log((corpus.length + 1) / (df + 1)) + 1;
  });

  // 3. Compute TF for the target text
  const targetTokens = tokenize(text);
  const targetTf: Record<string, number> = {};
  for (const token of targetTokens) {
    targetTf[token] = (targetTf[token] || 0) + 1;
  }

  // 4. Compute TF-IDF weights
  const vector = vocabulary.map((word, i) => {
    const tf = targetTf[word] || 0;
    const idf = idfs[i];
    return tf * idf;
  });

  // 5. Normalize the vector (L2 norm)
  const mag = magnitude(vector);
  if (mag > 0) {
    for (let i = 0; i < vector.length; i++) {
      vector[i] /= mag;
    }
  }

  return vector;
}
