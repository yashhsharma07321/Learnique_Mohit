from rest_framework import serializers
from .models import Teacher


class TeacherSerializer(serializers.ModelSerializer):
    """
    Full teacher serializer - includes email for admin use only.
    Use TeacherPublicSerializer for public endpoints.
    """
    class_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Teacher
        fields = [
            'id', 'name', 'profile_image', 'subject', 'qualification',
            'experience', 'bio', 'email', 'is_active', 
            'created_at', 'updated_at', 'class_count'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def get_class_count(self, obj):
        return obj.classes.filter(is_active=True).count()
    
    def validate_experience(self, value):
        if value < 0:
            raise serializers.ValidationError("Experience cannot be negative.")
        if value > 70:
            raise serializers.ValidationError("Experience seems too high. Please verify.")
        return value
    
    def validate_email(self, value):
        if not value:
            raise serializers.ValidationError("Email is required.")
        return value.lower()


class TeacherPublicSerializer(serializers.ModelSerializer):
    """
    Public teacher serializer - NEVER exposes email addresses.
    Used for public listing and detail views.
    """
    class_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Teacher
        fields = [
            'id', 'name', 'profile_image', 'subject', 'qualification',
            'experience', 'bio', 'is_active', 'class_count'
        ]
        # Explicitly exclude email
    
    def get_class_count(self, obj):
        return obj.classes.filter(is_active=True).count()


class TeacherListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing teachers - NO EMAIL"""
    class_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Teacher
        fields = ['id', 'name', 'profile_image', 'subject', 'qualification', 'experience', 'class_count']
    
    def get_class_count(self, obj):
        return obj.classes.filter(is_active=True).count()
