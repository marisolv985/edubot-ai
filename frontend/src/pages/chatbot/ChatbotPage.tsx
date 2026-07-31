import { useState, useRef, useEffect, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowUp,
  PlusCircle,
  Trash2,
  MessageSquare,
  Bot,
  User as UserIcon,
  PanelLeftClose,
  PanelLeft,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { sendMessage, getConversations, getConversation, deleteConversation } from '@/services/chatbot.service';
import { Card, PageLoader } from '@/components/ui/common';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { ConfirmDialog } from '@/components/ui/confirm-dialog';
import { cn } from '@/lib/utils';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

function parseReferences(raw: unknown): { title?: string; url?: string }[] {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    const parsed = JSON.parse(raw as string);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function ChatbotPage() {
  const queryClient = useQueryClient();
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [expandedRefs, setExpandedRefs] = useState<Record<number, boolean>>({});
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    data: conversations,
    isLoading: convsLoading,
    isError: convsError,
    refetch: refetchConvs,
  } = useQuery({
    queryKey: ['conversations'],
    queryFn: () => getConversations(),
  });

  const {
    data: activeConversation,
    isLoading: convLoading,
    isError: convDetailError,
  } = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => getConversation(conversationId!),
    enabled: !!conversationId,
  });

  const messages = activeConversation?.messages ?? [];

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping, scrollToBottom]);

  const sendMutation = useMutation({
    mutationFn: async (text: string) => {
      setIsTyping(true);
      return sendMessage(text, conversationId || undefined);
    },
    onMutate: (text) => {
      setPendingMessage(text);
    },
    onSuccess: (data) => {
      if (!conversationId) {
        setConversationId(data.conversation_id);
      }
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      queryClient.invalidateQueries({ queryKey: ['conversation', data.conversation_id] });
    },
    onError: () => {
      toast.error('Error al enviar mensaje');
    },
    onSettled: () => {
      setIsTyping(false);
      setPendingMessage(null);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => deleteConversation(id),
    onSuccess: () => {
      toast.success('Conversación eliminada');
      if (deleteId === conversationId) {
        setConversationId(null);
      }
      setDeleteId(null);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
    },
    onError: () => {
      toast.error('Error al eliminar conversación');
      setDeleteId(null);
    },
  });

  const handleSend = () => {
    if (!message.trim() || sendMutation.isPending) return;
    const text = message.trim();
    setMessage('');
    sendMutation.mutate(text);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const toggleReferences = (msgId: number) => {
    setExpandedRefs((prev) => ({ ...prev, [msgId]: !prev[msgId] }));
  };

  return (
    <div className="flex h-[calc(100vh-12rem)] gap-4">
      {/* Sidebar */}
      <AnimatePresence>
        {showSidebar && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 300, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="hidden shrink-0 overflow-hidden lg:block"
          >
            <Card dark className="flex h-full flex-col p-0">
              <div className="border-b border-[rgba(70,130,180,.18)] p-3">
                <Button
                  className="w-full"
                  onClick={() => setConversationId(null)}
                >
                  <PlusCircle className="h-4 w-4" />
                  Nueva conversación
                </Button>
              </div>
              <div className="flex-1 overflow-y-auto">
                {convsLoading ? (
                  <div className="flex justify-center py-8">
                    <Spinner />
                  </div>
                ) : convsError ? (
                  <div className="flex flex-col items-center gap-2 py-8">
                    <p className="text-sm text-red-500">Error al cargar conversaciones</p>
                    <Button variant="outline" size="sm" onClick={() => refetchConvs()}>
                      Reintentar
                    </Button>
                  </div>
                ) : !conversations || conversations.length === 0 ? (
                  <EmptyState
                    icon={<MessageSquare className="h-10 w-10" />}
                    title="Sin conversaciones"
                    description="Inicia una nueva conversación"
                  />
                ) : (
                  <div className="space-y-1 p-2">
                    {conversations.map((conv) => (
                      <div
                        key={conv.id}
                        onClick={() => setConversationId(conv.id)}
                        className={cn(
                          'group flex cursor-pointer items-start justify-between rounded-lg px-3 py-2.5 text-sm transition-colors',
                          conv.id === conversationId
                            ? 'bg-[rgba(45,156,255,.1)] text-[#2D9CFF]'
                            : 'text-[#F5F7FA] hover:bg-[#0B1526]'
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-medium">{conv.title}</p>
                          {conv.last_message && (
                            <p className="mt-0.5 truncate text-xs text-[#64748B]">
                              {conv.last_message}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-[#64748B]">
                            {format(new Date(conv.created_at), 'dd/MM/yyyy')}
                          </p>
                        </div>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteId(conv.id);
                          }}
                          className="ml-2 mt-0.5 flex-shrink-0 text-[#64748B] opacity-0 transition-opacity hover:text-red-500 group-hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chat area */}
      <div className="flex flex-1 flex-col">
        <Card dark className="flex flex-1 flex-col overflow-hidden p-0">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[rgba(70,130,180,.18)] px-4 py-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSidebar(!showSidebar)}
                className="hidden rounded-lg p-1.5 text-[#94A3B8] hover:bg-[rgba(45,156,255,.08)] lg:block"
              >
                {showSidebar ? (
                  <PanelLeftClose className="h-4 w-4" />
                ) : (
                  <PanelLeft className="h-4 w-4" />
                )}
              </button>
              <Bot className="h-5 w-5 text-[#2D9CFF]" />
              <h3 className="font-semibold text-[#F5F7FA]">
                {activeConversation?.title || 'Nueva conversación'}
              </h3>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4">
            {convLoading ? (
              <div className="flex justify-center py-16">
                <Spinner />
              </div>
            ) : convDetailError ? (
              <EmptyState
                icon={<MessageSquare className="h-16 w-16" />}
                title="Error al cargar la conversación"
                description="Intenta seleccionar otra conversación"
                action={
                  <Button variant="outline" onClick={() => queryClient.invalidateQueries({ queryKey: ['conversation', conversationId] })}>
                    Reintentar
                  </Button>
                }
              />
            ) : !conversationId ? (
              <EmptyState
                icon={<Bot className="h-16 w-16" />}
                title="Selecciona una conversación o inicia una nueva"
                description="Haz preguntas sobre tus materias, tareas, o solicita ayuda académica."
              />
            ) : messages.length === 0 && !sendMutation.isPending ? (
              <EmptyState
                icon={<MessageSquare className="h-16 w-16" />}
                title="Inicia la conversación"
                description="Escribe un mensaje para comenzar"
              />
            ) : (
              <div className="space-y-4">
                {pendingMessage && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end"
                  >
                    <div className="flex max-w-[80%] flex-row-reverse gap-2">
                      <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[rgba(45,156,255,.15)]">
                        <UserIcon className="h-4 w-4 text-[#2D9CFF]" />
                      </div>
                      <div className="rounded-2xl rounded-tr-md bg-[#2D9CFF] text-white px-4 py-2.5 text-sm">
                        <p className="whitespace-pre-wrap">{pendingMessage}</p>
                      </div>
                    </div>
                  </motion.div>
                )}
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const refs = parseReferences(msg.references);
                  const showRefs = expandedRefs[msg.id];

                  return (
                    <motion.div
                      key={msg.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={cn('flex', isUser ? 'justify-end' : 'justify-start')}
                    >
                      <div className={cn('flex max-w-[80%] gap-2', isUser && 'flex-row-reverse')}>
                        <div
                          className={cn(
                            'flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full',
                            isUser ? 'bg-[rgba(45,156,255,.15)]' : 'bg-[rgba(45,156,255,.08)]'
                          )}
                        >
                          {isUser ? (
                            <UserIcon className="h-4 w-4 text-[#2D9CFF]" />
                          ) : (
                            <Bot className="h-4 w-4 text-[#2D9CFF]" />
                          )}
                        </div>
                        <div>
                          <div
                            className={cn(
                              'rounded-2xl px-4 py-2.5 text-sm',
                              isUser
                                ? 'rounded-tr-md bg-[#2D9CFF] text-white'
                                : 'rounded-tl-md bg-[rgba(45,156,255,.08)] text-[#F5F7FA]'
                            )}
                          >
                            <p className="whitespace-pre-wrap">{msg.content}</p>
                          </div>
                          {refs.length > 0 && (
                            <div className="mt-1.5">
                              <button
                                onClick={() => toggleReferences(msg.id)}
                                className="flex items-center gap-1 text-xs font-medium text-[#94A3B8] hover:text-[#F5F7FA]"
                              >
                                Referencias
                                {showRefs ? (
                                  <ChevronUp className="h-3 w-3" />
                                ) : (
                                  <ChevronDown className="h-3 w-3" />
                                )}
                              </button>
                              <AnimatePresence>
                                {showRefs && (
                                  <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="mt-1 flex flex-wrap gap-1 overflow-hidden"
                                  >
                                    {refs.map((ref, idx) => (
                                      <span
                                        key={idx}
                                        className="inline-block rounded bg-blue-50 px-2 py-0.5 text-xs text-blue-600"
                                      >
                                        {ref.title || (typeof ref === 'string' ? ref : JSON.stringify(ref))}
                                      </span>
                                    ))}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {isTyping && (
                  <div className="flex justify-start">
                    <div className="flex gap-2">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[rgba(45,156,255,.08)]">
                        <Bot className="h-4 w-4 text-[#2D9CFF]" />
                      </div>
                      <div className="rounded-2xl rounded-tl-md bg-[rgba(45,156,255,.08)] px-4 py-3">
                        <div className="flex gap-1.5">
                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                            style={{ animationDelay: '0ms' }}
                          />
                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                            style={{ animationDelay: '150ms' }}
                          />
                          <span
                            className="h-2 w-2 animate-bounce rounded-full bg-gray-400"
                            style={{ animationDelay: '300ms' }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            )}
          </div>

          {/* Input */}
          <div className="border-t border-[rgba(70,130,180,.18)] p-4">
            <div className="flex gap-2">
              <Input
                placeholder="Escribe tu mensaje..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={sendMutation.isPending}
                className="flex-1"
              />
              <Button
                onClick={handleSend}
                disabled={!message.trim() || sendMutation.isPending}
                size="icon"
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <ConfirmDialog
        isOpen={!!deleteId}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMutation.mutate(deleteId)}
        title="Eliminar conversación"
        message="¿Estás seguro de que deseas eliminar esta conversación? Esta acción no se puede deshacer."
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
}
