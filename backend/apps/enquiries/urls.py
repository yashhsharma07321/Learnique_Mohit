from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TeacherEnquiryViewSet

router = DefaultRouter()
router.register(r'', TeacherEnquiryViewSet, basename='enquiry')

urlpatterns = [
    path('', include(router.urls)),
]
