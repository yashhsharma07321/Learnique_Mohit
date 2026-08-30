from django.contrib import admin
from .models import Teacher


@admin.register(Teacher)
class TeacherAdmin(admin.ModelAdmin):
    list_display = ['name', 'subject', 'experience', 'email', 'is_active', 'created_at']
    list_filter = ['is_active', 'subject', 'created_at']
    search_fields = ['name', 'subject', 'email']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['-created_at']
