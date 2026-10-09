from django.utils import timezone
from rest_framework import serializers

from .models import ResumeDocument, VeteranProfile


class ResumeDocumentSerializer(serializers.ModelSerializer):
    extracted_text_preview = serializers.SerializerMethodField()
    is_profile_source = serializers.SerializerMethodField()

    class Meta:
        model = ResumeDocument
        fields = ("id", "original_filename", "file_size", "parse_status", "extracted_text_preview", "is_profile_source", "uploaded_at")

    def get_extracted_text_preview(self, obj):
        return obj.extracted_text[:5000]

    def get_is_profile_source(self, obj):
        return self.context.get("profile_source_id") == obj.id


class VeteranProfileSerializer(serializers.ModelSerializer):
    completion_percent = serializers.IntegerField(read_only=True)

    class Meta:
        model = VeteranProfile
        fields = (
            "service_branch", "service_role", "service_start_date", "service_end_date",
            "current_location", "preferred_location", "career_interest", "responsibility_notes",
            "supervises_people", "team_size", "equipment_used", "maintains_records",
            "logistics_experience", "trains_personnel", "technical_maintenance",
            "communication_systems", "self_described_skills", "education_level",
            "education_details", "military_training", "certifications", "profile_confirmed",
            "profile_confirmed_at", "profile_completed", "profile_completed_at", "profile_source",
            "source_resume", "completion_percent", "updated_at",
        )
        read_only_fields = (
            "updated_at", "profile_confirmed", "profile_confirmed_at", "profile_completed",
            "profile_completed_at", "profile_source", "source_resume",
        )

    def validate(self, attrs):
        start = attrs.get("service_start_date", getattr(self.instance, "service_start_date", None))
        end = attrs.get("service_end_date", getattr(self.instance, "service_end_date", None))
        if start and end and end < start:
            raise serializers.ValidationError({"service_end_date": "Service end date must be after the start date."})
        if attrs.get("supervises_people") is False:
            attrs["team_size"] = None
        if attrs.get("team_size") is not None and attrs.get("supervises_people", getattr(self.instance, "supervises_people", None)) is False:
            raise serializers.ValidationError({"team_size": "Add a team size only when you supervised people."})
        return attrs

    def update(self, instance, validated_data):
        branch = validated_data.get("service_branch", instance.service_branch)
        career_interest = validated_data.get("career_interest", instance.career_interest)
        completed = bool(branch and career_interest)
        if completed != instance.profile_completed:
            validated_data["profile_completed"] = completed
            validated_data["profile_completed_at"] = timezone.now() if completed else None
        if any(getattr(instance, field) != value for field, value in validated_data.items()):
            instance.profile_confirmed = False
            instance.profile_confirmed_at = None
            instance.profile_source = ""
            instance.source_resume = None
        return super().update(instance, validated_data)
