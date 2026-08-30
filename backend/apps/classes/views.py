from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q, Count
from .models import Class
from .serializers import ClassSerializer, ClassListSerializer


class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow admins to edit.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return request.user and request.user.is_staff


class ClassViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Class model.
    List and retrieve are public, CUD operations require admin auth.
    """
    queryset = Class.objects.filter(is_active=True).select_related('teacher')
    permission_classes = [IsAdminOrReadOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'subject', 'description', 'grade_level']
    ordering_fields = ['name', 'fees', 'created_at', 'available_seats']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return ClassListSerializer
        return ClassSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by subject
        subject = self.request.query_params.get('subject', None)
        if subject:
            queryset = queryset.filter(subject__icontains=subject)
        
        # Filter by grade level
        grade_level = self.request.query_params.get('grade_level', None)
        if grade_level:
            queryset = queryset.filter(grade_level__icontains=grade_level)
        
        # Filter by teacher
        teacher_id = self.request.query_params.get('teacher', None)
        if teacher_id:
            queryset = queryset.filter(teacher__id=teacher_id)
        
        # Filter by availability
        available_only = self.request.query_params.get('available_only', None)
        if available_only == 'true':
            queryset = [cls for cls in queryset if not cls.is_full]
        
        # Filter by price range
        min_fees = self.request.query_params.get('min_fees', None)
        max_fees = self.request.query_params.get('max_fees', None)
        if min_fees:
            try:
                queryset = queryset.filter(fees__gte=float(min_fees))
            except ValueError:
                pass
        if max_fees:
            try:
                queryset = queryset.filter(fees__lte=float(max_fees))
            except ValueError:
                pass
        
        return queryset
    
    @action(detail=False, methods=['get'])
    def subjects(self, request):
        """Get list of unique subjects"""
        subjects = Class.objects.filter(is_active=True).values_list('subject', flat=True).distinct()
        return Response({'subjects': list(subjects)})
    
    @action(detail=False, methods=['get'])
    def grade_levels(self, request):
        """Get list of unique grade levels"""
        grade_levels = Class.objects.filter(is_active=True).values_list('grade_level', flat=True).distinct()
        return Response({'grade_levels': list(grade_levels)})
    
    @action(detail=True, methods=['get'])
    def enrollments(self, request, pk=None):
        """Get all enrollments for this class"""
        class_obj = self.get_object()
        from apps.enrollments.serializers import EnrollmentSerializer
        enrollments = class_obj.enrollments.all()
        serializer = EnrollmentSerializer(enrollments, many=True)
        return Response(serializer.data)
