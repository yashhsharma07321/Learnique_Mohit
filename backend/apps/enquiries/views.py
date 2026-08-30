from rest_framework import viewsets, permissions, filters, status
from rest_framework.response import Response
from django.core.mail import send_mail
from django.conf import settings
from .models import TeacherEnquiry
from .serializers import TeacherEnquirySerializer


class IsAdminOrCreateOnly(permissions.BasePermission):
    """
    Custom permission to allow anyone to create enquiries,
    but only admins can view them.
    """
    def has_permission(self, request, view):
        if request.method == 'POST':
            return True
        return request.user and request.user.is_staff


class TeacherEnquiryViewSet(viewsets.ModelViewSet):
    """
    ViewSet for TeacherEnquiry model.
    Create is public, other operations require admin auth.
    """
    queryset = TeacherEnquiry.objects.all().select_related('teacher')
    serializer_class = TeacherEnquirySerializer
    permission_classes = [IsAdminOrCreateOnly]
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['name', 'email', 'subject', 'message']
    ordering_fields = ['created_at']
    ordering = ['-created_at']
    http_method_names = ['get', 'post', 'head', 'options']  # Only allow GET and POST
    
    def get_queryset(self):
        queryset = super().get_queryset()
        
        # Filter by teacher
        teacher_id = self.request.query_params.get('teacher', None)
        if teacher_id:
            queryset = queryset.filter(teacher__id=teacher_id)
        
        return queryset
    
    def perform_create(self, serializer):
        enquiry = serializer.save()
        
        # Send notification emails
        self.send_enquiry_notification(enquiry)
    
    def send_enquiry_notification(self, enquiry):
        """Send email notification when new enquiry is created"""
        try:
            # Email to teacher
            teacher_subject = f'New Enquiry from {enquiry.name}'
            teacher_message = f"""
Dear {enquiry.teacher.name},

You have received a new enquiry through Learnique!

From: {enquiry.name}
Email: {enquiry.email}
Phone: {enquiry.phone}
Subject: {enquiry.subject}

Message:
{enquiry.message}

Please respond to the enquirer at your earliest convenience.

Best regards,
The Learnique Team
            """
            
            send_mail(
                teacher_subject,
                teacher_message,
                settings.DEFAULT_FROM_EMAIL,
                [enquiry.teacher.email],
                fail_silently=True,
            )
            
            # Email to admin
            admin_subject = f'New Teacher Enquiry - {enquiry.teacher.name}'
            admin_message = f"""
New enquiry received for teacher {enquiry.teacher.name}

Enquirer Details:
- Name: {enquiry.name}
- Email: {enquiry.email}
- Phone: {enquiry.phone}

Subject: {enquiry.subject}

Message: {enquiry.message}
            """
            
            send_mail(
                admin_subject,
                admin_message,
                settings.DEFAULT_FROM_EMAIL,
                [settings.ADMIN_EMAIL],
                fail_silently=True,
            )
            
            # Confirmation to enquirer
            confirm_subject = 'Your Enquiry Has Been Received - Learnique'
            confirm_message = f"""
Dear {enquiry.name},

Thank you for your enquiry about {enquiry.teacher.name}'s classes!

We have forwarded your message to the teacher, and they will get back to you shortly.

Your Enquiry:
Subject: {enquiry.subject}
Message: {enquiry.message}

If you don't hear back within 2 business days, please feel free to contact us directly.

Best regards,
The Learnique Team
            """
            
            send_mail(
                confirm_subject,
                confirm_message,
                settings.DEFAULT_FROM_EMAIL,
                [enquiry.email],
                fail_silently=True,
            )
        except Exception as e:
            print(f"Error sending enquiry email: {e}")
