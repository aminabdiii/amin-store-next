import type { IconType } from "react-icons";
import { usePanel } from "../usePanel";
import { useId, useState } from "react";
import { EditorContent, useEditor } from "@tiptap/react";
import {
  LuUndo2,
  LuRedo2,
  LuBold,
  LuItalic,
  LuUnderline,
  LuLink,
  LuMinus,
  LuQuote,
  LuTable2,
  LuListOrdered,
  LuHighlighter,
  LuUnlink,
  LuCheck,
  LuX,
  LuBetweenHorizontalStart,
  LuBetweenVerticalStart,
  LuTableRowsSplit,
  LuTableColumnsSplit,
  LuTrash2,
} from "react-icons/lu";
import { articleExtensions, prepareArticleHtml } from "./articleEditorExtensions";
import "../../../Styles/articleEditor.css";

function ToolbarButton({
  children,
  icon: Icon,
  label,
  active,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconType;
  label: string;
  active?: boolean;
}) {
  return (
    <button
      type="button"
      className="article-editor-button"
      aria-label={label}
      title={label}
      aria-pressed={active}
      {...props}
    >
      {Icon && <Icon aria-hidden="true" focusable="false" />}
      {children}
    </button>
  );
}

function ArticleEditor({ value = "", onChange }: { value?: string; onChange: (value: string) => void }) {
  const { t, number } = usePanel();
  const [initialHtml] = useState(() => (typeof document === "undefined" ? value : prepareArticleHtml(value)));
  const id = useId();
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("");
  const [linkError, setLinkError] = useState("");
  const editor = useEditor({
    extensions: articleExtensions,
    content: initialHtml,
    immediatelyRender: false,
    shouldRerenderOnTransaction: true,
    editorProps: {
      attributes: {
        role: "textbox",
        dir: "auto",
        "aria-label": t.articleContent,
        "aria-multiline": "true",
        class: "ck-content article-editor-content",
      },
    },
    onUpdate({ editor }) {
      const html = editor.isEmpty ? "" : editor.getHTML();
      onChange(html);
    },
  });

  if (!editor) return <p role="status">{t.editorLoadingeditor}</p>;

  const applyLink = () => {
    const url = linkUrl.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if ((url ? chain.setLink({ href: url }) : chain.unsetLink()).run()) {
      setLinkOpen(false);
      setLinkError("");
    } else setLinkError(t.editorEnteravalidlinkURL);
  };

  return (
    <div className="article-editor">
      <div className="article-editor-toolbar" role="group" aria-label={t.editorArticleformatting}>
        <div className="article-editor-toolgroup" role="group" aria-label={t.editorHistory}>
          <ToolbarButton
            label={t.editorUndo}
            icon={LuUndo2}
            disabled={!editor.can().undo()}
            onClick={() => editor.chain().focus().undo().run()}
          />
          <ToolbarButton
            label={t.editorRedo}
            icon={LuRedo2}
            disabled={!editor.can().redo()}
            onClick={() => editor.chain().focus().redo().run()}
          />
        </div>
        <div className="article-editor-toolgroup" role="group" aria-label={t.editorTextstyle}>
          <select
            aria-label={t.editorHeading}
            title={t.editorHeading}
            className="article-editor-heading"
            value={editor.getAttributes("heading").level || "paragraph"}
            onChange={(event) => {
              const level = event.target.value;
              const chain = editor.chain().focus();
              (level === "paragraph"
                ? chain.setParagraph()
                : chain.setHeading({ level: Number(level) as 1 | 2 | 3 | 4 | 5 | 6 })
              ).run();
            }}
          >
            <option value="paragraph">{t.editorParagraph}</option>
            {[1, 2, 3, 4, 5, 6].map((level) => (
              <option key={level} value={level}>
                {t.editorHeading} {number(level)}
              </option>
            ))}
          </select>
        </div>
        <div className="article-editor-toolgroup" role="group" aria-label={t.editorTextformatting}>
          <ToolbarButton
            label={t.editorBold}
            icon={LuBold}
            active={editor.isActive("bold")}
            onClick={() => editor.chain().focus().toggleBold().run()}
          />
          <ToolbarButton
            label={t.editorItalic}
            icon={LuItalic}
            active={editor.isActive("italic")}
            onClick={() => editor.chain().focus().toggleItalic().run()}
          />
          <ToolbarButton
            label={t.editorUnderline}
            icon={LuUnderline}
            active={editor.isActive("underline")}
            onClick={() => editor.chain().focus().toggleUnderline().run()}
          />
          <ToolbarButton
            label={t.editorHighlight}
            icon={LuHighlighter}
            active={editor.isActive("highlight")}
            onClick={() => editor.chain().focus().toggleHighlight().run()}
          />
        </div>
        <div className="article-editor-toolgroup" role="group" aria-label={t.editorListsandblocks}>
          <ToolbarButton
            label={t.editorNumberedlist}
            icon={LuListOrdered}
            active={editor.isActive("orderedList")}
            onClick={() => editor.chain().focus().toggleOrderedList().run()}
          />
          <ToolbarButton
            label={t.editorBlockquote}
            icon={LuQuote}
            active={editor.isActive("blockquote")}
            onClick={() => editor.chain().focus().toggleBlockquote().run()}
          />
          <ToolbarButton
            label={t.editorHorizontalline}
            icon={LuMinus}
            onClick={() => editor.chain().focus().setHorizontalRule().run()}
          />
        </div>
        <div className="article-editor-toolgroup" role="group" aria-label={t.editorInsert}>
          <ToolbarButton
            label={t.editorLink}
            icon={LuLink}
            active={editor.isActive("link")}
            aria-expanded={linkOpen}
            aria-controls={`${id}-link`}
            onClick={() => {
              setLinkUrl(editor.getAttributes("link").href || "");
              setLinkError("");
              setLinkOpen((open) => !open);
            }}
          />
          <ToolbarButton
            label={t.editorInserttable}
            icon={LuTable2}
            onClick={() =>
              editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()
            }
          />
        </div>
      </div>
      {editor.isActive("table") && (
        <div className="article-editor-tabletools" role="group" aria-label={t.editorTableediting}>
          <span className="article-editor-context-label">
            <LuTable2 aria-hidden="true" />
            {t.editorTable}
          </span>
          <ToolbarButton
            label={t.editorAddrow}
            icon={LuBetweenHorizontalStart}
            onClick={() => editor.chain().focus().addRowAfter().run()}
          />
          <ToolbarButton
            label={t.editorAddcolumn}
            icon={LuBetweenVerticalStart}
            onClick={() => editor.chain().focus().addColumnAfter().run()}
          />
          <ToolbarButton
            label={t.editorDeleterow}
            icon={LuTableRowsSplit}
            onClick={() => editor.chain().focus().deleteRow().run()}
          />
          <ToolbarButton
            label={t.editorDeletecolumn}
            icon={LuTableColumnsSplit}
            onClick={() => editor.chain().focus().deleteColumn().run()}
          />
          <ToolbarButton
            label={t.editorDeletetable}
            icon={LuTrash2}
            onClick={() => editor.chain().focus().deleteTable().run()}
          />
        </div>
      )}
      {linkOpen && (
        <div id={`${id}-link`} className="article-editor-link">
          <label htmlFor={`${id}-url`}>{t.editorLinkURL}</label>
          <input
            id={`${id}-url`}
            type="text"
            inputMode="url"
            value={linkUrl}
            placeholder="https://example.com"
            onChange={(event) => setLinkUrl(event.target.value)}
            aria-invalid={!!linkError}
            aria-describedby={linkError ? `${id}-error` : undefined}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                applyLink();
              }
              if (event.key === "Escape") {
                event.preventDefault();
                event.stopPropagation();
                setLinkOpen(false);
                editor.commands.focus();
              }
            }}
          />
          <ToolbarButton label={t.editorApplylink} icon={LuCheck} onClick={applyLink}>
            {t.editorApply}
          </ToolbarButton>
          <ToolbarButton
            label={t.editorRemovelink}
            icon={LuUnlink}
            onClick={() => {
              editor.chain().focus().extendMarkRange("link").unsetLink().run();
              setLinkOpen(false);
            }}
          />
          <ToolbarButton
            label={t.editorCloselinkeditor}
            icon={LuX}
            onClick={() => {
              setLinkOpen(false);
              editor.commands.focus();
            }}
          />
          {linkError && (
            <span id={`${id}-error`} role="alert">
              {linkError}
            </span>
          )}
        </div>
      )}
      <EditorContent editor={editor} />
    </div>
  );
}

export default ArticleEditor;
