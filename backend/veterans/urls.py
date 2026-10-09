from django.urls import path

from .views import (
    ConfirmCareerProfileView,
    ResumeCollectionView,
    ResumeDetailView,
    VeteranProfileView,
)

urlpatterns = [
    path("profile/", VeteranProfileView.as_view(), name="veteran-profile"),
    path("profile/confirm/", ConfirmCareerProfileView.as_view(), name="veteran-profile-confirm"),
    path("resumes/", ResumeCollectionView.as_view(), name="veteran-resumes"),
    path("resumes/<uuid:document_id>/", ResumeDetailView.as_view(), name="veteran-resume-detail"),
]
