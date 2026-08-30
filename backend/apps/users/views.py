from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth.models import User
from django.db.models import Count
from .serializers import UserSerializer


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    """
    ViewSet for User model.
    Only authenticated users can access.
    """
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'])
    def me(self, request):
        """Get current user info"""
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)
    
    @action(detail=False, methods=['post'])
    def logout(self, request):
        """Logout user by blacklisting refresh token"""
        try:
            refresh_token = request.data.get("refresh_token")
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response(
                {"message": "Successfully logged out"},
                status=status.HTTP_200_OK
            )
        except Exception as e:
            return Response(
                {"error": "Invalid token or logout failed"},
                status=status.HTTP_400_BAD_REQUEST
            )
    
    @action(detail=False, methods=['get'], permission_classes=[permissions.IsAdminUser])
    def dashboard_stats(self, request):
        """Get dashboard statistics for admin"""
        from apps.enrollments.models import Enrollment
        from apps.classes.models import Class
        from apps.teachers.models import Teacher
        from apps.enquiries.models import TeacherEnquiry
        
        stats = {
            'total_enrollments': Enrollment.objects.count(),
            'pending_enrollments': Enrollment.objects.filter(status='pending').count(),
            'enrolled_students': Enrollment.objects.filter(status='enrolled').count(),
            'active_classes': Class.objects.filter(is_active=True).count(),
            'total_teachers': Teacher.objects.filter(is_active=True).count(),
            'total_enquiries': TeacherEnquiry.objects.count(),
            'recent_enrollments': Enrollment.objects.order_by('-created_at')[:5].values(
                'id', 'student_name', 'class_enrolled__name', 'status', 'created_at'
            ),
        }
        
        return Response(stats)
