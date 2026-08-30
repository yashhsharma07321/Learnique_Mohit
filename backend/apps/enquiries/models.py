from django.db import models
import uuid
from apps.teachers.models import Teacher


class TeacherEnquiry(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    teacher = models.ForeignKey(Teacher, on_delete=models.CASCADE, related_name='enquiries')
    subject = models.CharField(max_length=200)
    message = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Teacher Enquiry'
        verbose_name_plural = 'Teacher Enquiries'

    def __str__(self):
        return f"{self.name} - {self.teacher.name}"
