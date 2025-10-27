
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLotionContext } from '../context/LotionContext';
import AiChatbot from './AiChatbot';
import EditorToolbar from './EditorToolbar';
import { SparklesIcon, TemplateIcon, ChatBubbleLeftRightIcon, TrashIcon } from './icons';
import FloatingToolbar from './FloatingToolbar';
import { parseMarkdown, htmlToMarkdown } from '../utils/markdownParser';

interface PageEditorProps {
    onToggleComments: (pageId: string) => void;
}

const PageEditor: React.FC<PageEditorProps> = ({ onToggleComments }) => {
    const { pageId } = useParams<{ pageId: string }>();
    const navigate = useNavigate();
    const { pages, updatePage, deletePages, addTemplate } = useLotionContext();
    
    const page = useMemo(() => pages.find(p => p.id === pageId), [pages, pageId]);
    
    const [title, setTitle] = useState(page?.title || '');
    const [content, setContent] = useState(page?.content || '');
    const [wordCount, setWordCount] = useState(0);
    const [charCount, setCharCount] = useState(0);
    const [isAiPanelOpen, setIsAiPanelOpen] = useState(false);
    const [floatingToolbarSelection, setFloatingToolbarSelection] = useState<{start: number, end: number, text: string, rect: DOMRect | null} | null>(null);

    const editorRef = useRef<HTMLDivElement>(null);
    const debounceTimerRef = useRef<number | null>(null);
    const isUpdatingFromState = useRef(false);

    useEffect(() => {
        if (page && editorRef.current) {
            // Only update innerHTML if the content is actually different to avoid resetting cursor
            const newHtml = parseMarkdown(page.content, pages);
            if(editorRef.current.innerHTML !== newHtml) {
                isUpdatingFromState.current = true;
                setTitle(page.title);
                setContent(page.content); // Sync markdown state
                editorRef.current.innerHTML = newHtml;
                updateWordAndCharCount(editorRef.current.innerText);
                setTimeout(() => isUpdatingFromState.current = false, 50);
            }
        } else if (pageId) {
            navigate('/home');
        }
    }, [page, pageId, navigate, pages]);

    const updateWordAndCharCount = useCallback((text: string) => {
        setCharCount(text.length);
        setWordCount(text.trim() === '' ? 0 : text.trim().split(/\s+/).length);
    }, []);

    const saveChanges = useCallback(() => {
        if (pageId && page && (title !== page.title || content !== page.content)) {
            updatePage(pageId, { title: title, content: content });
        }
    }, [pageId, page, updatePage, title, content]);

    useEffect(() => {
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = window.setTimeout(() => {
            saveChanges();
        }, 500);

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [title, content, saveChanges]);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTitle(e.target.value);
    };

    const handleContentInput = useCallback((e: React.FormEvent<HTMLDivElement>) => {
        if (isUpdatingFromState.current) return;
        const currentHtml = e.currentTarget.innerHTML;
        const newMarkdown = htmlToMarkdown(currentHtml, pages);
        setContent(newMarkdown);
        updateWordAndCharCount(e.currentTarget.innerText);
    }, [pages, updateWordAndCharCount]);

    const handleFormat = useCallback((format: string, value?: string) => {
        if (!editorRef.current) return;
        editorRef.current.focus();

        const selection = window.getSelection();
        const selectedText = selection?.toString() || '';

        // For selection-based formatting
        if (selectedText && selection && selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            let element: HTMLElement | null = null;

            switch (format) {
                case 'bold':
                    element = document.createElement('strong');
                    break;
                case 'italic':
                    element = document.createElement('em');
                    break;
                case 'underline':
                    element = document.createElement('u');
                    break;
                case 'strikethrough':
                    element = document.createElement('del');
                    break;
                case 'code':
                    element = document.createElement('code');
                    break;
                case 'link':
                    if (value) {
                        element = document.createElement('a');
                        element.href = value;
                        element.target = '_blank';
                        element.rel = 'noopener noreferrer';
                    }
                    break;
                case 'internal-link':
                    // Find matching page by title
                    const matchingPage = pages.find(p => p.title.toLowerCase() === selectedText.toLowerCase());
                    if (matchingPage) {
                        element = document.createElement('a');
                        element.href = `#/p/${matchingPage.id}`;
                        element.className = 'text-primary-500 font-semibold hover:underline';
                    } else {
                        // If no exact match, create wikilink syntax
                        const wikilink = document.createTextNode(`[[${selectedText}]]`);
                        range.deleteContents();
                        range.insertNode(wikilink);
                        selection.removeAllRanges();
                        const event = new Event('input', { bubbles: true, cancelable: true });
                        editorRef.current.dispatchEvent(event);
                        return;
                    }
                    break;
            }

            if (element) {
                try {
                    const contents = range.extractContents();
                    element.appendChild(contents);
                    range.insertNode(element);
                    selection.removeAllRanges();
                } catch (e) {
                    console.error('Error formatting selection:', e);
                }
            }
        } else {
            // For block-level formatting or when no selection
            const commands: Record<string, string> = {
                bold: 'bold',
                italic: 'italic',
                underline: 'underline',
                strikethrough: 'strikeThrough',
                ul: 'insertUnorderedList',
                ol: 'insertOrderedList',
                hr: 'insertHorizontalRule',
            };

            if (commands[format]) {
                document.execCommand(commands[format], false);
            } else if (format.startsWith('h')) {
                const level = format.toUpperCase();
                document.execCommand('formatBlock', false, `<${level}>`);
            } else if (format === 'quote') {
                document.execCommand('formatBlock', false, '<blockquote>');
            } else if (format === 'checklist') {
                document.execCommand('insertHTML', false, `<div data-type="checklist-item-unchecked" class="flex items-center"><input type="checkbox" class="mr-2" onclick="return false;" disabled /><span>&nbsp;</span></div>`);
            } else if (format === 'code-block') {
                document.execCommand('insertHTML', false, `<pre><code class="language-javascript">\n// Your code here\n</code></pre>`);
            }
        }
        
        const event = new Event('input', { bubbles: true, cancelable: true });
        editorRef.current.dispatchEvent(event);
    }, [pages]);

    const handleImageInsert = (imageUrl: string) => {
        if (editorRef.current) {
            editorRef.current.focus();
            const markdownImage = `\n![Generated Image](${imageUrl})\n`;
            document.execCommand('insertHTML', false, `<img src="${imageUrl}" alt="Generated Image" class="rounded-lg my-4" />`);
            const event = new Event('input', { bubbles: true, cancelable: true });
            editorRef.current.dispatchEvent(event);
        }
    };
    
    const handleDelete = () => {
        if (pageId && window.confirm("Möchtest du diese Seite wirklich in den Papierkorb verschieben?")) {
            deletePages([pageId]);
            navigate('/home');
        }
    };

    const handleMouseUp = () => {
        const editor = editorRef.current;
        if (!editor) return;

        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 1 && editor.contains(selection.anchorNode)) {
            const range = selection.getRangeAt(0);
            setFloatingToolbarSelection({
                start: -1, // No longer used
                end: -1, // No longer used
                text: selection.toString(),
                rect: range.getBoundingClientRect(),
            });
        } else {
            setFloatingToolbarSelection(null);
        }
    };
    
     const handleFloatingToolbarAction = (newText: string) => {
        if (floatingToolbarSelection && editorRef.current) {
            editorRef.current.focus();
            const selection = window.getSelection();
            if(selection && selection.rangeCount > 0) {
               document.execCommand('insertText', false, newText);
            }
            
            setFloatingToolbarSelection(null);
            const event = new Event('input', { bubbles: true, cancelable: true });
            editorRef.current.dispatchEvent(event);
        }
    };

    if (!page) {
        return <div className="p-8 text-center">Seite wird geladen oder existiert nicht...</div>;
    }
    
    return (
        <div className="flex flex-col h-full bg-white dark:bg-gray-800">
            {floatingToolbarSelection && <FloatingToolbar selection={floatingToolbarSelection} onAction={handleFloatingToolbarAction} onClose={() => setFloatingToolbarSelection(null)} />}
            <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center flex-shrink-0">
                <input
                    type="text"
                    value={title}
                    onChange={handleTitleChange}
                    className="font-bold text-2xl bg-transparent focus:outline-none w-full"
                    placeholder="Unbenannte Seite"
                />
                <div className="flex items-center gap-2">
                    <button onClick={() => addTemplate(page.id)} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700" title="Als Vorlage speichern"><TemplateIcon /></button>
                    <button onClick={() => onToggleComments(page.id)} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700" title="Kommentare anzeigen"><ChatBubbleLeftRightIcon /></button>
                    <button onClick={handleDelete} className="p-2 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700 text-red-500" title="In den Papierkorb verschieben"><TrashIcon /></button>
                     <button onClick={() => setIsAiPanelOpen(!isAiPanelOpen)} className={`p-2 rounded-md ${isAiPanelOpen ? 'bg-primary-500/20 text-primary-500' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`} title="KI-Assistent"><SparklesIcon /></button>
                </div>
            </header>
            
            <div className="flex-1 flex min-h-0">
                <main className="flex-1 flex flex-col min-w-0">
                    <EditorToolbar onFormat={handleFormat} />
                     <div 
                        className="flex-1 overflow-y-auto prose dark:prose-invert max-w-none p-8 focus:outline-none"
                        ref={editorRef}
                        contentEditable="true"
                        onInput={handleContentInput}
                        onMouseUpCapture={handleMouseUp}
                        suppressContentEditableWarning={true}
                        spellCheck="true"
                    />
                     <footer className="p-2 border-t border-gray-200 dark:border-gray-700 text-xs text-right text-gray-500 dark:text-gray-400 flex-shrink-0">
                        <span>{wordCount} Wörter</span>, <span>{charCount} Zeichen</span>
                    </footer>
                </main>

                {isAiPanelOpen && (
                    <AiChatbot
                        pageId={page.id}
                        pageTitle={title}
                        pageContent={content} 
                        onUpdateContent={(newContent) => {
                            setContent(newContent);
                            if(editorRef.current) {
                                editorRef.current.innerHTML = parseMarkdown(newContent, pages);
                            }
                        }}
                        onInsertImage={handleImageInsert}
                    />
                )}
            </div>
        </div>
    );
};

export default PageEditor;
