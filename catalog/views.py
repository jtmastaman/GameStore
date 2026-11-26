from django.shortcuts import get_object_or_404, render

from .models import Game


def game_list(request):
    games = Game.objects.order_by("title")
    return render(request, "catalog/index.html", {"games": games})


def game_detail(request, game_id):
    game = get_object_or_404(
        Game.objects.select_related("console"),
        game_id=game_id,
    )
    return render(request, "game_detail.html", {"game": game})
