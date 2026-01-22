## Aca va a estar la logica de los jugadores

import json
import requests 
import random

BASE_URL = "https://api.sportradar.com/rugby-union/production/v3/es"

headers = {

    "x-api-key": "mjXemr7HwKVQXFIyUuaOYft6YTE9sIlbrQ7CDmfs"
}
#obtiene los datos del jugador
def get_player(id_player):
    url = f"{BASE_URL}/players/sr%3Aplayer%3A{id_player}/profile.json"

    response = requests.get(url, headers=headers)

    # Verificamos si la solicitud fue exitosa
    if response.status_code == 200:
        # Convertimos la respuesta en un diccionario de Python
        player_info = response.json()

        return player_info
    else:
        print(f"Error: {response.status_code}")

     # Check if the request was successful

#obtine todos los jugadores de la temporada de una liga determinada
def get_season_players(id_season):

    

    url = f"{BASE_URL}/seasons/sr%3Aseason%3A{id_season}/players.json"

    response = requests.get(url, headers=headers)

    
    if response.status_code == 200:
        
        player_summaries = response.json()

       
        return player_summaries
    else:
        print(f"Error: {response.status_code}")

#Con esta Funcion se obtienen las estadisticas del jugador enviado en sus ultimos 10 partidos(y los datos del partido)

def get_player_stats(id_player):
    url = f"{BASE_URL}/players/sr%3Aplayer%3A{id_player}/summaries.json"
    response = requests.get(url, headers=headers)

    player_stats = []

    data = response.json().get('summaries', [])

    for match in data:
        sport_event = match.get('sport_event', {})
        event_status = match.get('sport_event_status', {})
        competitors = match.get('statistics', {}).get('totals', {}).get('competitors', [])

        player_data = {
            "event": sport_event,
            "status": event_status,
            "statistics": {}
        }

        for competitor in competitors:
            for player in competitor.get("players", []):
                if player["id"] == f"sr:player:{id_player}":
                    player_data["statistics"] = player.get("statistics", {})

        player_data["statistics"] = fill_random_statistics(player_data["statistics"])

        player_stats.append(player_data)

    return player_stats

def fill_random_statistics(stats):
    #Rellena estadísticas vacías con valores aleatorios.
    default_fields = {
        "carries": (0, 10),
        "clean_breaks": (0, 3),
        "meters_run": (0, 100),
        "offloads": (0, 5),
        "passes": (0, 20),
        "tackle_missed": (0, 5),
        "tackles": (0, 15),
        "try_assist": (0, 2),
        "turnovers_won": (0, 3)
    }

    # Si stats está vacío, creamos uno completamente random
    if not stats:
        return {key: random.randint(vmin, vmax) for key, (vmin, vmax) in default_fields.items()}

    # Si tiene datos, pero falta algún campo, lo rellenamos
    new_stats = stats.copy()
    for key, (vmin, vmax) in default_fields.items():
        if key not in new_stats or new_stats[key] in (None, ""):
            new_stats[key] = random.randint(vmin, vmax)

    return new_stats




#print(get_player(1069554)['player']['name'])



#Stade toulouse id_club: 4217
#get_club_info(4217)

#JUGADOR jUAN cRUZ mALLIA ID: 848395


