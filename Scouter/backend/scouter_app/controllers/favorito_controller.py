from scouter_app.models import Usuario, Favorito
from django.utils import timezone
import datetime

def create_favorito(id_usuario, id_player, nombre, club, nacionalidad, posicion, fecha_nacimiento):
    try:
        usuario = Usuario.objects.get(id_usuario=id_usuario)

        favorito = Favorito.objects.create(
            id_usuario=usuario,
            id_player=id_player,
            nombre=nombre,
            club=club,
            nacionalidad=nacionalidad,
            posicion=posicion,
            fecha_nacimiento=fecha_nacimiento,

        )

        # Retornamos el JSON completo del jugador favorito
        return {
            "status": "ok",
            "message": "Favorito agregado",
            "favorito": {
                "id_favorito": favorito.id_favorito,
                "id_usuario": favorito.id_usuario.id_usuario,
                "id_player": favorito.id_player,
                "nombre": favorito.nombre,
                "club": favorito.club,
                "nacionalidad": favorito.nacionalidad,
                "posicion": favorito.posicion,
                "fecha_nacimiento": favorito.fecha_nacimiento,
                "created_at": favorito.created_at
            }
        }

    except Usuario.DoesNotExist:
        return {"status": "error", "message": "Usuario no encontrado"}
    except Exception as e:
        return {"status": "error", "message": str(e)}


def view_favoritos(id_usuario=None):
    try:
        if id_usuario:
            favoritos = Favorito.objects.filter(id_usuario=id_usuario)
        else:
            favoritos = Favorito.objects.all()

        data = [{
            "id_favorito": f.id_favorito,
            "id_usuario": f.id_usuario.id_usuario,
            "id_player": f.id_player,
            "nombre": f.nombre,
            "club": f.club,
            "nacionalidad": f.nacionalidad,
            "posicion": f.posicion,
            "fecha_nacimiento": f.fecha_nacimiento,
            "created_at": f.created_at
        } for f in favoritos]

        return {"status": "ok", "favoritos": data}

    except Exception as e:
        return {"status": "error", "message": str(e)}


def edit_favorito(id_favorito, new_data):
    try:
        favorito = Favorito.objects.get(id_favorito=id_favorito)

        # Solo actualizamos campos válidos
        valid_fields = ["id_player", "nombre", "club", "nacionalidad",
                        "posicion", "fecha_nacimiento"]

        for key, value in new_data.items():
            if key in valid_fields:
                setattr(favorito, key, value)

        favorito.save()

        return {"status": "ok", "message": "Favorito actualizado"}

    except Favorito.DoesNotExist:
        return {"status": "error", "message": "Favorito no encontrado"}
    except Exception as e:
        return {"status": "error", "message": str(e)}


def delete_favorito(id_favorito):
    try:
        favorito = Favorito.objects.get(id_favorito=id_favorito)
        favorito.delete()
        return {"status": "ok", "message": "Favorito eliminado"}
    except Favorito.DoesNotExist:
        return {"status": "error", "message": "Favorito no encontrado"}
    except Exception as e:
        return {"status": "error", "message": str(e)}

