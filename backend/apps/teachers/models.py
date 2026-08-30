from django.db import models
import uuid


class Teacher(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    profile_image = models.CharField(max_length=500, blank=True, null=True)
    subject = models.CharField(max_length=200)
    qualification = models.CharField(max_length=500)
    experience = models.IntegerField(help_text="Years of experience")
    bio = models.TextField()
    email = models.EmailField()
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Teacher'
        verbose_name_plural = 'Teachers'

    def __str__(self):
        return f"{self.name} - {self.subject}"
