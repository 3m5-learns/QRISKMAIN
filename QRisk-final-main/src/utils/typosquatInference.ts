import typosquatModelData from '../data/typosquat_model.json';

interface TyposquatModelData {
    coefficients: number[];
    intercept: number;
    vocabulary: Record<string, number>;
    idf: number[];
    feature_names: string[];
    params: {
        ngram_range: [number, number];
        max_features: number;
    };
}

const model: TyposquatModelData = typosquatModelData as unknown as TyposquatModelData;

function getHomoglyphCount(text: string): number {
    let count = 0;
    for (const char of text) {
        if (char.charCodeAt(0) > 127) {
            count++;
        }
    }
    return count;
}

function getCharNgrams(text: string, n: number): string[] {
    const ngrams: string[] = [];
    for (let i = 0; i <= text.length - n; i++) {
        ngrams.push(text.substring(i, i + n));
    }
    return ngrams;
}

function computeTfidfVector(text: string): number[] {
    const vocabSize = Object.keys(model.vocabulary).length;
    const tf = new Float32Array(vocabSize);

    const ngrams = getCharNgrams(text, model.params.ngram_range[0]);

    for (const gram of ngrams) {
        if (Object.prototype.hasOwnProperty.call(model.vocabulary, gram)) {
            const index = model.vocabulary[gram];
            tf[index]++;
        }
    }

    const vector = new Float32Array(vocabSize);
    for (let i = 0; i < vocabSize; i++) {
        if (tf[i] > 0) {
            vector[i] = tf[i] * model.idf[i];
        }
    }

    // Note: Scikit-learn's TfidfVectorizer by default applies L2 normalization
    let sumSquares = 0;
    for (let i = 0; i < vocabSize; i++) {
        sumSquares += vector[i] * vector[i];
    }

    if (sumSquares > 0) {
        const norm = Math.sqrt(sumSquares);
        for (let i = 0; i < vocabSize; i++) {
            vector[i] /= norm;
        }
    }

    return Array.from(vector);
}

export function predictTyposquattingProbability(domain: string): number {
    if (!domain) return 0;

    const cleanDomain = domain.toLowerCase().trim();
    const tfidfVector = computeTfidfVector(cleanDomain);

    // Structural features: [length, homoglyphs, has_numbers]
    const length = cleanDomain.length;
    const homoglyphs = getHomoglyphCount(cleanDomain);
    const hasNumbers = /\d/.test(cleanDomain) ? 1 : 0;

    const fullFeatureVector = [...tfidfVector, length, homoglyphs, hasNumbers];

    let score = model.intercept;
    for (let i = 0; i < fullFeatureVector.length; i++) {
        score += fullFeatureVector[i] * model.coefficients[i];
    }

    // Sigmoid function
    return 1 / (1 + Math.exp(-score));
}
