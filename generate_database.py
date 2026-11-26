import random
import sqlite3
conn = sqlite3.connect("gamestore.db")
cursor = conn.cursor()

## All of these word and number tables were generated via AI
console_words1 = ["Play", "Game", "Neo", "Mega", "Nova", "Hyper", "Retro"]
console_words2 = ["Station", "Box", "Cube", "Boy", "Deck", "Vision"]
game_words1 = ["Street", "Shadow", "Super", "Dark", "Final", "Crystal", "Iron", "Neon", "Mystic", "Turbo", "Dragon", "Star"]
game_words2 = ["Fighter", "Quest", "Legends", "Kingdom", "Racer", "Warriors", "Odyssey", "Hunter", "Saga", "Strike", "Arena", "Blade"]
hardware_words = ["Pro", "Elite", "Ultra", "Max", "Core", "Prime", "Apex"]
hardware_items = ["Controller", "Arcade Stick", "Racing Wheel", "Headset", "Earbuds", "Memory Card", "External SSD", "Charging Dock", "Camera", "Carry Case"]
hardware_categories = ["Controller", "Controller", "Controller", "Headset", "Headset", "Storage", "Storage", "Accessory", "Accessory", "Accessory"]
companies = ["Blue Fox Studios", "Red Owl Games", "Pixel Forge Interactive", "Iron Bit Labs", "Lunar Wave Studios", "Atomic Spark Games"]
regions = ["NTSC-U", "PAL", "NTSC-J", "Region Free"]
genres = ["Action", "Adventure", "RPG", "Fighting", "Racing", "Shooter", "Platformer", "Puzzle", "Strategy", "Sports", "Horror"]
sound_formats = ["Stereo", "Dolby Digital 5.1", "DTS 5.1", "Dolby Atmos"]
variants = ["Standard", "Deluxe Edition", "Collector's Edition", "Game of the Year Edition"]
game_prices = [19.99, 29.99, 39.99, 49.99, 59.99, 69.99]
hardware_prices = [14.99, 24.99, 39.99, 59.99, 79.99, 129.99]
streets = ["Main St", "Oak Ave", "Elm St", "Park Pl"]
cities = ["Chicago, IL", "Austin, TX", "Denver, CO", "Seattle, WA"]
first_names = ["Alex", "Jordan", "Taylor", "Casey", "Riley"]
last_names = ["Smith", "Garcia", "Lee", "Patel", "Kim"]
angles = ["front", "back", "left", "right", "top"]
## End of the AI stuff
name_counts = {}
used_barcodes = []
console_ids = []
game_ids = []
store_ids = []
hardware_ids = []

for i in range(10):
    name = random.choice(console_words1) + random.choice(console_words2)
    if name in name_counts:
        name_counts[name] = name_counts[name] + 1
        name = name + " " + str(name_counts[name])
    else:
        name_counts[name] = 1
    cursor.execute("INSERT INTO console (name, manufacturer, region) VALUES (?, ?, ?)",
                   (name, random.choice(companies), random.choice(regions)))
    console_ids.append(cursor.lastrowid)

for i in range(200):
    barcode = str(random.randint(100000000000, 999999999999))
    while barcode in used_barcodes:
        barcode = str(random.randint(100000000000, 999999999999))
    used_barcodes.append(barcode)

    title = random.choice(game_words1) + " " + random.choice(game_words2)
    if title in name_counts:
        name_counts[title] = name_counts[title] + 1
        title = title + " " + str(name_counts[title])
    else:
        name_counts[title] = 1

    genre = random.choice(genres)
    description = "A " + genre.lower() + " game."
    release_date = str(random.randint(1990, 2026)) + "-" + str(random.randint(1, 12)).zfill(2) + "-" + str(random.randint(1, 28)).zfill(2)
    length = random.randint(2, 100)
    players = random.choice([1, 2, 4])

    cursor.execute("INSERT INTO game VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                   (barcode, title, description, release_date, genre, length, random.choice(companies),
                    random.choice(companies), random.choice(game_prices), random.choice(sound_formats),
                    random.choice(variants), players, random.choice(console_ids)))
    game_ids.append(barcode)

for i in range(60):
    barcode = str(random.randint(100000000000, 999999999999))
    while barcode in used_barcodes:
        barcode = str(random.randint(100000000000, 999999999999))
    used_barcodes.append(barcode)

    index = random.randint(0, len(hardware_items) - 1)
    item = hardware_items[index]
    category = hardware_categories[index]

    title = random.choice(hardware_words) + " " + item
    if title in name_counts:
        name_counts[title] = name_counts[title] + 1
        title = title + " " + str(name_counts[title])
    else:
        name_counts[title] = 1
    release_date = str(random.randint(1995, 2026)) + "-" + str(random.randint(1, 12)).zfill(2) + "-" + str(random.randint(1, 28)).zfill(2)
    cursor.execute("INSERT INTO hardware VALUES (?, ?, ?, ?, ?, ?, ?)",
                   (barcode, title, "A " + item.lower() + ".", release_date,
                    random.choice(companies), category, random.choice(hardware_prices)))
    hardware_ids.append(barcode)

for i in range(8):
    location = str(random.randint(100, 9999)) + " " + random.choice(streets) + ", " + random.choice(cities)
    manager = random.choice(first_names) + " " + random.choice(last_names)
    phone = str(random.randint(200, 999)) + "-" + str(random.randint(200, 999)) + "-" + str(random.randint(1000, 9999))
    cursor.execute("INSERT INTO store (location, manager, phone) VALUES (?, ?, ?)", (location, manager, phone))
    store_ids.append(cursor.lastrowid)

for hardware_id in hardware_ids:
    consoles = random.sample(console_ids, random.randint(1, 3))
    for console_id in consoles:
        cursor.execute("INSERT INTO hardware_console VALUES (?, ?)", (hardware_id, console_id))

for game_id in game_ids:
    supported = random.sample(hardware_ids, random.randint(0, 3))
    for hardware_id in supported:
        cursor.execute("INSERT INTO game_supports_hardware VALUES (?, ?)", (game_id, hardware_id))

for game_id in game_ids:
    stores = random.sample(store_ids, random.randint(0, 3))
    for store_id in stores:
        cursor.execute("INSERT INTO game_in_store VALUES (?, ?, ?)", (game_id, store_id, random.randint(0, 25)))

for hardware_id in hardware_ids:
    stores = random.sample(store_ids, random.randint(0, 3))
    for store_id in stores:
        cursor.execute("INSERT INTO hardware_in_store VALUES (?, ?, ?)", (hardware_id, store_id, random.randint(0, 15)))

for game_id in game_ids:
    for angle in random.sample(angles, random.randint(1, 3)):
        url = "https://definitelyrealpngsite.com/images/games/" + game_id + "_" + angle + ".png"
        cursor.execute("INSERT INTO game_master_image VALUES (?, ?, ?)", (game_id, angle, url))

for hardware_id in hardware_ids:
    for angle in random.sample(angles, random.randint(1, 3)):
        url = "https://definitelyrealpngsite.com/images/hardware/" + hardware_id + "_" + angle + ".png"
        cursor.execute("INSERT INTO hardware_master_image VALUES (?, ?, ?)", (hardware_id, angle, url))

conn.commit()
conn.close()