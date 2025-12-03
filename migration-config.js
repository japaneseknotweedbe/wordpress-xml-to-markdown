// migration-config.js
module.exports = {
    // 1. Where are the XML files located relative to the script?
    // Users can process one file or multiple files.
    xmlFiles: [
        { file: 'blog.xml', outputFolder: 'blog', type: 'blog' },
        { file: 'cdcs-news.xml', outputFolder: 'news', type: 'news' },
        // Example for a standard user:
        // { file: 'wordpress-export.xml', outputFolder: 'posts', type: 'post' }
    ],

    // 2. Where should the markdown files go?
    outputDir: '../src/content',

    // 3. The "Deep Mining" Rules
    // The script will search for these strings inside meta keys.
    // If a meta key contains one of these strings, its value is treated as content.
    contentKeyIndicators: [
        // Your specific keys
        'pt_blog_sections',
        'section_content',
        'webinar_content',
        'news_content',
        'case_study_content',
        'testimonial_quote',
        
        // Common Generic Keys (Good for public release)
        'flexible_content', 
        'main_content',     
        'body_text',
        'article_content',
        'post_body',
        'content_area',
        'wysiwyg'
    ],

    // 4. Heuristic Settings
    // If a meta value has no matching key but is longer than X chars 
    // AND has HTML tags, treat it as content.
    heuristicMinLength: 150
};