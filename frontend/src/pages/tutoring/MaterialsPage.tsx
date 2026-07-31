import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  FileText,
  File,
  Video,
  Link as LinkIcon,
  Presentation,
  Upload,
  Download,
} from 'lucide-react';
import { getMaterials } from '@/services/tutoring.service';
import { useAuth } from '@/hooks/useAuth';
import { useDebounce } from '@/hooks/useDebounce';
import { Card, CardContent } from '@/components/ui/common'
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { PageSpinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import toast from 'react-hot-toast';

const typeLabels: Record<string, string> = {
  pdf: 'PDF',
  word: 'Word',
  video: 'Video',
  link: 'Enlace',
  presentation: 'Presentación',
};

const typeIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  pdf: FileText,
  word: File,
  video: Video,
  link: LinkIcon,
  presentation: Presentation,
};

const typeBadgeColors: Record<string, 'danger' | 'info' | 'purple' | 'success' | 'warning'> = {
  pdf: 'danger',
  word: 'info',
  video: 'purple',
  link: 'success',
  presentation: 'warning',
};

export default function MaterialsPage() {
  const { isTeacher } = useAuth();
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 400);

  const { data, isLoading } = useQuery({
    queryKey: ['materials', debouncedSearch, typeFilter, page],
    queryFn: () =>
      getMaterials({
        type: typeFilter || undefined,
        page,
      }),
  });

  const materials = data?.results ?? [];
  const totalPages = Math.ceil((data?.count ?? 0) / 12);

  if (isLoading) return <PageSpinner />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#F5F7FA]">Material de Apoyo</h2>
          <p className="text-sm text-[#94A3B8]">Recursos y materiales de estudio</p>
        </div>
        {isTeacher && (
          <Button className="gap-2">
            <Upload className="h-4 w-4" /> Subir Material
          </Button>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="flex-1">
          <Input
            placeholder="Buscar materiales..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <Select
          options={[
            { value: '', label: 'Todos los tipos' },
            { value: 'pdf', label: 'PDF' },
            { value: 'word', label: 'Word' },
            { value: 'video', label: 'Video' },
            { value: 'link', label: 'Enlace' },
            { value: 'presentation', label: 'Presentación' },
          ]}
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-48"
        />
      </div>

      {materials.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-16 w-16" />}
          title="No se encontraron materiales"
          description="No hay materiales de apoyo disponibles"
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {materials.map((material, idx) => {
              const Icon = typeIcons[material.material_type] || FileText;
              return (
                <motion.div
                  key={material.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                >
                  <Card dark hover className="flex h-full flex-col">
                    <div className="mb-3 flex items-start justify-between">
                      <div className="rounded-lg bg-[rgba(45,156,255,.08)] p-2.5">
                        <Icon className="h-5 w-5 text-[#94A3B8]" />
                      </div>
                    <Badge variant={typeBadgeColors[material.material_type] || 'default'}>
                      {typeLabels[material.material_type]}
                      </Badge>
                    </div>
                    <h3 className="mb-1 line-clamp-2 text-sm font-semibold text-[#F5F7FA]">
                      {material.title}
                    </h3>
                    <p className="mb-3 line-clamp-2 flex-1 text-xs text-[#94A3B8]">
                      {material.description}
                    </p>
                    {material.subject_name && (
                      <Badge variant="primary" className="mb-2 w-fit">{material.subject_name}</Badge>
                    )}
                    <div className="flex items-center justify-between border-t border-[rgba(70,130,180,.1)] pt-3 text-xs text-[#64748B]">
                      <span>{material.uploaded_by_name}</span>
                      <span>{format(new Date(material.created_at), 'dd/MM/yyyy')}</span>
                    </div>
                    {(material.file || material.url) && (
                      <div className="mt-3 border-t border-[rgba(70,130,180,.1)] pt-3">
                        {material.file && (
                          <a href={material.file} target="_blank" rel="noreferrer" download>
                            <Button variant="outline" size="sm" className="w-full gap-2">
                              <Download className="h-4 w-4" /> Descargar
                            </Button>
                          </a>
                        )}
                        {material.url && (
                          <a href={material.url} target="_blank" rel="noreferrer">
                            <Button variant="outline" size="sm" className="w-full gap-2">
                              <LinkIcon className="h-4 w-4" /> Abrir enlace
                            </Button>
                          </a>
                        )}
                      </div>
                    )}
                  </Card>
                </motion.div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>
                Anterior
              </Button>
              <span className="text-sm text-[#94A3B8]">Página {page} de {totalPages}</span>
              <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Siguiente
              </Button>
            </div>
          )}
        </>
      )}
    </motion.div>
  );
}
