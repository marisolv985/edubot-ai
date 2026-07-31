import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Plus, Eye, XCircle, CheckCircle, Calendar } from 'lucide-react';
import { getSessions, cancelSession, completeSession } from '@/services/tutoring.service';
import { useAuth } from '@/hooks/useAuth';
import { Card, PageLoader } from '@/components/ui/common';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from '@/components/ui/table';
import { Spinner, PageSpinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import type { TutoringSession } from '@/types';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import toast from 'react-hot-toast';

const statusLabels: Record<string, string> = {
  scheduled: 'Pendiente',
  confirmed: 'Confirmada',
  in_progress: 'En curso',
  completed: 'Completada',
  cancelled: 'Cancelada',
};

const statusColors: Record<string, 'warning' | 'success' | 'danger' | 'default'> = {
  scheduled: 'warning',
  confirmed: 'success',
  in_progress: 'warning',
  completed: 'success',
  cancelled: 'danger',
};

export default function TutoringListPage() {
  const { user, isTeacher } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState('');
  const [modality, setModality] = useState('');
  const [subject, setSubject] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const [cancelId, setCancelId] = useState<number | null>(null);
  const [completeId, setCompleteId] = useState<number | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['tutoring-sessions', status, modality, subject, dateFrom, dateTo, page],
    queryFn: () =>
      getSessions({
        status: status || undefined,
        modality: modality || undefined,
        subject: subject || undefined,
        date_from: dateFrom || undefined,
        date_to: dateTo || undefined,
        page,
        page_size: 10,
      }),
  });

  const sessions = data?.results ?? [];
  const totalPages = Math.ceil((data?.count ?? 0) / 10);

  const cancelMutation = useMutation({
    mutationFn: (id: number) => cancelSession(id),
    onSuccess: () => {
      toast.success('Asesoría cancelada');
      setCancelId(null);
      queryClient.invalidateQueries({ queryKey: ['tutoring-sessions'] });
    },
    onError: () => toast.error('Error al cancelar'),
  });

  const completeMutation = useMutation({
    mutationFn: (id: number) => completeSession(id),
    onSuccess: () => {
      toast.success('Asesoría completada');
      setCompleteId(null);
      queryClient.invalidateQueries({ queryKey: ['tutoring-sessions'] });
    },
    onError: () => toast.error('Error al completar'),
  });

  if (isLoading) return <PageSpinner />;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[#F5F7FA]">Asesorías</h2>
          <p className="text-sm text-[#94A3B8]">Gestión de sesiones de tutorías</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => navigate('/tutoring/calendar')} className="gap-2">
            <Calendar className="h-4 w-4" /> Calendario
          </Button>
          <Button onClick={() => navigate('/tutoring/new')} className="gap-2">
            <Plus className="h-4 w-4" /> Nueva Asesoría
          </Button>
        </div>
      </div>

      {/* Filters */}
      <Card dark className="p-4">
        <div className="grid gap-3 sm:grid-cols-5">
          <Select
            options={[
              { value: '', label: 'Todos los estados' },
              { value: 'scheduled', label: 'Pendiente' },
              { value: 'confirmed', label: 'Confirmada' },
              { value: 'in_progress', label: 'En curso' },
              { value: 'completed', label: 'Completada' },
              { value: 'cancelled', label: 'Cancelada' },
            ]}
            value={status}
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          />
          <Select
            options={[
              { value: '', label: 'Todas las modalidades' },
              { value: 'presencial', label: 'Presencial' },
              { value: 'virtual', label: 'Virtual' },
            ]}
            value={modality}
            onChange={(e) => { setModality(e.target.value); setPage(1); }}
          />
          <Input
            placeholder="Buscar materia"
            value={subject}
            onChange={(e) => { setSubject(e.target.value); setPage(1); }}
          />
          <Input
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
          />
          <Input
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            placeholder="Hasta"
          />
        </div>
      </Card>

      {sessions.length === 0 ? (
        <EmptyState
          title="No se encontraron asesorías"
          description="No hay sesiones de tutoría que coincidan con los filtros"
          action={
            <Button onClick={() => navigate('/tutoring/new')} className="gap-2">
              <Plus className="h-4 w-4" /> Nueva Asesoría
            </Button>
          }
        />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden overflow-hidden rounded-xl border border-[rgba(70,130,180,.18)] bg-[#111C2E] lg:block">
            <Table>
              <TableHead>
                <TableRow>
                  <TableHeader>Tema</TableHeader>
                  <TableHeader>Estudiante</TableHeader>
                  <TableHeader>Tutor</TableHeader>
                  <TableHeader>Materia</TableHeader>
                  <TableHeader>Fecha</TableHeader>
                  <TableHeader>Modalidad</TableHeader>
                  <TableHeader>Estado</TableHeader>
                  <TableHeader>Acciones</TableHeader>
                </TableRow>
              </TableHead>
              <TableBody>
                {sessions.map((s) => (
                  <TableRow key={s.id}>
                    <TableCell className="max-w-[150px] truncate font-medium text-[#F5F7FA]">
                      {s.topic}
                    </TableCell>
                    <TableCell>{s.student_name}</TableCell>
                    <TableCell>{s.peer_tutor_name}</TableCell>
                    <TableCell>{s.subject_name}</TableCell>
                    <TableCell>{format(new Date(s.date), 'dd/MM/yyyy')}</TableCell>
                    <TableCell className="capitalize">{s.modality}</TableCell>
                    <TableCell>
                      <Badge variant={statusColors[s.status] || 'default'}>
                        {statusLabels[s.status]}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => navigate(`/tutoring/${s.id}`)} title="Ver">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {isTeacher && s.status !== 'cancelled' && s.status !== 'completed' && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setCompleteId(s.id)}
                              title="Completar"
                            >
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => setCancelId(s.id)}
                              title="Cancelar"
                            >
                              <XCircle className="h-4 w-4 text-red-600" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          {/* Mobile cards */}
          <div className="space-y-3 lg:hidden">
            {sessions.map((s) => (
              <Card dark key={s.id} onClick={() => navigate(`/tutoring/${s.id}`)} hover>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-[#F5F7FA]">{s.topic}</h3>
                    <p className="text-sm text-[#94A3B8]">{s.subject_name}</p>
                  </div>
                  <Badge variant={statusColors[s.status]}>{statusLabels[s.status]}</Badge>
                </div>
                <div className="mt-2 grid grid-cols-2 gap-1 text-xs text-[#94A3B8]">
                  <span>Estudiante: {s.student_name}</span>
                  <span>Tutor: {s.peer_tutor_name}</span>
                  <span>{format(new Date(s.date), 'dd/MM/yyyy')}</span>
                  <span className="capitalize">{s.modality}</span>
                </div>
              </Card>
            ))}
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

      <ConfirmDialog
        isOpen={!!cancelId}
        onClose={() => setCancelId(null)}
        onConfirm={() => cancelId && cancelMutation.mutate(cancelId)}
        title="Cancelar asesoría"
        message="¿Estás seguro de cancelar esta asesoría?"
        confirmLabel="Cancelar asesoría"
        isLoading={cancelMutation.isPending}
      />
      <ConfirmDialog
        isOpen={!!completeId}
        onClose={() => setCompleteId(null)}
        onConfirm={() => completeId && completeMutation.mutate(completeId)}
        title="Completar asesoría"
        message="¿Marcar esta asesoría como completada?"
        confirmLabel="Completar"
        variant="destructive"
        isLoading={completeMutation.isPending}
      />
    </motion.div>
  );
}
