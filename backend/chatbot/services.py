import ollama
from django.conf import settings
from knowledge.models import KnowledgeDocument


class ChatbotService:
    SYSTEM_PROMPT = """Eres EduBot, el asistente virtual de la Universidad Tecnológica de Tula-Tepeji (UTTT).

Funciones principales:
- Proporcionar información sobre asesorías académicas, horarios y disponibilidad de docentes y asesores pares.
- Responder preguntas sobre materias, carreras y cuatrimestres.
- Ayudar con dudas académicas basándote en los documentos de conocimiento proporcionados.
- Guiar a los estudiantes sobre cómo solicitar asesorías.
- Mantener un tono profesional, amable y motivador.

Reglas:
- Responde siempre en español.
- Si no tienes suficiente información para responder, indícalo con honestidad y sugiere contactar a la coordinación académica.
- Sé conciso pero completo en tus respuestas.
- Cuando uses información de documentos, cita la fuente si es posible."""

    def __init__(self):
        self.model = 'llama3.2'

    def _get_knowledge_context(self, query):
        documents = KnowledgeDocument.objects.filter(is_active=True)
        if not documents.exists():
            return ""
        context = "Información de la base de conocimiento:\n\n"
        for doc in documents[:10]:
            context += f"Documento: {doc.title}\n"
            context += f"Categoría: {doc.category}\n"
            context += f"Contenido: {doc.description or 'Sin descripción'}\n"
            if doc.content_text:
                context += f"Texto: {doc.content_text[:500]}\n"
            context += "\n"
        return context

    def _build_messages(self, user_message, conversation_history=None):
        messages = [{"role": "system", "content": self.SYSTEM_PROMPT}]
        knowledge_context = self._get_knowledge_context(user_message)
        if knowledge_context:
            messages.append({
                "role": "system",
                "content": f"Información contextual relevante:\n{knowledge_context[:3000]}"
            })
        if conversation_history:
            for msg in conversation_history[:20]:
                role = "assistant" if msg.role == "assistant" else "user"
                messages.append({"role": role, "content": msg.content})
        messages.append({"role": "user", "content": user_message})
        return messages

    def generate_response(self, user_message, conversation=None, conversation_history=None):
        try:
            messages = self._build_messages(user_message, conversation_history)
            response = ollama.chat(
                model=self.model,
                messages=messages,
                options={'temperature': 0.7, 'num_predict': 512},
            )
            reply = response['message']['content']
            return {
                "message": reply,
                "references": None
            }
        except Exception as e:
            return {
                "message": f"Error al procesar tu mensaje. Usando Ollama (llama3.2). Detalle: {str(e)}",
                "references": None
            }
