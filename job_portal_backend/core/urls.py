from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import (
    EmployerRegisterView, 
    JobSeekerRegisterView, 
    CurrentUserView, 
    JobViewSet, 
    ApplicationViewSet,
    LoginView,
    JobCreateView,
    ApplyJobView,
)

router = DefaultRouter()
router.register(r'jobs', JobViewSet, basename='job')
router.register(r'applications', ApplicationViewSet, basename='application')

urlpatterns = [
    # 🔐 Authentication Routes
    path('register/employer/', EmployerRegisterView.as_view(), name='register-employer'),
    path('register/jobseeker/', JobSeekerRegisterView.as_view(), name='register-jobseeker'),
    path('login/', LoginView.as_view(), name='login'),
    path('users/me/', CurrentUserView.as_view(), name='current-user'),

    # 💼 Job Management
    path('', include(router.urls)),  # keep router include before custom job paths
    path('jobs/create/', JobCreateView.as_view(), name='create-job'),
    path('jobs/<int:job_id>/apply/', ApplyJobView.as_view(), name='apply-job'),

    path('login/', LoginView.as_view(), name='login'),

]
