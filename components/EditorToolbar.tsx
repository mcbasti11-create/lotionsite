import React from 'react';
import {
    FormatBoldIcon, FormatItalicIcon, FormatStrikethroughIcon,
    FormatQuoteIcon, CodeIcon, ListBulletedIcon, ListNumberedIcon,
    ChecklistIcon, LinkIcon, HorizontalRuleIcon, FormatUnderlineIcon,
    CodeBlockIcon, LinkChainIcon, ImageIcon,
} from './icons';

interface EditorToolbarProps {
    onFormat: (format: string, value?: string) => void;
}

const EditorToolbar: React.FC<EditorToolbarProps> = ({ onFormat }) => {
    const handleLink = () => {
        const url = prompt('URL eingeben:', 'https://');
        if (url) {
            onFormat('link', url);
        }
    };
    
    const ToolbarButton: React.FC<{onClick: () => void, children: React.ReactNode, 'aria-label': string}> = ({ onClick, children, 'aria-label': ariaLabel }) => (
        <button
            type="button"
            onClick={onClick}
            aria-label={ariaLabel}
            className="p-2 rounded text-gray-500 hover:bg-gray-200 dark:text-gray-400 dark:hover:bg-gray-600 transition-colors"
        >
            {children}
        </button>
    );

    return (
        <div className="p-2 border-b border-gray-200 dark:border-gray-700 flex flex-wrap items-center gap-1 bg-gray-50 dark:bg-gray-900/50">
            {/* Headings */}
            <ToolbarButton onClick={() => onFormat('h1')} aria-label="Überschrift 1"><span className="font-bold text-sm w-5 h-5 flex items-center justify-center">H1</span></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('h2')} aria-label="Überschrift 2"><span className="font-bold text-sm w-5 h-5 flex items-center justify-center">H2</span></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('h3')} aria-label="Überschrift 3"><span className="font-bold text-sm w-5 h-5 flex items-center justify-center">H3</span></ToolbarButton>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>
            
            {/* Text formatting */}
            <ToolbarButton onClick={() => onFormat('bold')} aria-label="Fett"><FormatBoldIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('italic')} aria-label="Kursiv"><FormatItalicIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('underline')} aria-label="Unterstrichen"><FormatUnderlineIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('strikethrough')} aria-label="Durchgestrichen"><FormatStrikethroughIcon /></ToolbarButton>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>
            
            {/* Code & quotes */}
            <ToolbarButton onClick={() => onFormat('code')} aria-label="Inline-Code"><CodeIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('code-block')} aria-label="Code-Block"><CodeBlockIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('quote')} aria-label="Zitat"><FormatQuoteIcon /></ToolbarButton>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>
            
            {/* Links */}
            <ToolbarButton onClick={handleLink} aria-label="Link einfügen"><LinkIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('internal-link')} aria-label="Interne Verlinkung"><LinkChainIcon /></ToolbarButton>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>
            
            {/* Lists */}
            <ToolbarButton onClick={() => onFormat('ul')} aria-label="Aufzählung"><ListBulletedIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('ol')} aria-label="Nummerierte Liste"><ListNumberedIcon /></ToolbarButton>
            <ToolbarButton onClick={() => onFormat('checklist')} aria-label="Checkliste"><ChecklistIcon /></ToolbarButton>
            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600 mx-1"></div>
            
            {/* Misc */}
            <ToolbarButton onClick={() => onFormat('hr')} aria-label="Trennlinie"><HorizontalRuleIcon /></ToolbarButton>
        </div>
    );
};

export default EditorToolbar;