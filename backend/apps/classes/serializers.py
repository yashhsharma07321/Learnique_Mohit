from rest_framework import serializers
from .models import Class
from apps.teachers.serializers import TeacherListSerializer


class ClassSerializer(serializers.ModelSerializer):
    teacher_details = TeacherListSerializer(source='teacher', read_only=True)
    enrolled_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    
    class Meta:
        model = Class
        fields = [
            'id', 'name', 'subject', 'description', 'teacher', 'teacher_details',
            'grade_level', 'duration', 'schedule', 'fees', 'available_seats',
            'enrolled_count', 'is_full', 'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'enrolled_count', 'is_full']
    
    def validate_fees(self, value):
        if value < 0:
            raise serializers.ValidationError("Fees cannot be negative.")
        return value
    
    def validate_available_seats(self, value):
        if value < 1:
            raise serializers.ValidationError("Available seats must be at least 1.")
        if value > 100:
            raise serializers.ValidationError("Available seats seems too high.")
        return value


class ClassListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing classes"""
    teacher_name = serializers.CharField(source='teacher.name', read_only=True)
    enrolled_count = serializers.ReadOnlyField()
    is_full = serializers.ReadOnlyField()
    
    class Meta:
        model = Class
        fields = [
            'id', 'name', 'subject', 'teacher_name', 'grade_level',
            'duration', 'schedule', 'fees', 'available_seats',
            'enrolled_count', 'is_full'
        ]
