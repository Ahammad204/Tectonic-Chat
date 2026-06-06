'use client'

import React, { useState, useCallback } from 'react'
import ReactMarkdown from 'react-markdown'
import rehypeHighlight from 'rehype-highlight'
import remarkGfm from 'remark-gfm'
import { Check, Copy } from 'lucide-react'

function getTextFromChildren(children: React.ReactNode): string {
  let text = ''
  React.Children.forEach(children, (child) => {
    if (typeof child === 'string') text += child
    else if (typeof child === 'number') text += String(child)
    else if (React.isValidElement(child))
      text += getTextFromChildren(child.props.children)
  })
  return text
}

function CodeBlock({ className, children }: { className?: string; children: React.ReactNode }) {
  const [copied, setCopied] = useState(false)
  const language = className?.replace('language-', '') ?? ''
  const code = getTextFromChildren(children)

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch { /* noop */ }
  }, [code])

  return (
    <div className="my-3 rounded-lg overflow-hidden border border-[#333] bg-[#0d1117]">
      <div className="flex items-center justify-between px-4 py-2 bg-[#161b22] border-b border-[#333]">
        <span className="text-[11px] text-[#8b949e] uppercase tracking-wider">
          {language}
        </span>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 text-[11px] text-[#8b949e] hover:text-[#c9d1d9] transition-colors"
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Copied
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copy
            </>
          )}
        </button>
      </div>
      <div className="overflow-x-auto">
        <pre className="px-4 py-3 text-sm leading-relaxed">
          <code className={className}>{children}</code>
        </pre>
      </div>
    </div>
  )
}

function InlineCode({ children }: { children: React.ReactNode }) {
  return (
    <code className="bg-[#2d2d2d] text-[#e6a06d] px-1.5 py-0.5 rounded text-[13px]">
      {children}
    </code>
  )
}

export default function MarkdownRenderer({ content }: { content: string }) {
  return (
    <div className="markdown-content text-sm leading-relaxed">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight]}
        components={{
          code({ className, children }) {
            const isBlock = className?.startsWith('language-')
            if (isBlock) {
              return <CodeBlock className={className}>{children}</CodeBlock>
            }
            return <InlineCode>{children}</InlineCode>
          },
          pre({ children }) {
            return <>{children}</>
          },
          table({ children }) {
            return (
              <div className="overflow-x-auto my-3">
                <table className="min-w-full border-collapse border border-[#333] text-sm">
                  {children}
                </table>
              </div>
            )
          },
          th({ children }) {
            return (
              <th className="border border-[#333] bg-[#1e1e1e] px-3 py-2 text-left font-medium text-[#ccc]">
                {children}
              </th>
            )
          },
          td({ children }) {
            return (
              <td className="border border-[#333] px-3 py-2 text-[#ccc]">
                {children}
              </td>
            )
          },
          blockquote({ children }) {
            return (
              <blockquote className="border-l-2 border-[#555] pl-4 my-2 text-[#999] italic">
                {children}
              </blockquote>
            )
          },
          a({ href, children }) {
            return (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline underline-offset-2"
              >
                {children}
              </a>
            )
          },
          p({ children }) {
            return <p className="my-2 text-[#d1d5db]">{children}</p>
          },
          ul({ children }) {
            return <ul className="list-disc pl-6 my-2 text-[#d1d5db] space-y-1">{children}</ul>
          },
          ol({ children }) {
            return <ol className="list-decimal pl-6 my-2 text-[#d1d5db] space-y-1">{children}</ol>
          },
          h1({ children }) {
            return <h1 className="text-lg font-semibold my-3 text-[var(--text-primary)]">{children}</h1>
          },
          h2({ children }) {
            return <h2 className="text-base font-semibold my-2.5 text-[var(--text-primary)]">{children}</h2>
          },
          h3({ children }) {
            return <h3 className="text-sm font-semibold my-2 text-[var(--text-primary)]">{children}</h3>
          },
          hr() {
            return <hr className="my-4 border-[#333]" />
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}
