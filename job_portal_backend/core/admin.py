from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, EmployerProfile, JobSeekerProfile, Job, Application

@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Role', {'fields': ('is_employer','is_jobseeker')}),
    )

admin.site.register(EmployerProfile)
admin.site.register(JobSeekerProfile)
admin.site.register(Job)
admin.site.register(Application)

