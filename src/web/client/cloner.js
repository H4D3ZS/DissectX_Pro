import scrape from 'website-scraper';
import PuppeteerPlugin from 'website-scraper-puppeteer';
import path from 'path';
import fs from 'fs';
import { program } from 'commander';

// Parse CLI
program
    .option('-u, --url <url>', 'Target URL to clone')
    .option('-o, --out <path>', 'Output directory')
    .option('--ua <useragent>', 'User Agent string')
    .parse(process.argv);

const options = program.opts();

if (!options.url || !options.out) {
    console.error("[-] Usage: node cloner.js --url <url> --out <path>");
    process.exit(1);
}

const outDir = options.out;
if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
}

console.log(`[*] 🎨 High-Fidelity Cloner: Scraping ${options.url} into ${outDir}`);

class CustomPuppeteerPlugin extends PuppeteerPlugin {
    // Override if needed, but default is usually good.
    // We might need to handle specific interactions.
}

const scrapeOptions = {
    urls: [options.url],
    directory: outDir,
    recursive: true,
    maxDepth: 1, // Only get the landing page and its assets
    subdirectories: [
        { directory: 'img', extensions: ['.jpg', '.png', '.svg', '.gif', '.ico'] },
        { directory: 'js', extensions: ['.js'] },
        { directory: 'css', extensions: ['.css'] },
        { directory: 'fonts', extensions: ['.woff', '.woff2', '.ttf', '.eot'] }
    ],
    sources: [
        { selector: 'img', attr: 'src' },
        { selector: 'link[rel="stylesheet"]', attr: 'href' },
        { selector: 'script', attr: 'src' },
        { selector: 'link[rel="icon"]', attr: 'href' },
        // Handle inline styles?
    ],
    plugins: [
        new PuppeteerPlugin({
            launchOptions: {
                headless: 'new',
                args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-web-security']
            },
            scrollToBottom: { timeout: 10000, viewportN: 10 },
            blockNavigation: false
        })
    ]
};

(async () => {
    try {
        // Clean outDir if it has stuff? website-scraper errors if dir exists and not empty usually.
        // But we want to preserve chat_loader.js if it was already copied there?
        // Actually, let's let scraper run, it might complain. Use a temp dir then move?
        // Or just let it fail if it exists?
        // website-scraper requires directory to NOT exist usually or be empty.

        // If dir exists, we might need to delete it.
        // But `evilginx_wrapper` creates the dir.
        // Let's rm it first.
        if (fs.existsSync(outDir)) {
            fs.rmSync(outDir, { recursive: true, force: true });
        }

        const result = await scrape(scrapeOptions);

        console.log(`[+] 📦 Cloned ${result.length} resources successfully.`);

        // Find the main file. usually index.html
        if (result[0] && result[0].filename) {
            console.log(`[+] 📸 Main file: ${result[0].filename}`);
        }

    } catch (e) {
        console.error(`[-] Cloner Failed: ${e.message}`);
        process.exit(1);
    }
})();
