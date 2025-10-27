
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLotionContext } from '../context/LotionContext';
import AiChatbot from './AiChatbot';
import EditorToolbar from './EditorToolbar';
import MarkdownPreview from './MarkdownPreview';
import { SparklesIcon, TemplateIcon, ChatBubbleLeftRightIcon, TrashIcon, EyeIcon, CodeIcon, SplitViewIcon } from './icons';
import FloatingToolbar from './FloatingToolbar';

type EditorViewMode = 'editor' | 'split' | 'preview';

const applyMarkdownFormat = (
    textarea: HTMLTextAreaElement,
    format: string,
    value?: string
): { newContent: string, newSelectionStart: number, newSelectionEnd: number } => {
    const { selectionStart, selectionEnd, value: content } = textarea;
    const selectedText = content.substring(selectionStart, selectionEnd);
    let newContent: string = content;
    let newSelectionStart = selectionStart;
    let newSelectionEnd = selectionEnd;

    const wrap = (prefix: string, suffix: string = prefix) => {
        if (content.substring(selectionStart - prefix.length, selectionStart) === prefix && content.substring(selectionEnd, selectionEnd + suffix.length) === suffix) {
            // Unwrap
            newContent = content.substring(0, selectionStart - prefix.length) + selectedText + content.substring(selectionEnd + suffix.length);
            newSelectionStart -= prefix.length;
            newSelectionEnd -= prefix.length;
        } else {
            // Wrap
            newContent = content.substring(0, selectionStart) + prefix + selectedText + suffix + content.substring(selectionEnd);
            newSelectionStart += prefix.length;
            newSelectionEnd += prefix.length;
        }
    };
    
    const insertAtLineStart = (prefix: string) => {
        const startLine = content.substring(0, selectionStart).lastIndexOf('\n') + 1;
        newContent = content.substring(0, startLine) + prefix + content.substring(startLine);
        newSelectionStart += prefix.length;
        newSelectionEnd += prefix.length;
    };
    
    const insertLine = (text: string) => {
        const separator = '\n';
        newContent = content.substring(0, selectionStart) + separator + text + separator + content.substring(selectionEnd);
        newSelectionStart = newSelectionEnd = selectionStart + text.length + (separator.length * 2);
    };

    switch (format) {
        case 'h1': insertAtLineStart('# '); break;
        case 'h2': insertAtLineStart('## '); break;
        case 'h3': insertAtLineStart('### '); break;
        case 'bold': wrap('**'); break;
        case 'italic': wrap('*'); break;
        case 'strikethrough': wrap('~~'); break;
        case 'quote': insertAtLineStart('> '); break;
        case 'code': wrap('`'); break;
        case 'link': 
            const linkText = `[${selectedText || 'Link Text'}](${value || 'https://'})`;
            newContent = content.substring(0, selectionStart) + linkText + content.substring(selectionEnd);
            newSelectionEnd = newSelectionStart + linkText.length;
            break;
        case 'ul': insertAtLineStart('* '); break;
        case 'ol': insertAtLineStart('1. '); break;
        case 'checklist': insertAtLineStart('- [ ] '); break;
        case 'hr': insertLine('---'); break;
    }
    
    return { newContent, newSelectionStart, newSelectionEnd };
};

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
    const [viewMode, setViewMode] = useState<EditorViewMode>('split');
    const [floatingToolbarSelection, setFloatingToolbarSelection] = useState<{start: number, end: number, text: string, rect: DOMRect | null} | null>(null);

    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const debounceTimerRef = useRef<number | null>(null);

    useEffect(() => {
        if (page) {
            setTitle(page.title);
            setContent(page.content);
        } else if (pageId) {
            // If page is not found (e.g., after deletion), navigate home
            navigate('/home');
        }
    }, [page, pageId, navigate]);

    const updateWordAndCharCount = useCallback((text: string) => {
        setCharCount(text.length);
        setWordCount(text.trim() === '' ? 0 : text.trim().split(/\s+/).length);
    }, []);

    const saveChanges = useCallback((newTitle: string, newContent: string) => {
        if (pageId && page && (newTitle !== page.title || newContent !== page.content)) {
            updatePage(pageId, { title: newTitle, content: newContent });
        }
    }, [pageId, page, updatePage]);

    useEffect(() => {
        updateWordAndCharCount(content);
        if (debounceTimerRef.current) {
            clearTimeout(debounceTimerRef.current);
        }
        debounceTimerRef.current = window.setTimeout(() => {
            saveChanges(title, content);
        }, 500);

        return () => {
            if (debounceTimerRef.current) {
                clearTimeout(debounceTimerRef.current);
            }
        };
    }, [title, content, saveChanges, updateWordAndCharCount]);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setTitle(e.target.value);
    };

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setContent(e.target.value);
    };

    const handleFormat = useCallback((format: string, value?: string) => {
        const textarea = textareaRef.current;
        if (!textarea) return;

        const { newContent, newSelectionStart, newSelectionEnd } = applyMarkdownFormat(textarea, format, value);
        
        setContent(newContent);
        
        textarea.focus();
        setTimeout(() => {
            textarea.setSelectionRange(newSelectionStart, newSelectionEnd);
        }, 0);
    }, []);

    const handleImageInsert = (imageUrl: string) => {
        const markdownImage = `\n![Generated Image](${imageUrl})\n`;
        const textarea = textareaRef.current;
        if (textarea) {
            const { selectionStart, value } = textarea;
            const newContent = value.substring(0, selectionStart) + markdownImage + value.substring(selectionStart);
            setContent(newContent);
        }
    };
    
    const handleDelete = () => {
        if (pageId && window.confirm("Möchtest du diese Seite wirklich in den Papierkorb verschieben?")) {
            deletePages([pageId]);
            navigate('/home');
        }
    };

    const handleMouseUp = () => {
        const textarea = textareaRef.current;
        if (!textarea || viewMode === 'preview') return;

        const selection = window.getSelection();
        if (selection && selection.toString().trim().length > 1 && textarea.contains(selection.anchorNode)) {
            const range = selection.getRangeAt(0);
            setFloatingToolbarSelection({
                start: textarea.selectionStart,
                end: textarea.selectionEnd,
                text: selection.toString(),
                rect: range.getBoundingClientRect(),
            });
        } else {
            setFloatingToolbarSelection(null);
        }
    };
    
     const handleFloatingToolbarAction = (newText: string) => {
        if (floatingToolbarSelection) {
            const newContent = content.substring(0, floatingToolbarSelection.start) + newText + content.substring(floatingToolbarSelection.end);
            setContent(newContent);
            setFloatingToolbarSelection(null);
        }
    };

    if (!page) {
        return <div className="p-8 text-center">Seite wird geladen oder existiert nicht...</div>;
    }

    const editorPaneClass = viewMode === 'split' ? 'w-1/2' : 'w-full';
    const previewPaneClass = viewMode === 'split' ? 'w-1/2 border-l border-gray-200 dark:border-gray-700' : 'w-full';
    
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
                    <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>
                    <div className="p-1 bg-gray-200 dark:bg-gray-700 rounded-md flex items-center">
                        <button onClick={() => setViewMode('editor')} className={`p-1 rounded ${viewMode === 'editor' ? 'bg-white dark:bg-gray-800 shadow-sm' : ''}`} aria-label="Nur Editor"><CodeIcon /></button>
                        <button onClick={() => setViewMode('split')} className={`p-1 rounded ${viewMode === 'split' ? 'bg-white dark:bg-gray-800 shadow-sm' : ''}`} aria-label="Geteilte Ansicht"><SplitViewIcon /></button>
                        <button onClick={() => setViewMode('preview')} className={`p-1 rounded ${viewMode === 'preview' ? 'bg-white dark:bg-gray-800 shadow-sm' : ''}`} aria-label="Nur Vorschau"><EyeIcon /></button>
                    </div>
                     <button onClick={() => setIsAiPanelOpen(!isAiPanelOpen)} className={`p-2 rounded-md ${isAiPanelOpen ? 'bg-primary-500/20 text-primary-500' : 'hover:bg-gray-100 dark:hover:bg-gray-700'}`} title="KI-Assistent"><SparklesIcon /></button>
                </div>
            </header>
            
            <div className="flex-1 flex min-h-0">
                <main className="flex-1 flex flex-col min-w-0">
                    <EditorToolbar onFormat={handleFormat} />
                    <div className="flex-1 flex" onMouseUpCapture={handleMouseUp}>
                        {(viewMode === 'editor' || viewMode === 'split') && (
                            <div className={`${editorPaneClass} flex flex-col`}>
                                <textarea
                                    ref={textareaRef}
                                    value={content}
                                    onChange={handleContentChange}
                                    className="w-full h-full p-8 resize-none focus:outline-none bg-transparent dark:text-gray-200 placeholder:text-gray-400 dark:placeholder:text-gray-500"
                                    placeholder="Beginne zu tippen... Nutze Markdown für die Formatierung."
                                />
                            </div>
                        )}
                        {(viewMode === 'preview' || viewMode === 'split') && (
                            <div className={`${previewPaneClass} overflow-y-auto`}>
                                <MarkdownPreview content={content} />
                            </div>
                        )}
                    </div>
                     <footer className="p-2 border-t border-gray-200 dark:border-gray-700 text-xs text-right text-gray-500 dark:text-gray-400 flex-shrink-0">
                        <span>{wordCount} Wörter</span>, <span>{charCount} Zeichen</span>
                    </footer>
                </main>

                {isAiPanelOpen && (
                    <AiChatbot
                        pageId={page.id}
                        pageTitle={title}
                        pageContent={content} 
                        onUpdateContent={setContent}
                        onInsertImage={handleImageInsert}
                    />
                )}
            </div>
        </div>
    );
};

export default PageEditor;