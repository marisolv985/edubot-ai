from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Conversation, Message
from .serializers import (
    ConversationSerializer, ConversationDetailSerializer,
    ChatRequestSerializer, MessageSerializer,
)
from .services import ChatbotService


class ConversationViewSet(viewsets.ModelViewSet):
    serializer_class = ConversationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Conversation.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ConversationDetailSerializer
        return ConversationSerializer

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        conversation = self.get_object()
        if conversation.user != request.user and request.user.role != 'admin':
            return Response(
                {'detail': 'No tienes permiso para eliminar esta conversación.'},
                status=status.HTTP_403_FORBIDDEN
            )
        conversation.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ChatViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['post'])
    def send(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user_message = serializer.validated_data['message']
        conversation_id = serializer.validated_data.get('conversation_id')

        conversation = None
        history = []

        if conversation_id:
            try:
                conversation = Conversation.objects.get(id=conversation_id, user=request.user)
                history = conversation.messages.all()
            except Conversation.DoesNotExist:
                return Response(
                    {'detail': 'Conversación no encontrada.'},
                    status=status.HTTP_404_NOT_FOUND
                )
        else:
            conversation = Conversation.objects.create(user=request.user)

        Message.objects.create(
            conversation=conversation,
            role='user',
            content=user_message
        )

        if not conversation.title or conversation.title == 'Nueva conversación':
            conversation.title = user_message[:100] if len(user_message) > 100 else user_message
            conversation.save()

        chatbot = ChatbotService()
        result = chatbot.generate_response(user_message, conversation, history)

        assistant_message = Message.objects.create(
            conversation=conversation,
            role='assistant',
            content=result['message'],
            references=result.get('references')
        )

        return Response({
            'conversation_id': conversation.id,
            'message': ConversationDetailSerializer(conversation).data,
        }, status=status.HTTP_200_OK)

    @action(detail=False, methods=['get'])
    def history(self, request):
        conversations = Conversation.objects.filter(user=request.user)
        serializer = ConversationSerializer(conversations, many=True)
        return Response(serializer.data)
