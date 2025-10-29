# core/views.py
from rest_framework import generics, permissions, viewsets, status
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser
from django.contrib.auth import get_user_model, authenticate
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework_simplejwt.tokens import RefreshToken
import traceback

from core.models import (
    EmployerProfile,
    JobSeekerProfile,
    Job,
    Application
)
from core.serializers import (
    EmployerRegisterSerializer,
    JobSeekerRegisterSerializer,
    UserSerializer,
    EmployerProfileSerializer,
    JobSeekerProfileSerializer,
    JobSerializer,
    ApplicationSerializer
)

User = get_user_model()

# ---------------------------
# Registration Views
# ---------------------------

class EmployerRegisterView(generics.CreateAPIView):
    serializer_class = EmployerRegisterSerializer
    permission_classes = [AllowAny]
    
    def create(self, request, *args, **kwargs):
        try:
            print("=" * 60)
            print("🏢 EMPLOYER REGISTRATION")
            print("Data:", dict(request.data))
            print("=" * 60)
            
            serializer = self.get_serializer(data=request.data)
            
            if not serializer.is_valid():
                print("❌ Validation errors:", serializer.errors)
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
            self.perform_create(serializer)
            print("✅ Employer created successfully!")
            print("=" * 60)
            
            return Response(
                {"message": "Registration successful!", "user": serializer.data},
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            print("❌ Exception:", str(e))
            traceback.print_exc()
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class JobSeekerRegisterView(generics.CreateAPIView):
    serializer_class = JobSeekerRegisterSerializer
    permission_classes = [AllowAny]
    parser_classes = [MultiPartParser, FormParser]
    
    def create(self, request, *args, **kwargs):
        try:
            print("=" * 60)
            print("🔥 JOB SEEKER REGISTRATION")
            print("Data:", dict(request.data))
            print("Files:", dict(request.FILES))
            print("=" * 60)
            
            serializer = self.get_serializer(data=request.data)
            
            if not serializer.is_valid():
                print("❌ Validation errors:", serializer.errors)
                return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
            
            self.perform_create(serializer)
            print("✅ Job seeker created successfully!")
            print("=" * 60)
            
            return Response(
                {"message": "Registration successful!", "user": serializer.data},
                status=status.HTTP_201_CREATED
            )
        except Exception as e:
            print("❌ Exception:", str(e))
            traceback.print_exc()
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ---------------------------
# Login View
# ---------------------------

class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username")
        password = request.data.get("password")
        
        print("=" * 60)
        print(f"🔐 LOGIN ATTEMPT: {username}")
        print("=" * 60)
        
        user = authenticate(request, username=username, password=password)

        if user is None:
            print("❌ Authentication failed")
            return Response(
                {"error": "Invalid username or password"}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        refresh = RefreshToken.for_user(user)
        user_data = UserSerializer(user).data
        
        print(f"✅ Login successful - Role: {user_data.get('role')}")
        print("=" * 60)

        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": user_data
        }, status=status.HTTP_200_OK)


# ---------------------------
# Current User View
# ---------------------------

class CurrentUserView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        serializer = UserSerializer(request.user)
        return Response(serializer.data)


# ---------------------------
# Profile Views
# ---------------------------

class EmployerProfileView(generics.RetrieveUpdateAPIView):
    queryset = EmployerProfile.objects.all()
    serializer_class = EmployerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user.employer_profile


class JobSeekerProfileView(generics.RetrieveUpdateAPIView):
    queryset = JobSeekerProfile.objects.all()
    serializer_class = JobSeekerProfileSerializer
    permission_classes = [IsAuthenticated]

    def get_object(self):
        return self.request.user.seeker_profile


# ---------------------------
# Job ViewSet
# ---------------------------

class JobViewSet(viewsets.ModelViewSet):
    queryset = Job.objects.all().order_by('-created_at')
    serializer_class = JobSerializer
    filter_backends = []

    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [IsAuthenticated()]
        return [AllowAny()]

    def perform_create(self, serializer):
        # ✅ FIXED: Let serializer handle assigning employer
        serializer.save()



# ---------------------------
# Application ViewSet
# ---------------------------

