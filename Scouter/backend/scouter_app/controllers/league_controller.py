## Aca va a estar la logica de las ligas 

import requests
import json
from datetime import datetime

#datos de la api
BASE_URL = "https://api.sportradar.com/rugby-union/production/v3/es"

headers = {

    "x-api-key": "mjXemr7HwKVQXFIyUuaOYft6YTE9sIlbrQ7CDmfs"
}


def get_leagues():
    url = f"{BASE_URL}/competitions.json"
    response = requests.get(url, headers=headers)

   
    data = response.json()
    
        
    return data

#Devuelve la ultima temporada de una liga (pasar id de la liga)
def get_last_league_seasons(id_league):

    
    url = f"{BASE_URL}/competitions/sr%3Acompetition%3A{id_league}/seasons.json"


    response = requests.get(url, headers=headers)
    
    data = response.json()

    seasons = data["seasons"]

    ##Busca la temporada mas reciente
    latest = max(seasons, key=lambda s: datetime.strptime(s["start_date"], "%Y-%m-%d"))

    return latest

def get_all_last_league_seasons():
    
    leagues = get_leagues()  # obtiene todas las ligas

    all_seasons = []  # lista (no string)

    for league in leagues:  # si get_leagues devuelve directamente la lista
        id_league = league["id"].split(":")[-1]

        latest_season = get_last_league_seasons(id_league)

        if latest_season:
            all_seasons.append({
                "league_name": league["name"],
                "season": latest_season
            })

    return all_seasons

    

#Devuelve la informacion de una liga (pasar id de la liga)
def get_league_info(id_league): 

    url = f"{BASE_URL}/competitions/sr%3Acompetition%3A{id_league}/info.json"

    response = requests.get(url, headers=headers)

    data = response.json()

    return data

