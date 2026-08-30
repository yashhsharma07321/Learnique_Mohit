from django.db import models
import uuid
from apps.teachers.models import Teacher


class Class(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    subject = models.CharField(max_length=200)
    description = models.TextField()
    teacher = models.ForeignKey(Teacher, on_delete=models.SET_NULL, null=True, related_name='classes')
    grade_level = models.CharField(max_length=50, help_text="e.g., Grade 9-10, High School, etc.")
    duration = models.CharField(max_length=100, help_text="e.g., 3 months, 6 weeks, etc.")
    schedule = models.CharField(max_length=200, help_text="e.g., Mon/Wed/Fri 4-5 PM")
    fees = models.DecimalField(max_digits=10, decimal_places=2)
    available_seats = models.IntegerField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Class'
        verbose_name_plural = 'Classes'

    def __str__(self):
        return f"{self.name} - {self.subject}"
    
    @property
    def enrolled_count(self):
        return self.enrollments.filter(status='enrolled').count()
    
    @property
    def is_full(self):
        return self.enrolled_count >= self.available_seats