class ApplicationViewSet(viewsets.ModelViewSet):
    queryset = Application.objects.all().order_by('-applied_at')
    serializer_class = ApplicationSerializer
    # FIXED: Don't specify filter_backends here
    filter_backends = []  # Empty list to override settings
    
    def get_permissions(self):
        return [IsAuthenticated()]
    
    def get_queryset(self):
        user = self.request.user
        
        try:
            if user.is_employer:
                # Employer: show applications for their jobs
                return Application.objects.filter(
                    job__employer__user=user
                ).order_by('-applied_at')
            elif user.is_jobseeker:
                # Job seeker: show their applications
                return Application.objects.filter(
                    applicant__user=user
                ).order_by('-applied_at')
            else:
                return Application.objects.none()
        except Exception as e:
            print("❌ Error in get_queryset:", str(e))
            traceback.print_exc()
            return Application.objects.none()
    
    def perform_create(self, serializer):
        user = self.request.user
        
        if not user.is_jobseeker:
            raise PermissionError("Only job seekers can apply for jobs.")
        
        try:
            seeker_profile = user.seeker_profile
        except JobSeekerProfile.DoesNotExist:
            raise PermissionError("Job seeker profile not found.")
        
        serializer.save(applicant=seeker_profile)
        
        
    class ApplicationViewSet(viewsets.ModelViewSet):
    # ... other code ...
    
     def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response(serializer.data)
    
    def partial_update(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)    
    
    def list(self, request, *args, **kwargs):
        try:
            return super().list(request, *args, **kwargs)
        except Exception as e:
            print("❌ Error in ApplicationViewSet.list:", str(e))
            traceback.print_exc()
            return Response({"error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# ---------------------------
# Individual Job Views (Legacy - can be removed if using ViewSet)
# ---------------------------

class JobListView(generics.ListAPIView):
    queryset = Job.objects.all().order_by('-created_at')
    serializer_class = JobSerializer
    permission_classes = [AllowAny]
    filter_backends = []


class JobDetailView(generics.RetrieveAPIView):
    queryset = Job.objects.all()
    serializer_class = JobSerializer
    permission_classes = [AllowAny]
    filter_backends = []


class JobCreateView(generics.CreateAPIView):
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]

    def perform_create(self, serializer):
        if not self.request.user.is_employer:
            raise PermissionError("Only employers can post jobs.")
        # ✅ FIXED: No need to manually assign employer, serializer handles it
        serializer.save()




# ---------------------------
# Individual Application Views (Legacy)
# ---------------------------

class ApplicationCreateView(generics.CreateAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = []

    def perform_create(self, serializer):
        if not self.request.user.is_jobseeker:
            raise PermissionError("Only job seekers can apply for jobs.")
        
        try:
            seeker_profile = self.request.user.seeker_profile
        except JobSeekerProfile.DoesNotExist:
            raise PermissionError("Job seeker profile not found.")
        
        serializer.save(applicant=seeker_profile)


class ApplicationListView(generics.ListAPIView):
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = []

    def get_queryset(self):
        user = self.request.user
        if user.is_employer:
            return Application.objects.filter(job__employer__user=user)
        elif user.is_jobseeker:
            return Application.objects.filter(applicant__user=user)
        return Application.objects.none()


class ApplicationDetailView(generics.RetrieveUpdateAPIView):
    queryset = Application.objects.all()
    serializer_class = ApplicationSerializer
    permission_classes = [IsAuthenticated]
    filter_backends = []

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        user = request.user

        if user.is_employer and instance.job.employer.user == user:
            serializer = self.get_serializer(instance, data=request.data, partial=True)
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)
        
        return Response(
            {"detail": "Not authorized to update this application."}, 
            status=status.HTTP_403_FORBIDDEN
        )


# ---------------------------
# Apply to Job View
# ---------------------------

class ApplyJobView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, job_id):
        try:
            job = Job.objects.get(pk=job_id)
        except Job.DoesNotExist:
            return Response({"error": "Job not found."}, status=status.HTTP_404_NOT_FOUND)

        try:
            seeker_profile = request.user.seeker_profile
        except JobSeekerProfile.DoesNotExist:
            return Response(
                {"error": "JobSeeker profile not found."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Prevent duplicate application
        if Application.objects.filter(job=job, applicant=seeker_profile).exists():
            return Response(
                {"error": "You have already applied for this job."}, 
                status=status.HTTP_400_BAD_REQUEST
            )

        # Create application
        application = Application.objects.create(
            job=job,
            applicant=seeker_profile,
            cover_letter=request.data.get("cover_letter", "")
        )

        return Response({
            "message": "Application submitted successfully!",
            "application_id": application.id,
            "job_title": job.title
        }, status=status.HTTP_201_CREATED)