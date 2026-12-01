from django.shortcuts import get_object_or_404, render
from django.http import JsonResponse
from django.db import transaction
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST, require_http_methods
from .models import Console, Game, GameInStore, GameMasterImage, GameSupportsHardware, Store
import json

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

@csrf_exempt
@require_POST
def api_game_create(request):
    body = json.loads(request.body)
    console = get_object_or_404(Console, console_id=body["console_id"])

    if Game.objects.filter(game_id=body["game_id"]).exists():
        return JsonResponse({"error": "A game with that ID already exists."}, status=409)

    game = Game.objects.create(
        game_id=body["game_id"],
        title=body["title"],
        description=body.get("description") or None,
        release_date=body.get("release_date") or None,
        genre=body.get("genre") or None,
        game_length=body.get("game_length"),
        developer=body.get("developer") or None,
        publisher=body.get("publisher") or None,
        msrp=body.get("msrp"),
        surround_sound_format=body.get("surround_sound_format") or None,
        variant=body.get("variant") or None,
        supported_players=body.get("supported_players"),
        console=console,
    )

    data = {
        "game_id": game.game_id,
        "title": game.title,
        "genre": game.genre,
        "publisher": game.publisher,
        "console": console.name,
        "msrp": game.msrp,
    }
    return JsonResponse(data, status=201)


@csrf_exempt
@require_http_methods(["DELETE"])
def api_game_delete(request, game_id):
    game = get_object_or_404(Game, game_id=game_id)

    with transaction.atomic():
        GameInStore.objects.filter(game=game).delete()
        GameMasterImage.objects.filter(game=game).delete()
        GameSupportsHardware.objects.filter(game=game).delete()
        game.delete()

    return JsonResponse({"deleted": game_id})


def api_console_list(request):
    consoles = Console.objects.order_by("name")
    data = [
        {
            "console_id": c.console_id,
            "name": c.name,
        }
        for c in consoles
    ]
    return JsonResponse(data, safe=False)

def api_game_stock(request, game_id):
    game = get_object_or_404(Game, game_id=game_id)
    stores = GameInStore.objects.filter(game=game).select_related("store").order_by("store_id")
    data = [
        {
            "store_id": s.store.store_id,
            "location": s.store.location,
            "quantity": s.quantity,
        }
        for s in stores
    ]
    return JsonResponse(data, safe=False)


@csrf_exempt
@require_POST
def api_game_stock_update(request, game_id):
    body = json.loads(request.body)
    game = get_object_or_404(Game, game_id=game_id)
    store = get_object_or_404(Store, store_id=body["store_id"])

    quantity = body.get("quantity")
    if not isinstance(quantity, int) or quantity < 0:
        return JsonResponse({"error": "Quantity must be a whole number of 0 or more."}, status=400)

    stock = GameInStore.objects.filter(game=game, store=store)
    if stock.exists():
        stock.update(quantity=quantity)
    else:
        GameInStore.objects.create(game=game, store=store, quantity=quantity)

    data = {
        "store_id": store.store_id,
        "location": store.location,
        "quantity": quantity,
    }
    return JsonResponse(data)


def api_store_list(request):
    stores = Store.objects.order_by("store_id")
    data = [
        {
            "store_id": s.store_id,
            "location": s.location,
        }
        for s in stores
    ]
    return JsonResponse(data, safe=False)