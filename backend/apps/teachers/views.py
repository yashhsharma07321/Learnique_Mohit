from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q
from .models import Teacher
from .serializers import TeacherSerializer, TeacherListSerializer, TeacherPublicSerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow admins to edit.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class TeacherViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Teacher model.
    List and retrieve are public (WITHOUT email), CUD operations require admin auth.
    """
    queryset = Teacher.objects.filter(is_active=True)
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'subject', 'qualification']
    ordering_fields = ['name', 'experience', 'created_at']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        # Admin users get full serializer with email for management
        if self.request.user and self.request.user.is_staff:
            if self.action == 'list':
                return TeacherListSerializer
            return TeacherSerializer
        
        # Public users NEVER see email addresses
        if self.action == 'list':
            return TeacherListSerializer
        return TeacherPublicSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by subject
        subject = self.request.query_params.get('subject', None)
        if subject:
            queryset = queryset.filter(subject__icontains=subject)
        
        # Filter by minimum experience
        min_experience = self.request.query_params.get('min_experience', None)
        if min_experience:
            try:
                queryset = queryset.filter(experience__gte=int(min_experience))
            except ValueError:
                pass
        
        return queryset
    
    @action(detail=True, methods=['get'])
    def classes(self, request, pk=None):
        """Get all classes taught by this teacher"""
        teacher = self.get_object()
        from apps.classes.serializers import ClassListSerializer
        classes = teacher.classes.filter(is_active=True)
        serializer = ClassListSerializer(classes, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def subjects(self, request):
        """Get list of unique subjects"""
        subjects = Teacher.objects.filter(is_active=True).values_list('subject', flat=True).distinct()
        return Response({'subjects': list(subjects)})
