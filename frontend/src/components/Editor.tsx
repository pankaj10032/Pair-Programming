import React, { useState, useEffect, useRef } from 'react';
import Editor, { type OnMount } from '@monaco-editor/react';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../store/store';
import { setRoomState } from '../store/roomSlice';
import { useWebSocket } from '../hooks/useWebSocket';

interface EditorProps {
    roomId: string;
}

const CodeEditor: React.FC<EditorProps> = ({ roomId }) => {
    const dispatch = useDispatch();
    const { code, authorTags, username } = useSelector((state: RootState) => state.room);
    const { sendMessage } = useWebSocket(roomId);
    const [editorInstance, setEditorInstance] = useState<any>(null);
    const monacoRef = useRef<any>(null);

    // Refs for access inside callbacks/providers
    const authorTagsRef = useRef(authorTags);
    const usernameRef = useRef(username);

    useEffect(() => {
        authorTagsRef.current = authorTags;
    }, [authorTags]);

    useEffect(() => {
        usernameRef.current = username;
    }, [username]);

    // Debounce for autocomplete
    const [typingTimeout, setTypingTimeout] = useState<ReturnType<typeof setTimeout> | null>(null);

    const handleEditorDidMount: OnMount = (editor, monaco) => {
        setEditorInstance(editor);
        monacoRef.current = monaco;

        // Register Hover Provider
        monaco.languages.registerHoverProvider('python', {
            provideHover: (model: any, position: any) => {
                const line = position.lineNumber; // 1-based
                const tags = authorTagsRef.current;
                // tags is 0-indexed, so line 1 is at index 0
                if (tags && tags.length >= line) {
                    const author = tags[line - 1];
                    return {
                        range: new monaco.Range(line, 1, line, model.getLineMaxColumn(line)),
                        contents: [
                            { value: `**Author**: ${author || 'Unknown'}` }
                        ]
                    };
                }
                return null;
            }
        });

        editor.onDidChangeModelContent(() => {
            // Listener kept for future extension if needed, currently logic is in handleEditorChange
        });
    };

    // Improved Change Handler with Author Tracking
    const handleEditorChange = (value: string | undefined, ev: any) => {
        if (value === undefined) return;

        // Calculate new tags
        let newTags = [...authorTagsRef.current];
        // Note: "ev" is IModelContentChangedEvent

        const changes = ev.changes;
        // Sort changes in reverse order to apply from bottom up
        const sortedChanges = [...changes].sort((a: any, b: any) => b.rangeOffset - a.rangeOffset);

        for (const change of sortedChanges) {
            const startLineIndex = change.range.startLineNumber - 1; // 0-based
            const endLineIndex = change.range.endLineNumber - 1;

            const linesRemoved = endLineIndex - startLineIndex + 1;
            const linesInserted = change.text.split('\n').length;

            const filledTags = new Array(linesInserted).fill(usernameRef.current);

            newTags.splice(startLineIndex, linesRemoved, ...filledTags);
        }

        // Sync Validations: Length should match line count
        const lineCount = value.split('\n').length;
        if (newTags.length !== lineCount) {
            if (newTags.length < lineCount) {
                const diff = lineCount - newTags.length;
                newTags.push(...new Array(diff).fill(usernameRef.current));
            } else {
                newTags = newTags.slice(0, lineCount);
            }
        }

        const payload = { code: value, authorTags: newTags };

        // Update Redux
        dispatch(setRoomState(payload));

        // Send to Websocket
        sendMessage(payload);

        // Autocomplete Trigger
        if (typingTimeout) clearTimeout(typingTimeout);
        const newTimeout = setTimeout(() => {
            triggerAutocomplete(value);
        }, 600);
        setTypingTimeout(newTimeout);
    };

    const triggerAutocomplete = async (currentCode: string) => {
        if (!editorInstance) return;
        const position = editorInstance.getPosition();
        const cursorOffset = editorInstance.getModel().getOffsetAt(position);

        try {
            const response = await fetch('http://localhost:8000/api/autocomplete', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    code: currentCode,
                    cursorPosition: cursorOffset,
                    language: 'python'
                })
            });
            if (response.ok) {
                const data = await response.json();
                console.log("AI Suggestion:", data.suggestion);
            }
        } catch (error) {
            console.error("Autocomplete failed", error);
        }
    };

    return (
        <div style={{ height: '90vh', width: '100%' }}>
            <Editor
                height="100%"
                defaultLanguage="python"
                theme="vs-dark"
                value={code}
                onChange={handleEditorChange}
                onMount={handleEditorDidMount}
            />
        </div>
    );
};

export default CodeEditor;
