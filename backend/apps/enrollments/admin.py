from django.contrib import admin
from .models import Enrollment


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ['student_name', 'class_enrolled', 'subject', 'status', 'preferred_contact', 'created_at']
    list_filter = ['status', 'preferred_contact', 'created_at', 'class_enrolled']
    search_fields = ['student_name', 'student_email', 'parent_name', 'parent_email', 'subject']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['-created_at']
    raw_id_fields = ['class_enrolled']
