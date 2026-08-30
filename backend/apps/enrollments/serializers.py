from rest_framework import serializers
from .models import Enrollment
from apps.classes.serializers import ClassListSerializer


class EnrollmentSerializer(serializers.ModelSerializer):
    class_details = ClassListSerializer(source='class_enrolled', read_only=True)
    
    class Meta:
        model = Enrollment
        fields = [
            'id', 'student_name', 'student_email', 'student_phone',
            'parent_name', 'parent_email', 'class_enrolled', 'class_details',
            'subject', 'message', 'preferred_contact', 'status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']
    
    def validate_student_email(self, value):
        if not value:
            raise serializers.ValidationError("Student email is required.")
        return value.lower()
    
    def validate_parent_email(self, value):
        if not value:
            raise serializers.ValidationError("Parent email is required.")
        return value.lower()
    
    def validate_student_phone(self, value):
        if not value:
            raise serializers.ValidationError("Student phone is required.")
        # Basic phone validation
        cleaned = ''.join(filter(str.isdigit, value))
        if len(cleaned) < 10:
            raise serializers.ValidationError("Please provide a valid phone number.")
        return value
    
    def validate(self, data):
        # Check if class is full
        class_enrolled = data.get('class_enrolled')
        if class_enrolled and class_enrolled.is_full:
            raise serializers.ValidationError("This class is currently full. Please try another class or contact us.")
        return data


class EnrollmentListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for listing enrollments"""
    class_name = serializers.CharField(source='class_enrolled.name', read_only=True)
    
    class Meta:
        model = Enrollment
        fields = [
            'id', 'student_name', 'student_email', 'class_name',
            'subject', 'status', 'created_at'
        ]
