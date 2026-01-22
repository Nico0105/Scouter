from django.urls import path
from . import views



urlpatterns = [

    #trae todas las ligas
    path('buscador', views.leagues),
    
    #trae los clubes de una liga
    path('buscador/<str:id_league>', views.league_clubs),

    #trae los jugadores de un club y la informacion del club
    path('buscador/<str:id_club>/player', views.club_player),

    #Vista de la ficha del jugador
    #Retorna json con datos del jugador y sus ultimos 10 partidos 
    path('buscador/player/<str:id_player>', views.player_info),

    path('api/register/', views.register_view, name='register'),
    path('api/login/', views.login_view, name='login'),
    path('api/protected/', views.protected_view, name='protected'),

    path('favoritos/', views.list_favoritos_view),                  
    path('favoritos/create/', views.create_favorito_view),          
    path('favoritos/<int:id_favorito>/', views.edit_favorito_view),
    path('favoritos/delete/<int:id_favorito>/', views.delete_favorito_view)


]