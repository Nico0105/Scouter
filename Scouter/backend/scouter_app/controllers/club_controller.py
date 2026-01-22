## Aca va a estar la logica de los clubes

import json 
import requests 



#datos de la api
BASE_URL = "https://api.sportradar.com/rugby-union/production/v3/es"

headers = {

    "x-api-key": "mjXemr7HwKVQXFIyUuaOYft6YTE9sIlbrQ7CDmfs"
}

#Devuelve todos los clubes de una temporada determinada
def get_season_clubs(id_season): 

    url = f"{BASE_URL}/seasons/sr%3Aseason%3A{id_season}/competitors.json"

    response = requests.get(url,headers=headers)

    data = response.json()

    try:
        
        return data
    except:
        
        return None

    

def get_club_info(id_club): 
    url = f"{BASE_URL}/competitors/sr%3Acompetitor%3A{id_club}/profile.json"
    
    
    response = requests.get(url, headers=headers)

    
    if response.status_code == 200:
        
        club_info = response.json()

        
       
        return club_info
    else:
        print(f"Error: {response.status_code}")


#Devuelve los partidos del club en una determinada temporada y sus ultimos 30 partidos
def get_club_matches(id_club): 

    url = f"{BASE_URL}/sr%3Acompetitor%3A{id_club}/summaries.json"
    
    response = requests.get(url, headers=headers)
    
    data = response.json()

    return response.json()













