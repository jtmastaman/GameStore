from django.contrib import admin
from django.urls import path
from catalog import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path("", views.game_list, name="game_list"),
    path("games/<str:game_id>/", views.game_detail, name="game_detail"),
    path("api/games/", views.api_game_list, name="api_game_list"),
    path("api/games/create/", views.api_game_create, name="api_game_create"),
    path("api/games/<str:game_id>/", views.api_game_detail, name="api_game_detail"),
    path("api/games/<str:game_id>/delete/", views.api_game_delete, name="api_game_delete"),
    path("api/consoles/", views.api_console_list, name="api_console_list"),
    path("api/games/<str:game_id>/stock/", views.api_game_stock, name="api_game_stock"),
    path("api/games/<str:game_id>/stock/update/", views.api_game_stock_update, name="api_game_stock_update"),
    path("api/stores/", views.api_store_list, name="api_store_list"),
]
