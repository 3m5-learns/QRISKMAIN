import { quickScan, deepScan } from './src/utils/threatAnalysis';

async function test_url() {
    const url = "https://www.snapchat.com/add/username?src=QR_CODE";
    console.log(`--- Testing URL: ${url} ---`);

    console.log("\nQuick Scan Result:");
    const quickResult = quickScan(url);
    console.log(JSON.stringify(quickResult, null, 2));

    console.log("\nDeep Scan Result:");
    const deepResult = await deepScan(url);
    console.log(JSON.stringify(deepResult, null, 2));
}

test_url();
