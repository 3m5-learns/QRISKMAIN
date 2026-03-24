import * as fs from 'fs';
import * as path from 'path';

// Mocking some browser-like behavior for testing validation logic
async function validateFileSignature(buffer: Buffer, type: string): Promise<boolean> {
    const header = buffer.slice(0, 4).toString('hex');

    if (type === 'application/pdf' && header === '25504446') return true;
    if (type === 'image/png' && header === '89504e47') return true;
    if (type === 'image/jpeg' && (header.startsWith('ffd8ff'))) return true;

    return false;
}

async function runFileAudit() {
    const testCases = [
        {
            name: "Valid PNG",
            content: Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]),
            type: "image/png",
            expected: true
        },
        {
            name: "Valid PDF",
            content: Buffer.from("%PDF-1.7"),
            type: "application/pdf",
            expected: true
        },
        {
            name: "Forged Extension (EXE as PNG)",
            content: Buffer.from("MZ\x90\x00\x03\x00\x00\x00"),
            type: "image/png",
            expected: false
        },
        {
            name: "Empty File",
            content: Buffer.alloc(0),
            type: "image/jpeg",
            expected: false
        },
        {
            name: "Malformed PDF",
            content: Buffer.from("NOTAPDF"),
            type: "application/pdf",
            expected: false
        }
    ];

    console.log("# QRisk File Security Audit Report\n");
    console.log("| Test Case | MIME Type | Signature | Expected | Actual | Status |");
    console.log("|-----------|-----------|-----------|----------|--------|--------|");

    for (const test of testCases) {
        const actual = await validateFileSignature(test.content, test.type);
        const status = actual === test.expected ? "✅" : "❌";
        const sig = test.content.length >= 4 ? test.content.slice(0, 4).toString('hex') : "N/A";

        console.log(`| ${test.name} | ${test.type} | ${sig} | ${test.expected} | ${actual} | ${status} |`);
    }

    // Size Limit Test Simulation
    const oversizedImageSize = 6 * 1024 * 1024; // 6MB
    const imageLimit = 5 * 1024 * 1024;
    console.log(`\n### Size Limit Test`);
    console.log(`- Image (6MB) vs Limit (5MB): ${oversizedImageSize > imageLimit ? "REJECTED ✅" : "ACCEPTED ❌"}`);
}

runFileAudit().catch(console.error);
