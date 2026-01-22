////////////////////////////////////////////
                Backend
////////////////////////////////////////////


1) Para utilizar la cosola primero hay que crear el entorno virtual (venv): 

escribir en consolo ---> python -m venv venv

y luego entrar, escribir en consola ---> .\venv\Scripts\activate

Instalar  

    - pip install django
    - pip install django-cors-headers
    - pip install djangorestframework
    - pip install PyJWT
    - pip install requests
    - pip install mysqlclient


2) Luego entrar al proyecto ----> cd Scouter\backend

Inicar servidor(dentro del proyecto) ----> python manage.py runserver

Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass


//////////////////////////////////////////////////////
                    BASE DE DATOS 
//////////////////////////////////////////////////////


Correr migraciones con: python manage.py migrate

Probar funciones con: 

1) entrar a la shell de django: python manage.py shell

2)Importar funciones

-->       from scouter_app.controllers.user_controller import register, login, view

register("Usuario", "usuario@gmail.com", "123456")    // (datos de ejemplo para el registro, se puede poner cualquier nombre, mail y contraseña)

view()

login("usuario@gmail.com", "123456")

                                                      *** PARA FAVORITO_CONTROLLER ***

from scouter_app.controllers import favorito_controller

favorito_controller.create_favorito(id_usuario=1, id_player=1234)  // Crear un favorito.

favorito_controller.view_favoritos()  // Ver los favoritos.

favorito_controller.edit_favorito(5, {"id_player": 5678})  // Editar un favorito.

favorito_controller.delete_favorito(5)  // Eliminar un favorito.


