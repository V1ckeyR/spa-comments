from rest_framework.viewsets import ModelViewSet
from rest_framework.generics import CreateAPIView
from rest_framework.permissions import AllowAny

from .models import Comment, User
from .serializers import CommentSerializer, RegisterSerializer


class CommentViewSet(ModelViewSet):
    serializer_class = CommentSerializer

    def get_queryset(self):
        return (
            Comment.objects
            .all()
            .order_by('-created_at')
            .prefetch_related('reaction_set', 'attachment_set')
        )


class RegisterView(CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = RegisterSerializer
