from django.contrib import admin
from django.urls import path
from catalog import views

urlpatterns = [
    path('admin/', admin.site.urls),
    path("", views.game_list, name="game_list"),
    path("games/<str:game_id>/", views.game_detail, name="game_detail"),
    path("api/games/", views.api_game_list, name="api_game_list"),
    path("api/games/<str:game_id>/", views.api_game_detail, name="api_game_detail"),
]
