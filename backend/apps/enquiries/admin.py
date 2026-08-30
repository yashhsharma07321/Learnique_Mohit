from django.contrib import admin
from .models import TeacherEnquiry


@admin.register(TeacherEnquiry)
class TeacherEnquiryAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'teacher', 'subject', 'created_at']
    list_filter = ['created_at', 'teacher']
    search_fields = ['name', 'email', 'subject', 'message']
    readonly_fields = ['id', 'created_at']
    ordering = ['-created_at']
    raw_id_fields = ['teacher']
