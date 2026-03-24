import { predictMaliciousProbability } from './src/utils/modelInference';

function test_inference() {
    const urls = [
        "https://www.google.com",
        "https://www.snapchat.com/add/username?src=QR_CODE",
        "http://192.168.1.1/login.php",
        "https://bit.ly/suspicious-link"
    ];

    console.log("=== Upgraded QRisk Inference Test ===");
    for (const url of urls) {
        const prob = predictMaliciousProbability(url);
        const level = prob > 0.8 ? "DANGEROUS" : (prob > 0.5 ? "WARNING" : "SAFE");
        console.log(`URL: ${url}`);
        console.log(`  Probability: ${(prob * 100).toFixed(2)}%`);
        console.log(`  Level: ${level}`);
        console.log("--------------------");
    }
}

test_inference();
