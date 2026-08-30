from django.contrib import admin
from .models import Class


@admin.register(Class)
class ClassAdmin(admin.ModelAdmin):
    list_display = ['name', 'subject', 'teacher', 'grade_level', 'fees', 'available_seats', 'is_active', 'created_at']
    list_filter = ['is_active', 'subject', 'grade_level', 'created_at', 'teacher']
    search_fields = ['name', 'subject', 'description']
    readonly_fields = ['id', 'created_at', 'updated_at']
    ordering = ['-created_at']
    raw_id_fields = ['teacher']
