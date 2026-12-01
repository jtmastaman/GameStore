from django.shortcuts import get_object_or_404, render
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


def api_game_detail(request, game_id):
    """JSON API endpoint returning game details for frontend/React consumption."""
    game = get_object_or_404(
        Game.objects.select_related("console"),
        game_id=game_id,
    )
    stores = GameInStore.objects.filter(game=game).select_related("store")
    images = GameMasterImage.objects.filter(game=game)

    data = {
        "gameID": game.game_id,
        "title": game.title,
        "releaseDate": game.release_date.strftime("%B %d, %Y") if game.release_date else "Unknown",
        "barcode": game.game_id,
        "publisher": game.publisher or "Unknown",
        "developer": game.developer or "Unknown",
        "genre": game.genre or "Unknown",
        "description": game.description or "No description available.",
        "msrp": f"${game.msrp:.2f}" if game.msrp is not None else "N/A",
        "gameLength": f"{game.game_length:.0f} hrs" if game.game_length else "Varies",
        "supportedPlayers": f"{game.supported_players} Player{'s' if game.supported_players and game.supported_players > 1 else ''}" if game.supported_players else "Single-player",
        "surroundSoundFormat": game.surround_sound_format or "Stereo",
        "variant": game.variant or "Standard Edition",
        "consoles": [game.console.name] if game.console else [],
        "stores": [f"{s.store.location} (Stock: {s.quantity})" for s in stores],
        "images": [img.image_url for img in images],
    }
    return JsonResponse(data)


def api_game_list(request):
    """JSON API endpoint returning list of all games."""
    games = Game.objects.select_related("console").order_by("title")
    data = [
        {
            "game_id": g.game_id,
            "title": g.title,
            "genre": g.genre,
            "publisher": g.publisher,
            "console": g.console.name if g.console else "",
            "msrp": g.msrp,
        }
        for g in games
    ]
    return JsonResponse(data, safe=False)
