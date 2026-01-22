from django.shortcuts import render
from .controllers.league_controller import get_leagues,get_last_league_seasons
from .controllers.player_controller import get_player, get_player_stats
from .controllers.club_controller import get_season_clubs, get_club_info     

from rest_framework.response import Response
from urllib.parse import unquote
from django.http import JsonResponse
from rest_framework.decorators import api_view
from scouter_app.controllers.user_controller import login, register, verify_token
from scouter_app.controllers.favorito_controller import create_favorito,edit_favorito,delete_favorito,view_favoritos

@api_view(['GET'])
def leagues (request): 

    data  = get_leagues()
    return Response(data)

@api_view(['GET'])
def league_clubs(request, id_league):

    id_league = unquote(id_league)
    ##PARSEAR EL ID
    id_league = id_league.split(":")[2] 

    # Obtener la última temporada de la liga    
    last_season = get_last_league_seasons(id_league)    

    # Obtener los clubes de la última temporada
    data = get_season_clubs(last_season['id'])

    return Response(data)

@api_view(['GET'])
def club_player(request, id_club):

    id_club = id_club.split(":")[2]
    
    club_players = get_club_info(id_club)

    return Response(club_players)


@api_view(['GET'])
def player_info(request, id_player):
    id_player = id_player.split(":")[2]
    player_info = get_player(id_player)
    player_stats = get_player_stats(id_player)
    
    # Tomamos solo la parte "statistics" de cada partido
    stats_only = [match.get("statistics", {}) for match in player_stats]

    # Unimos info + estadísticas
    combined = {
        "info": player_info,
        "statistics": stats_only
    }

    return Response(combined)


@api_view(['POST'])
def login_view(request):
    email = request.data.get('email')
    password = request.data.get('password')
    result = login(email, password)
    return JsonResponse(result, status=200 if result["status"] == "ok" else 400)

@api_view(['POST'])
def register_view(request):
    username = request.data.get('username')
    email = request.data.get('email')
    password = request.data.get('password')
    result = register(username, email, password)
    return JsonResponse(result, status=200 if result["status"] == "ok" else 400)

@api_view(['GET'])
def protected_view(request):
    token = request.headers.get('Authorization', '').replace('Bearer ', '')
    result = verify_token(token)
    if result["status"] == "ok":
        return JsonResponse({"message": "Acceso permitido", "user_data": result["data"]})
    else:
        return JsonResponse(result, status=401)


 
##Views de favoritos

# Crear Favorito
@api_view(['POST'])
def create_favorito_view(request):
    data = request.data

    result = create_favorito(
        id_usuario=data.get("id_usuario"),
        id_player=data.get("id_player"),
        nombre=data.get("nombre"),
        club=data.get("club"),
        nacionalidad=data.get("nacionalidad"),
        posicion=data.get("posicion"),
        fecha_nacimiento=data.get("fecha_nacimiento")
    )

    return JsonResponse(result, status=200 if result["status"] == "ok" else 400)


# Listar Favoritos (opcional: ?id_usuario=1)
@api_view(['GET'])
def list_favoritos_view(request):
    id_usuario = request.GET.get("id_usuario", None)

    result = view_favoritos(id_usuario=id_usuario)

    return JsonResponse(result, status=200 if result["status"] == "ok" else 400)


# Editar Favorito
@api_view(['PUT'])
def edit_favorito_view(request, id_favorito):
    data = request.data
    result = edit_favorito(id_favorito, data)

    return JsonResponse(result, status=200 if result["status"] == "ok" else 400)


# Eliminar Favorito
@api_view(['DELETE'])
def delete_favorito_view(request, id_favorito):
    result = delete_favorito(id_favorito)

    return JsonResponse(result, status=200 if result["status"] == "ok" else 400)


    

