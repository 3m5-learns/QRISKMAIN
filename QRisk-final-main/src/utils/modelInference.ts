import modelData from '../data/model.json';

interface ModelData {
    vocabulary: Record<string, number>;
    idf: number[];
    coefficients: number[];
    intercept: number;
}

// Type assertion for the imported JSON
const model: ModelData = modelData as unknown as ModelData;

/**
 * Tokenizes text into words of 2+ alphanumeric characters.
 * Matches the regex r"(?u)\b\w\w+\b" used in Python's TfidfVectorizer.
 */
function tokenize(text: string): string[] {
    // JavaScript regex for \w is [A-Za-z0-9_].
    // We need to match sequences of 2 or more of these.
    const regex = /\b\w\w+\b/g;
    return text.toLowerCase().match(regex) || [];
}

/**
 * Computes TF-IDF vector for the input text using the model's vocabulary and IDF.
 */
function computeTfidfVector(tokens: string[]): number[] {
    const vocabSize = Object.keys(model.vocabulary).length;
    // Initialize vector with zeros. Sparse representation would be better for large vocab,
    // but for 1000 features, a dense array is fine.
    const tf = new Float32Array(vocabSize);

    // Count term frequencies
    for (const token of tokens) {
        if (Object.prototype.hasOwnProperty.call(model.vocabulary, token)) {
            const index = model.vocabulary[token];
            tf[index]++;
        }
    }

    // Apply IDF and compute final vector
    // sklearn TfidfVectorizer with norm='l2' (default)
    const vector = new Float32Array(vocabSize);
    let sumSquares = 0;

    for (let i = 0; i < vocabSize; i++) {
        if (tf[i] > 0) {
            // tf-idf = tf * idf
            const val = tf[i] * model.idf[i];
            vector[i] = val;
            sumSquares += val * val;
        }
    }

    // L2 Normalization
    if (sumSquares > 0) {
        const norm = Math.sqrt(sumSquares);
        for (let i = 0; i < vocabSize; i++) {
            vector[i] /= norm;
        }
    }

    return Array.from(vector);
}

/**
 * Predicts the probability of the URL being malicious.
 * Returns a number between 0 (safe) and 1 (malicious).
 */
export function predictMaliciousProbability(url: string): number {
    if (!url) return 0;

    const tokens = tokenize(url);
    const vector = computeTfidfVector(tokens);

    // Compute dot product: weights * vector + intercept
    let score = model.intercept;
    for (let i = 0; i < vector.length; i++) {
        score += vector[i] * model.coefficients[i];
    }

    // Sigmoid activation
    const probability = 1 / (1 + Math.exp(-score));

    return probability;
}

export function isMalicious(url: string, threshold = 0.5): boolean {
    return predictMaliciousProbability(url) > threshold;
}
