// migrate.js
const fs = require('fs');
const path = require('path');
const xml2js = require('xml2js');
const TurndownService = require('turndown');

// --- LOAD CONFIGURATION ---
let config;
try {
    config = require('./migration-config.js');
} catch (e) {
    console.error("❌ Error: Could not load 'migration-config.js'. Please ensure it exists in the same directory.");
    process.exit(1);
}
// --------------------------

const parser = new xml2js.Parser();
const turndownService = new TurndownService();

// Helper to clean up filenames
const slugify = (text) => {
    if (!text) return 'untitled';
    return text.toString().toLowerCase()
        .replace(/\s+/g, '-')
        .replace(/[^\w\-]+/g, '')
        .replace(/\-\-+/g, '-')
        .replace(/^-+/, '')
        .replace(/-+$/, '');
};

const processFile = (fileConfig) => {
    const filePath = path.join(__dirname, fileConfig.file);
    
    fs.readFile(filePath, (err, data) => {
        if (err) {
            console.error(`⚠️ Skipping ${fileConfig.file}: File not found.`);
            return;
        }

        parser.parseString(data, (err, result) => {
            if (err) {
                console.error(`❌ Error parsing ${fileConfig.file}:`, err);
                return;
            }

            // Safety check for malformed XML
            if (!result.rss || !result.rss.channel || !result.rss.channel[0]) {
                console.error(`❌ Invalid RSS/XML format in ${fileConfig.file}`);
                return;
            }

            const channel = result.rss.channel[0];
            const items = channel.item || []; 
            const outputDir = path.join(config.outputDir, fileConfig.outputFolder);

            if (!fs.existsSync(outputDir)){
                fs.mkdirSync(outputDir, { recursive: true });
            }

            let count = 0;

            items.forEach(item => {
                const postType = item['wp:post_type'] ? item['wp:post_type'][0] : 'post';
                
                // Skip attachments/menus, but keep the door open if a user wants to configure this later
                if (postType === 'attachment' || postType === 'nav_menu_item') return;

                const title = item.title ? item.title[0] : 'Untitled';
                const date = item['wp:post_date'] ? item['wp:post_date'][0] : new Date().toISOString();
                const slug = item['wp:post_name'] ? item['wp:post_name'][0] : slugify(title);
                
                let fullContent = "";
                let contentParts = [];

                // 1. Standard Content (The easy part)
                if(item['content:encoded'] && item['content:encoded'][0]) {
                    const stdContent = item['content:encoded'][0].trim();
                    if (stdContent.length > 0) contentParts.push({ index: -1, content: stdContent });
                }

                // 2. META DATA MINING (The Generic Fix)
                if (item['wp:postmeta']) {
                    item['wp:postmeta'].forEach(meta => {
                        const key = meta['wp:meta_key'] ? meta['wp:meta_key'][0] : '';
                        const value = meta['wp:meta_value'] ? meta['wp:meta_value'][0] : '';

                        // Skip system keys and empty values
                        if (key.startsWith('_') || !value) return;

                        // Strategy A: Configurable Content Keys
                        // Check if the current key includes ANY of the indicators in config
                        const isKnownKey = config.contentKeyIndicators.some(indicator => key.includes(indicator));

                        // Strategy B: "Looks Like Content" Heuristic (Configurable)
                        const looksLikeContent = (
                            value.length > config.heuristicMinLength && 
                            /<[a-z][\s\S]*>/i.test(value)
                        );

                        if (isKnownKey || looksLikeContent) {
                            // Try to extract an index for sorting (e.g. sections_0_content)
                            const match = key.match(/(\d+)/);
                            const index = match ? parseInt(match[0]) : 999;
                            
                            contentParts.push({ index, content: value });
                        }
                    });
                }

                // Sort parts by index so paragraphs appear in order
                contentParts.sort((a, b) => a.index - b.index);

                // Join them
                fullContent = contentParts.map(p => p.content).join("\n\n");

                // Fallback for empty content
                if (!fullContent.trim()) {
                    fullContent = "*[Content missing or not found in export]*";
                }

                // Convert to Markdown
                let markdownContent = turndownService.turndown(fullContent);
                markdownContent = markdownContent.replace(/\\\[/g, '[').replace(/\\\]/g, ']');

                const fileContent = `---
title: "${title.replace(/"/g, '\\"')}"
date: ${date}
type: "${fileConfig.type}"
description: ""
---

${markdownContent}
`;

                fs.writeFile(`${outputDir}/${slug}.md`, fileContent, (err) => {
                    if (err) console.error(`Error writing ${slug}:`, err);
                });
                count++;
            });

            console.log(`✅ ${fileConfig.file}: Created ${count} files in ${outputDir}`);
        });
    });
};

// Run the process based on the config array
config.xmlFiles.forEach(fileConfig => processFile(fileConfig));