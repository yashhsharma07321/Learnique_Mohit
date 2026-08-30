from rest_framework import viewsets, permissions, filters, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.core.mail import send_mail
from django.conf import settings
from .models import Enrollment
from .serializers import EnrollmentSerializer, EnrollmentListSerializer


class IsAdminOrCreateOnly(permissions.BasePermission):
    """
    Custom permission to allow anyone to create enrollments,
    but only admins can view/edit them.
    """
    def has_permission(self, request, view):
        if request.method == 'POST':
            return True
        return request.user and request.user.is_staff


class EnrollmentViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Enrollment model.
    Create is public, other operations require admin auth.
    """
    queryset = Enrollment.objects.all().select_related('class_enrolled', 'class_enrolled__teacher')
    permission_classes = [IsAdminOrCreateOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['student_name', 'student_email', 'parent_name', 'subject']
    ordering_fields = ['created_at', 'status']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action == 'list':
            return EnrollmentListSerializer
        return EnrollmentSerializer
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by status
        status_filter = self.request.query_params.get('status', None)
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by class
        class_id = self.request.query_params.get('class', None)
        if class_id:
            queryset = queryset.filter(class_enrolled__id=class_id)
        
        return queryset
    
    def perform_create(self, serializer):
        enrollment = serializer.save()
        
        # Send notification email to admin
        self.send_enrollment_notification(enrollment)
    
    def send_enrollment_notification(self, enrollment):
        """Send email notification when new enrollment is created"""
        try:
            subject = f'New Enrollment: {enrollment.student_name} - {enrollment.class_enrolled.name}'
            
            message = f"""
New enrollment request received!

Student Information:
- Name: {enrollment.student_name}
- Email: {enrollment.student_email}
- Phone: {enrollment.student_phone}

Parent Information:
- Name: {enrollment.parent_name}
- Email: {enrollment.parent_email}

Class Details:
- Class: {enrollment.class_enrolled.name}
- Subject: {enrollment.subject}
- Teacher: {enrollment.class_enrolled.teacher.name if enrollment.class_enrolled.teacher else 'N/A'}

Preferred Contact Method: {enrollment.get_preferred_contact_display()}

Message: {enrollment.message if enrollment.message else 'No additional message'}

Please login to the admin dashboard to review and process this enrollment.
            """
            
            send_mail(
                subject,
                message,
                settings.DEFAULT_FROM_EMAIL,
                [settings.ADMIN_EMAIL],
                fail_silently=True,
            )
            
            # Send confirmation to student
            student_subject = 'Enrollment Request Received - Learnique'
            student_message = f"""
Dear {enrollment.student_name},

Thank you for your interest in enrolling in {enrollment.class_enrolled.name}!

We have received your enrollment request and our team will contact you shortly via {enrollment.get_preferred_contact_display().lower()}.

Class Details:
- Subject: {enrollment.subject}
- Teacher: {enrollment.class_enrolled.teacher.name if enrollment.class_enrolled.teacher else 'TBA'}
- Schedule: {enrollment.class_enrolled.schedule}
- Fees: ${enrollment.class_enrolled.fees}

If you have any questions, please don't hesitate to contact us.

Best regards,
The Learnique Team
            """
            
            send_mail(
                student_subject,
                student_message,
                settings.DEFAULT_FROM_EMAIL,
                [enrollment.student_email, enrollment.parent_email],
                fail_silently=True,
            )
        except Exception as e:
            # Log error but don't fail the enrollment
            print(f"Error sending enrollment email: {e}")
    
    @action(detail=True, methods=['patch'])
    def update_status(self, request, pk=None):
        """Update enrollment status"""
        enrollment = self.get_object()
        new_status = request.data.get('status')
        
        if new_status not in dict(Enrollment.STATUS_CHOICES):
            return Response(
                {'error': 'Invalid status'},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        enrollment.status = new_status
        enrollment.save()
        
        serializer = self.get_serializer(enrollment)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def stats(self, request):
        """Get enrollment statistics"""
        total = self.queryset.count()
        pending = self.queryset.filter(status='pending').count()
        contacted = self.queryset.filter(status='contacted').count()
        enrolled = self.queryset.filter(status='enrolled').count()
        rejected = self.queryset.filter(status='rejected').count()
        
        return Response({
            'total': total,
            'pending': pending,
            'contacted': contacted,
            'enrolled': enrolled,
            'rejected': rejected
        })
