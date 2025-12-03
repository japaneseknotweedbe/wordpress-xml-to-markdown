WordPress Deep-Migration Tool (XML to Markdown)
===============================================

A configurable, "deep mining" migration script designed to convert WordPress XML exports into Markdown files (Frontmatter + Content).

**Why this exists:** Most WordPress migration tools only look at the standard `post_content` body. If your site uses **Advanced Custom Fields (ACF)**, **Elementor**, or flexible layouts, standard tools often result in empty Markdown files. This tool digs into `wp:postmeta` to find, sort, and extract content hidden in custom fields.

🚀 Features
-----------

-   **Deep Content Mining:** Scans `wp:postmeta` for content based on configurable keywords (e.g., `section_content`, `flexible_layout`, `wysiwyg`).

-   **Heuristic Detection:** Automatically detects content blocks that look like HTML body text, even if the field name isn't explicitly defined.

-   **Intelligent Sorting:** Detects indices in field names (e.g., `section_0_content`, `section_1_content`) to stitch paragraphs back together in the correct order.

-   **Multi-File Support:** Process multiple XML exports (Blog, News, Case Studies) in a single run, routing them to different output folders.

-   **Clean Markdown:** Uses `turndown` to convert HTML to clean Markdown.

📦 Installation
---------------

1.  Clone this repository or download the scripts.

2.  Install the required dependencies:

Bash

```
npm install xml2js turndown

```

1.  Ensure you have your WordPress export files (XML) ready in the root directory (or a subdirectory).

⚙️ Configuration
----------------

1.  Rename `migration-config.example.js` to `migration-config.js`.

2.  Open `migration-config.js` and customize it for your site.

### 1\. File Mapping (`xmlFiles`)

Define which XML files to process and where they should go.

JavaScript

```
xmlFiles: [
    {
        file: 'wordpress-export.xml', // Input filename
        outputFolder: 'posts',        // Subfolder in outputDir
        type: 'blog'                  // 'type' field in Frontmatter
    },
    // Add more files here...
],

```

### 2\. Deep Mining Rules (`contentKeyIndicators`)

This is the most important setting. The script searches the database for meta keys containing these strings. Add terms specific to your ACF setup.

**Example:** If your ACF field is named `hero_section_text` or `flexible_content_0_body`, adding `section_text` or `body` to this list will catch it.

JavaScript

```
contentKeyIndicators: [
    'flexible_content',
    'section_content',
    'body_text',
    'wysiwyg',
    'testimonial_quote' // Specific to your site's data
],

```

### 3\. Heuristic Settings

Sometimes content is stored in unpredictable meta keys. The script acts as a safety net: if a meta value is **longer than X characters** AND **contains HTML tags**, it is treated as content.

JavaScript

```
heuristicMinLength: 150 // Adjust based on your content density

```

🛠 Usage
--------

Once configured, run the script:

Bash

```
node migrate.js

```

**What happens next?**

1.  The script reads your XML files.

2.  It creates the output directories if they don't exist.

3.  It parses posts, combining standard content with "mined" meta content.

4.  It converts everything to Markdown.

5.  Files are saved to `../src/content/` (or your configured `outputDir`).

🧠 How the Logic Works
----------------------

1.  **Standard Pass:** Takes whatever is in the main WordPress editor (`content:encoded`).

2.  **Meta Pass (Strategy A):** Iterates through all `post_meta`. If a key matches your `contentKeyIndicators`, it extracts the value.

3.  **Heuristic Pass (Strategy B):** If a meta value has HTML and is long enough, it extracts it.

4.  **Reassembly:** It looks for numbers in the keys (e.g., `rows_0_text`) to sort the content blocks sequentially, ensuring your page flows correctly.

📝 Example Output
-----------------

**Input (WordPress XML):**

-   Title: "My Project"

-   ACF Field (`section_0_content`): "This is the intro."

-   ACF Field (`section_1_content`): "This is the conclusion."

**Output (Markdown):**

Markdown

```
---
title: "My Project"
date: 2023-10-27
type: "case-study"
description: ""
---

This is the intro.

This is the conclusion.

```

License
-------

MIT