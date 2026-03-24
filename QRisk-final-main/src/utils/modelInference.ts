import modelData from '../data/model.json';

interface ModelData {
    vocabulary: Record<string, number>;
    idf: number[];
    coefficients: number[];
    intercept: number;
    malicious_pool?: { i: number[]; v: number[] }[];
    struct_min?: number[];
    struct_max?: number[];
}

// Type assertion for the imported JSON
const model: ModelData = modelData as unknown as ModelData;

/**
 * Computes the maximum cosine similarity between the input vector and the pool of malicious vectors.
 * Since vectors are L2-normalized, cosine similarity is the dot product.
 */
function computeMaxSimilarity(vector: number[]): number {
    if (!model.malicious_pool || model.malicious_pool.length === 0) return 0;

    let maxSim = 0;

    // The input vector is dense (for 1000 features).
    // The pool vectors are sparse.
    for (const malVec of model.malicious_pool) {
        let dotProduct = 0;
        const indices = malVec.i;
        const values = malVec.v;

        for (let j = 0; j < indices.length; j++) {
            dotProduct += vector[indices[j]] * values[j];
        }

        if (dotProduct > maxSim) {
            maxSim = dotProduct;
        }
    }

    return maxSim;
}

/**
 * Tokenizes text into words of 2+ alphanumeric characters.
 * Matches the regex r"(?u)\b\w\w+\b" used in Python's TfidfVectorizer.
 */
function tokenize(text: string): string[] {
    const regex = /\b\w\w+\b/g;
    return text.toLowerCase().match(regex) || [];
}

/**
 * Computes TF-IDF vector for the input text using the model's vocabulary and IDF.
 */
function computeTfidfVector(tokens: string[]): number[] {
    const vocabSize = Object.keys(model.vocabulary).length;
    const tf = new Float32Array(vocabSize);

    // Count term frequencies
    for (const token of tokens) {
        if (Object.prototype.hasOwnProperty.call(model.vocabulary, token)) {
            const index = model.vocabulary[token];
            tf[index]++;
        }
    }

    // Apply IDF and compute final vector
    const vector = new Float32Array(vocabSize);
    let sumSquares = 0;

    for (let i = 0; i < vocabSize; i++) {
        if (tf[i] > 0) {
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
    const tfidfVector = computeTfidfVector(tokens);
    const maxSim = computeMaxSimilarity(tfidfVector);

    // Feature vector construction
    // [tfidf_0...999, max_sim, struct_0...10]

    let score = model.intercept;

    // 1. TF-IDF features
    for (let i = 0; i < tfidfVector.length; i++) {
        score += tfidfVector[i] * model.coefficients[i];
    }

    // 2. Similarity feature
    const simIdx = tfidfVector.length;
    score += maxSim * model.coefficients[simIdx];

    // 3. Structural features
    if (model.struct_min && model.struct_max) {
        const structuralFeatures = getStructuralFeatures(url);
        const startIdx = simIdx + 1;

        for (let i = 0; i < structuralFeatures.length; i++) {
            const min = model.struct_min[i];
            const max = model.struct_max[i];
            const range = (max - min) || 1.0; // Avoid division by zero
            const normalized = (structuralFeatures[i] - min) / range;

            score += normalized * model.coefficients[startIdx + i];
        }
    }

    const probability = 1 / (1 + Math.exp(-score));
    return probability;
}

function getStructuralFeatures(url: string): number[] {
    try {
        const urlObj = new URL(url);
        const domain = urlObj.hostname;
        const path = urlObj.pathname;

        const hasIP = /^(?:https?:\/\/)?(?:\d{1,3}\.){3}\d{1,3}/.test(url) ? 1 : 0;
        const subdomains = Math.max(0, domain.split('.').length - 2);

        const atCount = (url.match(/@/g) || []).length;
        const percentCount = (url.match(/%/g) || []).length;
        const questionCount = (url.match(/\?/g) || []).length;
        const equalCount = (url.match(/=/g) || []).length;
        const dotCount = (url.match(/\./g) || []).length;

        const pathSegments = path.split('/').filter(s => s.length > 0).length;
        const isHTTPS = url.startsWith('https://') ? 1 : 0;

        const shorteners = ['bit.ly', 'tinyurl.com', 'goo.gl', 'ow.ly', 't.co'];
        const isShortened = shorteners.some(s => domain.includes(s)) ? 1 : 0;

        return [
            url.length, hasIP, subdomains,
            atCount, percentCount, questionCount, equalCount, dotCount,
            pathSegments, isHTTPS, isShortened
        ];
    } catch {
        return new Array(11).fill(0);
    }
}

export function isMalicious(url: string, threshold = 0.5): boolean {
    return predictMaliciousProbability(url) > threshold;
}
