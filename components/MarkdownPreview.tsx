import React, { useEffect, useRef } from 'react';
import { parseMarkdown } from '../utils/markdownParser';
import { useLotionContext } from '../context/LotionContext';

declare global {
    interface Window {
        mermaid?: any;
        hljs?: any;
    }
}
interface MarkdownPreviewProps {
    content: string;
}

const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ content }) => {
    const { pages } = useLotionContext();
    const previewRef = useRef<HTMLDivElement>(null);
    const parsedHtml = parseMarkdown(content, pages);

    useEffect(() => {
        const renderDiagramsAndCode = async () => {
            if (previewRef.current) {
                // Highlight code blocks
                if (window.hljs) {
                    previewRef.current.querySelectorAll('pre code').forEach((block) => {
                        window.hljs.highlightElement(block as HTMLElement);
                    });
                }
                
                // Render Mermaid diagrams
                if (window.mermaid) {
                    const mermaidElements = previewRef.current.querySelectorAll('.mermaid');
                     if (mermaidElements.length > 0) {
                        try {
                           window.mermaid.run({
                                nodes: mermaidElements,
                           });
                        } catch (e) {
                            console.error("Mermaid rendering error:", e);
                            mermaidElements.forEach(el => {
                                el.innerHTML = "Error rendering diagram.";
                                (el as HTMLElement).style.color = 'red';
                            });
                        }
                    }
                }
            }
        };

        // Delay rendering slightly to ensure DOM is ready
        const timeoutId = setTimeout(renderDiagramsAndCode, 50);

        return () => clearTimeout(timeoutId);

    }, [content]); // Rerun when content changes

    return (
        <div
            ref={previewRef}
            className="prose dark:prose-invert max-w-none p-8"
            dangerouslySetInnerHTML={{ __html: parsedHtml }}
        />
    );
};

export default MarkdownPreview;
