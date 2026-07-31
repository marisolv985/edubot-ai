from .models import User


class UserService:
    @staticmethod
    def get_users_by_role(role):
        return User.objects.filter(role=role, is_active=True)

    @staticmethod
    def get_teachers():
        return UserService.get_users_by_role('teacher')

    @staticmethod
    def get_peer_tutors():
        return UserService.get_users_by_role('peer_tutor')

    @staticmethod
    def get_students():
        return UserService.get_users_by_role('student')

    @staticmethod
    def get_admins():
        return UserService.get_users_by_role('admin')

    @staticmethod
    def deactivate_user(user):
        user.is_active = False
        user.save()
        return user

    @staticmethod
    def activate_user(user):
        user.is_active = True
        user.save()
        return user
