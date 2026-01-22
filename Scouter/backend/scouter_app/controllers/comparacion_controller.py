from scouter_app.models import Comparacion
from django.utils import timezone

def create(id_usuario, id_player1, id_player2):
    """
    Crea una nueva comparación entre dos jugadores para un usuario.
    """
    try:
        comparacion = Comparacion.objects.create(
            id_usuario_id=id_usuario,  #uso _id porque es foreign key
            id_player1=id_player1,
            id_player2=id_player2,
            created_at=timezone.now()
        )
        return {"status": "ok", "message": "Comparación creada", "id_comparacion": comparacion.id_comparacion}
    except Exception as e:
        return {"status": "error", "message": str(e)}

    
def view():
    """
    Muestra todas las comparaciones.
    """
    return list(Comparacion.objects.all().values(
        "id_comparacion", "id_usuario", "id_player1", "id_player2", "created_at"
    ))


def edit(id_comparacion, new_data):
    """
    Edita los datos de una comparación existente.
    """
    try:
        comparacion = Comparacion.objects.get(id_comparacion=id_comparacion)
        for key, value in new_data.items():
            setattr(Comparacion, key, value)
        comparacion.save()
        return {"status": "ok", "message": "Comparación actualizada"}
    except(comparacion.DoesNotExist):
        return {"status": "error", "message": "Comparación no encontrada"}
    

def destroy(id_comparacion):
    """
    Elimina una comparación por su ID.
    """
    try:
        comparacion = Comparacion.objects.get(id_comparacion=id_comparacion)
        comparacion.delete()
        return {"status": "ok", "message": "Comparación eliminada"}
    except comparacion.DoesNotExist:
        return {"status": "error", "message": "Comparación no encontrada"}

