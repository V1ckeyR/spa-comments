import requests

import bleach
from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from django.core.validators import RegexValidator

from .models import Comment, Attachment, Reaction, User


class UserSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        validators=[RegexValidator(
            regex=r'^[a-zA-Z0-9_]+$',
            message='Username can only contain alphanumeric characters.')
        ])

    class Meta:
        model = User
        exclude = ['created_at', 'updated_at']
        extra_kwargs = {
            'email': {'validators': []},
        }


class CommentSerializer(serializers.ModelSerializer):
    user = UserSerializer()
    captcha_token = serializers.CharField(write_only=True)

    def create(self, validated_data):
        validated_data.pop('captcha_token', None)
        user_data = validated_data.pop('user')
        user, _ = User.objects.get_or_create(**user_data)
        validated_data['user'] = user
        return super().create(validated_data)

    def validate_content(self, value):
        allowed_tags = ['a', 'code', 'i', 'strong']
        cleaned_value = bleach.clean(value, tags=allowed_tags, strip=True).strip()
        if not cleaned_value:
            raise serializers.ValidationError('Comment content cannot be empty')

        return  cleaned_value

    def validate_captcha_token(self, value):
        response = requests.post('https://www.google.com/recaptcha/api/siteverify', data={'secret': settings.SECRET_GOOGLE_KEY, 'response': value})
        results = response.json()
        if response.ok and results.get('success'):  # TODO: check the results.get('hostname') once actual hostname set up
            return value

        raise serializers.ValidationError('Invalid captcha token.')

    class Meta:
        model = Comment
        exclude = ['created_at', 'updated_at']


class AttachmentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Attachment
        exclude = ['created_at', 'updated_at']


class ReactionSerializer(serializers.ModelSerializer):
    class Meta:
        model = Reaction
        fields = '__all__'
        read_only_fields = ['user']


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])
    password2 = serializers.CharField(write_only=True, required=True)
    
    class Meta:
        model = User
        fields = ('username', 'email', 'password', 'password2')

    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Passwords do not match"})
        return attrs

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
        )
