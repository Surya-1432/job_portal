from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import EmployerProfile, JobSeekerProfile, Job, Application

User = get_user_model()


# ---------------------------
# USER SERIALIZER
# ---------------------------
class UserSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'is_employer', 'is_jobseeker', 'role']

    def get_role(self, obj):
        if obj.is_employer:
            return "employer"
        if obj.is_jobseeker:
            return "jobseeker"
        return "user"


# ---------------------------
# EMPLOYER PROFILE
# ---------------------------
class EmployerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = EmployerProfile
        fields = ['id', 'user', 'company_name', 'website', 'about']


# ---------------------------
# JOB SEEKER PROFILE
# ---------------------------
class JobSeekerProfileSerializer(serializers.ModelSerializer):
    user = UserSerializer(read_only=True)

    class Meta:
        model = JobSeekerProfile
        fields = ['id', 'user', 'skills', 'resume']


# ---------------------------
# EMPLOYER REGISTRATION
# ---------------------------
class EmployerRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    company_name = serializers.CharField(write_only=True)
    website = serializers.CharField(write_only=True,required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'company_name', 'website']
        extra_kwargs = {'password': {'write_only': True}}
        
    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered")
        return value

    def create(self, validated_data):
        company_name = validated_data.pop('company_name')
        website = validated_data.pop('website', '')
        password = validated_data.pop('password')

        user = User.objects.create(
            username=validated_data.get('username'),
            email=validated_data.get('email'),
            is_employer=True
        )
        user.set_password(password)
        user.save()

        EmployerProfile.objects.create(user=user, company_name=company_name, website=website)
        return user


# ---------------------------
# JOB SEEKER REGISTRATION
# ---------------------------
class JobSeekerRegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    resume = serializers.FileField(required=False, allow_null=True, write_only=True)

    class Meta:
        model = User
        fields = ['username', 'email', 'password', 'resume']

    def validate_username(self, value):
        if User.objects.filter(username=value).exists():
            raise serializers.ValidationError("Username already exists")
        return value

    def validate_email(self, value):
        if value and User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered")
        return value

    def create(self, validated_data):
        resume = validated_data.pop('resume', None)
        user = User.objects.create(
            username=validated_data['username'],
            email=validated_data['email'],
            is_jobseeker=True
        )
        user.set_password(validated_data['password'])
        user.save()

        JobSeekerProfile.objects.create(user=user, resume=resume)
        return user


# ---------------------------
# JOB SERIALIZER (FIXED)
# ---------------------------
class JobSerializer(serializers.ModelSerializer):
    employer = EmployerProfileSerializer(read_only=True)
    employer_id = serializers.PrimaryKeyRelatedField(
        queryset=EmployerProfile.objects.all(),
        write_only=True,
        required=False
    )
    company_name = serializers.SerializerMethodField()

    class Meta:
        model = Job
        fields = [
            'id', 'employer', 'employer_id', 'title', 'description',
            'location', 'job_type', 'requirements', 'created_at',
            'deadline', 'is_filled', 'company_name'
        ]

    def get_company_name(self, obj):
        return obj.employer.company_name or obj.employer.user.username

    def create(self, validated_data):
        """Attach employer automatically from request"""
        user = self.context['request'].user
        try:
            employer_profile = user.employer_profile
        except EmployerProfile.DoesNotExist:
            raise serializers.ValidationError("Only employers can post jobs.")

        validated_data.pop('employer_id', None)
        return Job.objects.create(employer=employer_profile, **validated_data)


# ---------------------------
# APPLICATION SERIALIZER
# ---------------------------
class ApplicationSerializer(serializers.ModelSerializer):
    job = JobSerializer(read_only=True)
    job_id = serializers.PrimaryKeyRelatedField(
        source='job',
        queryset=Job.objects.all(),
        write_only=True
    )
    applicant = JobSeekerProfileSerializer(read_only=True)

    class Meta:
        model = Application
        fields = [
            'id', 'job', 'job_id', 'applicant', 'cover_letter',
            'applied_at', 'status'
        ]
        read_only_fields = ['applied_at']

    def create(self, validated_data):
        job = validated_data.pop('job')
        request = self.context.get('request')

        if not request or not request.user.is_authenticated:
            raise serializers.ValidationError("Authentication required.")

        try:
            applicant_profile = JobSeekerProfile.objects.get(user=request.user)
        except JobSeekerProfile.DoesNotExist:
            raise serializers.ValidationError("Applicant profile not found.")

        if Application.objects.filter(job=job, applicant=applicant_profile).exists():
            raise serializers.ValidationError("You have already applied for this job.")

        return Application.objects.create(job=job, applicant=applicant_profile, **validated_data)
