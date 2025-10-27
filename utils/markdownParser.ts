
import { Page } from '../types';

// Simple HTML escaping
const escapeHtml = (text: string) => {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};


export const parseMarkdown = (markdown: string, pages: Page[] = []): string => {
    let lines = markdown.split('\n');
    let html = '';
    let inTable = false;
    let inCodeBlock = false;
    let codeLang = '';

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        
        // Code blocks ```
        if (line.startsWith('```')) {
            if (inCodeBlock) {
                html += '</code></pre>\n';
                inCodeBlock = false;
            } else {
                inCodeBlock = true;
                codeLang = line.substring(3).trim();
                const langClass = codeLang ? `language-${codeLang}` : '';
                if (codeLang === 'mermaid') {
                     html += `<pre class="mermaid">`;
                } else {
                     html += `<pre><code class="${langClass}">`;
                }
            }
            continue;
        }

        if (inCodeBlock) {
             if (codeLang === 'mermaid') {
                html += escapeHtml(line) + '\n';
             } else {
                html += escapeHtml(line) + '\n';
             }
            continue;
        }

        // Tables
        if (line.includes('|') && lines[i + 1]?.includes('--')) {
             if (!inTable) {
                html += '<table>\n';
                // Header
                const headers = line.split('|').map(h => h.trim()).filter(Boolean);
                html += '<thead>\n<tr>\n';
                headers.forEach(header => html += `<th>${header}</th>\n`);
                html += '</tr>\n</thead>\n';
                
                // Body
                html += '<tbody>\n';
                inTable = true;
                i++; // Skip separator line
                continue;
            }
        }
        
        if (inTable) {
            if (!line.includes('|')) {
                html += '</tbody>\n</table>\n';
                inTable = false;
                // Fallthrough to process this line as normal text
            } else {
                const cells = line.split('|').map(c => c.trim()).filter(Boolean);
                html += '<tr>\n';
                cells.forEach(cell => html += `<td>${cell}</td>\n`);
                html += '</tr>\n';
                continue;
            }
        }
        
        // Single-line block elements
        if (line.startsWith('# ')) html += `<h1>${line.substring(2)}</h1>\n`;
        else if (line.startsWith('## ')) html += `<h2>${line.substring(3)}</h2>\n`;
        else if (line.startsWith('### ')) html += `<h3>${line.substring(4)}</h3>\n`;
        else if (line.startsWith('> ')) html += `<blockquote>${line.substring(2)}</blockquote>\n`;
        else if (line.match(/^[-*_]{3,}$/)) html += '<hr/>\n';
        else if (line.startsWith('* ') || line.startsWith('- ')) html += `<ul><li>${line.substring(2)}</li></ul>\n`;
        else if (line.match(/^\d+\. /)) html += `<ol><li>${line.substring(line.indexOf(' ') + 1)}</li></ol>\n`;
        else if (line.startsWith('- [ ] ')) html += `<div class="flex items-center"><input type="checkbox" class="mr-2" disabled />${line.substring(6)}</div>`;
        else if (line.startsWith('- [x] ')) html += `<div class="flex items-center"><input type="checkbox" class="mr-2" checked disabled />${line.substring(6)}</div>`;
        else if (line.trim() !== '') {
            // It's a paragraph
            html += `<p>${line}</p>\n`;
        }
    }
    
    // Clean up list wrappers
    html = html.replace(/<\/ul>\n<ul>/g, '');
    html = html.replace(/<\/ol>\n<ol>/g, '');

    // Inline elements processing on the whole block
    // Bold, Italic, Strikethrough
    html = html.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/\*(.*?)\*/g, '<em>$1</em>');
    html = html.replace(/~~(.*?)~~/g, '<del>$1</del>');
    
    // Inline code
    html = html.replace(/`(.*?)`/g, '<code>$1</code>');

    // Links [text](url)
    html = html.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

    // Images ![alt](src)
    html = html.replace(/!\[(.*?)\]\((.*?)\)/g, '<img alt="$1" src="$2" class="rounded-lg my-4" />');

    // Custom Elements
    // Wikilinks [[Page Title]]
    html = html.replace(/\[\[(.*?)\]\]/g, (match, pageTitle) => {
        const page = pages.find(p => p.title.toLowerCase() === pageTitle.toLowerCase());
        if (page) {
            return `<a href="#/p/${page.id}" class="text-primary-500 font-semibold hover:underline">${pageTitle}</a>`;
        }
        return `<span class="text-red-500">${pageTitle} (not found)</span>`;
    });

    // YouTube Embeds !youtube[URL]
    html = html.replace(/!youtube\[(.*?)\]/g, (match, url) => {
        let videoId = '';
        try {
            const urlObj = new URL(url);
            if(urlObj.hostname === 'youtu.be') {
                videoId = urlObj.pathname.substring(1);
            } else {
                videoId = urlObj.searchParams.get('v') || '';
            }
        } catch(e) { /* ignore invalid urls */ }
        
        if (videoId) {
            return `<div class="aspect-w-16 aspect-h-9 my-4"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen class="w-full h-full rounded-lg"></iframe></div>`;
        }
        return `<p class="text-red-500">Invalid YouTube URL: ${escapeHtml(url)}</p>`;
    });

    return html;
};
