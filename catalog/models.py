# This is an auto-generated Django model module.
# You'll have to do the following manually to clean this up:
#   * Rearrange models' order
#   * Make sure each model has one field with primary_key=True
#   * Make sure each ForeignKey and OneToOneField has `on_delete` set to the desired behavior
#   * Remove `managed = False` lines if you wish to allow Django to create, modify, and delete the table
# Feel free to rename the models, but don't rename db_table values or field names.
from django.db import models


class Console(models.Model):
    console_id = models.AutoField(primary_key=True)
    name = models.TextField()
    manufacturer = models.TextField(blank=True, null=True)
    region = models.TextField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'console'


class Game(models.Model):
    game_id = models.TextField(primary_key=True)
    title = models.TextField()
    description = models.TextField(blank=True, null=True)
    release_date = models.DateField(blank=True, null=True)
    genre = models.TextField(blank=True, null=True)
    game_length = models.FloatField(blank=True, null=True)
    developer = models.TextField(blank=True, null=True)
    publisher = models.TextField(blank=True, null=True)
    msrp = models.FloatField(blank=True, null=True)
    surround_sound_format = models.TextField(blank=True, null=True)
    variant = models.TextField(blank=True, null=True)
    supported_players = models.IntegerField(blank=True, null=True)
    console = models.ForeignKey(Console, models.DO_NOTHING)

    class Meta:
        managed = False
        db_table = 'game'


class GameInStore(models.Model):
    pk = models.CompositePrimaryKey('game_id', 'store_id')
    game = models.ForeignKey(Game, models.DO_NOTHING, to_field=None)
    store = models.ForeignKey('Store', models.DO_NOTHING, to_field=None)
    quantity = models.IntegerField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'game_in_store'


class GameMasterImage(models.Model):
    pk = models.CompositePrimaryKey('game_id', 'angle')
    game = models.ForeignKey(Game, models.DO_NOTHING)
    angle = models.TextField()
    image_url = models.TextField()

    class Meta:
        managed = False
        db_table = 'game_master_image'


class GameSupportsHardware(models.Model):
    pk = models.CompositePrimaryKey('game_id', 'hardware_id')
    game = models.ForeignKey(Game, models.DO_NOTHING, to_field=None)
    hardware = models.ForeignKey('Hardware', models.DO_NOTHING, to_field=None)

    class Meta:
        managed = False
        db_table = 'game_supports_hardware'


class Hardware(models.Model):
    hardware_id = models.TextField(primary_key=True)
    title = models.TextField()
    description = models.TextField(blank=True, null=True)
    release_date = models.DateField(blank=True, null=True)
    manufacturer = models.TextField(blank=True, null=True)
    category = models.TextField(blank=True, null=True)
    msrp = models.FloatField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'hardware'


class HardwareConsole(models.Model):
    pk = models.CompositePrimaryKey('hardware_id', 'console_id')
    hardware = models.ForeignKey(Hardware, models.DO_NOTHING, to_field=None)
    console = models.ForeignKey(Console, models.DO_NOTHING, to_field=None)

    class Meta:
        managed = False
        db_table = 'hardware_console'


class HardwareInStore(models.Model):
    pk = models.CompositePrimaryKey('hardware_id', 'store_id')
    hardware = models.ForeignKey(Hardware, models.DO_NOTHING, to_field=None)
    store = models.ForeignKey('Store', models.DO_NOTHING, to_field=None)
    quantity = models.IntegerField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'hardware_in_store'


class HardwareMasterImage(models.Model):
    pk = models.CompositePrimaryKey('hardware_id', 'angle')
    hardware = models.ForeignKey(Hardware, models.DO_NOTHING)
    angle = models.TextField()
    image_url = models.TextField()

    class Meta:
        managed = False
        db_table = 'hardware_master_image'


class Store(models.Model):
    store_id = models.AutoField(primary_key=True)
    location = models.TextField(blank=True, null=True)
    manager = models.TextField(blank=True, null=True)
    phone = models.TextField(blank=True, null=True)

    class Meta:
        managed = False
        db_table = 'store'
