from django.db import models



class Comparacion(models.Model):
    id_comparacion = models.AutoField(primary_key=True)
    id_usuario = models.ForeignKey('Usuario', models.DO_NOTHING, db_column='id_usuario')
    id_player1 = models.IntegerField()
    id_player2 = models.IntegerField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'comparacion'


class Favorito(models.Model):
    id_favorito = models.AutoField(primary_key=True)
    id_usuario = models.ForeignKey('Usuario', models.DO_NOTHING, db_column='id_usuario')
    id_player = models.CharField(max_length=100, null=True, blank=True)
    nombre = models.CharField(max_length=100, null=True, blank=True)
    club = models.CharField(max_length=100, null=True, blank=True)
    nacionalidad = models.CharField(max_length=100, null=True, blank=True)
    posicion = models.CharField(max_length=50, null=True, blank=True)
    fecha_nacimiento = models.DateField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'favorito'


class Usuario(models.Model):
    id_usuario = models.AutoField(primary_key=True)
    name = models.CharField(max_length=45)
    email = models.CharField(unique=True, max_length=100)
    password = models.CharField(max_length=100)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        managed = True
        db_table = 'usuario'