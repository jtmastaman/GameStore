from django.shortcuts import get_object_or_404, render
from django.db.models.functions import Lower
from django.http import JsonResponse
from .models import Game, GameInStore, GameMasterImage


def game_list(request):
    """Catalog view: list of games with optional search."""
    search_query = request.GET.get("q", "").strip()
    if search_query:
        games = Game.objects.filter(title__icontains=search_query).select_related("console").order_by("title")
    else:
        games = Game.objects.select_related("console").order_by("title")
    
    return render(request, "catalog/index.html", {
        "games": games,
        "search_query": search_query,
        "total_count": games.count(),
    })


def game_detail(request, game_id):
    """Details view: displays full specifications, stores, and console for a game."""
    game = get_object_or_404(
        Game.objects.select_related("console"),
        game_id=game_id,
    )
    stores = GameInStore.objects.filter(game=game).select_related("store")
    images = GameMasterImage.objects.filter(game=game)

    return render(request, "game_detail.html", {
        "game": game,
        "stores": stores,
        "images": images,
    })


def _serialize_game(game, stores, images=None):
    data = {
        "id": game.game_id,
        "title": game.title,
        "description": game.description,
        "releaseDate": game.release_date.isoformat() if game.release_date else None,
        "genre": game.genre,
        "gameLength": game.game_length,
        "developer": game.developer,
        "publisher": game.publisher,
        "msrp": game.msrp,
        "surroundSoundFormat": game.surround_sound_format,
        "supportedPlayers": game.supported_players,
        "variant": game.variant,
        "console": game.console.name if game.console else None,
        "stores": stores,
    }
    if images is not None:
        data["images"] = images
    return data


def api_game_detail(request, game_id):
    """JSON API endpoint returning game details for frontend/React consumption."""
    game = get_object_or_404(
        Game.objects.select_related("console"),
        game_id=game_id,
    )
    stores = [
        s.store.location
        for s in GameInStore.objects.filter(game=game).select_related("store").order_by("store__location")
    ]
    images = [img.image_url for img in GameMasterImage.objects.filter(game=game)]
    return JsonResponse(_serialize_game(game, stores, images))


def api_game_list(request):
    """JSON API endpoint returning list of all games."""
    stores_by_game = {}
    for s in GameInStore.objects.select_related("store").order_by("store__location"):
        stores_by_game.setdefault(s.game_id, []).append(s.store.location)

    games = Game.objects.select_related("console").order_by(Lower("title"))
    data = [_serialize_game(g, stores_by_game.get(g.game_id, [])) for g in games]
    return JsonResponse(data, safe=False)
