from scouter_app.models import Usuario
from django.contrib.auth.hashers import make_password, check_password
import jwt
from datetime import datetime, timedelta
from django.conf import settings

def register(username, email, password):
    try:
        user = Usuario.objects.create(
            name=username,
            email=email,
            password=make_password(password)
        )
        return {"status": "ok", "message": "Usuario registrado", "id_usuario": user.id_usuario}
    except Exception as e:
        print(e)
        return {"status": "error", "message": str(e)}

def login(email, password):
    try:
        user = Usuario.objects.get(email=email)
        if check_password(password, user.password):

            # Crear payload con fecha de expiración
            payload = {
                "id_usuario": user.id_usuario,
                "email": user.email,
                "exp": datetime.utcnow() + timedelta(hours=3),
                "iat": datetime.utcnow()
            }

            # Generar token JWT
            token = jwt.encode(payload, settings.SECRET_KEY, algorithm="HS256")

            return {
                "status": "ok",
                "message": "Login exitoso",
                "token": token,
                "user": {
                    "id_usuario": user.id_usuario,
                    "name": user.name,
                    "email": user.email
                }
            }

        else:
            return {"status": "error", "message": "Contraseña incorrecta"}

    except Usuario.DoesNotExist:
        return {"status": "error", "message": "Usuario no encontrado"}


def verify_token(token):
    try:
        decoded = jwt.decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        return {"status": "ok", "data": decoded}
    except jwt.ExpiredSignatureError:
        return {"status": "expired", "message": "Token expirado"}
    except jwt.InvalidTokenError:
        return {"status": "invalid", "message": "Token inválido"}

def edit(id_usuario, new_data):
    try:
        user = Usuario.objects.get(id_usuario=id_usuario)
        for key, value in new_data.items():
            setattr(user, key, value)
        user.save()
        return {"status": "ok", "message": "Usuario actualizado"}
    except Usuario.DoesNotExist:
        return {"status": "error", "message": "Usuario no encontrado"}

def destroy(id_usuario):
    try:
        user = Usuario.objects.get(id_usuario=id_usuario)
        user.delete()
        return {"status": "ok", "message": "Usuario eliminado"}
    except Usuario.DoesNotExist:
        return {"status": "error", "message": "Usuario no encontrado"}

def view():
    return list(Usuario.objects.all().values("id_usuario", "name", "email"))
