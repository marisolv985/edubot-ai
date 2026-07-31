import api from './api'
import type { Conversation, ConversationDetail, Message } from '@/types'

export async function sendMessage(message: string, conversationId?: number) {
  const { data } = await api.post<{
    conversation_id: number
    message: ConversationDetail
  }>('/chatbot/send/', { message, conversation_id: conversationId })
  return data
}

export async function getConversations() {
  const { data } = await api.get<{ results: Conversation[] }>('/chatbot/conversations/')
  return data.results ?? data
}

export async function getConversation(id: number) {
  const { data } = await api.get<ConversationDetail>(`/chatbot/conversations/${id}/`)
  return data
}

export async function deleteConversation(id: number) {
  await api.delete(`/chatbot/conversations/${id}/`)
}
