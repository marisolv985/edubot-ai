import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDebounce } from '@/hooks/useDebounce'
import { Search, BookOpen, GraduationCap, FileText } from 'lucide-react'
import { searchDocuments } from '@/services/knowledge.service'
import type { KnowledgeDocument, Subject, PaginatedResponse } from '@/types'
import api from '@/services/api'

export default function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<(KnowledgeDocument | Subject)[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const debouncedQuery = useDebounce(query, 300)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 2) {
      setResults([])
      setIsOpen(false)
      return
    }
    setLoading(true)
    Promise.all([
      searchDocuments(debouncedQuery).catch(() => []),
      api.get<PaginatedResponse<Subject>>('/users/subjects/', { params: { search: debouncedQuery } }).then(r => r.data.results).catch(() => []),
    ]).then(([docs, subjects]) => {
      setResults([...subjects.slice(0, 5), ...docs.slice(0, 5)])
      setIsOpen(true)
    }).finally(() => setLoading(false))
  }, [debouncedQuery])

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleClick = (item: KnowledgeDocument | Subject) => {
    setIsOpen(false)
    setQuery('')
    if ('doc_type' in item) {
      navigate(`/knowledge?q=${encodeURIComponent(item.title)}`)
    } else {
      navigate(`/tutoring?subject=${item.id}`)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748B]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Buscar materias, documentos..."
          className="w-full h-9 pl-9 pr-4 rounded-xl border border-[rgba(70,130,180,.18)] bg-[#07111D] text-sm text-[#F5F7FA] placeholder:text-[#64748B] focus:outline-none focus:ring-1 focus:ring-[#2D9CFF]/30 focus:border-[#2D9CFF]/40"
        />
        {loading && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-3 w-3 animate-spin rounded-full border-2 border-[#2D9CFF] border-t-transparent" />
          </div>
        )}
      </div>
      {isOpen && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full mt-1 rounded-xl border border-[rgba(70,130,180,.18)] shadow-2xl z-50 max-h-80 overflow-y-auto" style={{ backgroundColor: '#111C2E' }}>
          {results.map((item) => (
            <button
              key={'doc_type' in item ? `doc-${item.id}` : `subj-${item.id}`}
              onClick={() => handleClick(item)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/5 border-b border-[rgba(70,130,180,.1)] last:border-0"
            >
              {'doc_type' in item ? (
                <FileText size={16} className="text-[#2D9CFF] shrink-0" />
              ) : (
                <BookOpen size={16} className="text-[#7BC7FF] shrink-0" />
              )}
              <div className="min-w-0">
                <p className="text-sm font-medium text-[#F5F7FA] truncate">
                  {'doc_type' in item ? item.title : item.name}
                </p>
                <p className="text-xs text-[#94A3B8]">
                  {'doc_type' in item ? 'Documento' : 'Materia'}
                  {'doc_type' in item && item.category_name ? ` · ${item.category_name}` : ''}
                  {'career_name' in item && item.career_name ? ` · ${item.career_name}` : ''}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
