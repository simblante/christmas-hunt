/* ============================================================
   CHRISTMAS HUNT — LEVEL DATA (Levels 1–20 calibrated)
   ============================================================ */

var WORLDS = [
  "Christmas Village",
  "Santa's Workshop",
  "Frozen Forest",
  "North Pole Mystery",
  "The Final Christmas Wish"
];

var LEVEL_NAMES = [
  "A Cozy Christmas Eve", "The Village Lights", "The Missing Presents", "A Starry Surprise",
  "Workshop Warm-Up", "Santa's Busy Bench", "Toy Room Trouble", "The Gift Assembly",
  "Whispers in the Woods", "Frozen Footprints", "The Snowy Shortcut", "Forest of Wonders",
  "The Northern Clue", "Midnight at the Depot", "The Secret Sleigh", "The Icebound Trail",
  "A Wish in the Snow", "The Last Delivery", "Christmas Eve Countdown", "The Final Christmas Wish"
];

var POOL = [
  { id: "gift",         name: "Gift Box",          icon: "assets/objects/gift.png" },
  { id: "candy",        name: "Candy Cane",        icon: "assets/objects/candy.png" },
  { id: "star",         name: "Golden Star",       icon: "assets/objects/star.png" },
  { id: "bell",         name: "Jingle Bell",       icon: "assets/objects/bell.png" },
  { id: "hat",          name: "Santa Hat",         icon: "assets/objects/hat.png" },
  { id: "snowflake",    name: "Snowflake",         icon: "assets/objects/snowflake.png" },
  { id: "sock",         name: "Stocking",          icon: "assets/objects/sock.png" },
  { id: "cookie",       name: "Cookie",            icon: "assets/objects/cookie.png" },
  { id: "tree",         name: "Mini Tree",         icon: "assets/objects/tree.png" },
  { id: "bauble",       name: "Bauble",            icon: "assets/objects/bauble.png" },
  { id: "mitten",       name: "Mitten",            icon: "assets/objects/mitten.png" },
  { id: "lantern",      name: "Lantern",           icon: "assets/objects/lantern.png" },
  { id: "reindeer",     name: "Reindeer",          icon: "assets/objects/reindeer.png" },
  { id: "scarf",        name: "Red-Black Scarf",   icon: "assets/objects/scarf.png" },
  { id: "wreath",       name: "Wreath",            icon: "assets/objects/wreath.png" },
  { id: "drum",         name: "Toy Drum",          icon: "assets/objects/drum.png" },
  { id: "cocoa",        name: "Hot Cocoa",         icon: "assets/objects/cocoa.png" },
  { id: "angel",        name: "Angel",             icon: "assets/objects/angel.png" },
  { id: "present",      name: "Blue Present",      icon: "assets/objects/present.png" },
  // Level 2
  { id: "teddy",        name: "Teddy Bear",        icon: "assets/objects/teddy.png" },
  { id: "horse",        name: "White Horse Toy",   icon: "assets/objects/horse.png" },
  { id: "sled",         name: "Wooden Snow Sled",  icon: "assets/objects/sled.png" },
  { id: "nutcracker",   name: "Nutcracker",        icon: "assets/objects/nutcracker.png" },
  { id: "balloon",      name: "Hot Air Balloon",   icon: "assets/objects/balloon.png" },
  // Level 3
  { id: "snowman",      name: "Snowman",           icon: "assets/objects/snowman.png" },
  { id: "snowglobe",    name: "Snow Globe",        icon: "assets/objects/snowglobe.png" },
  { id: "pillow",       name: "Throw Pillow",      icon: "assets/objects/pillow.png" },
  { id: "car",          name: "Toy Car",           icon: "assets/objects/car.png" },
  { id: "fireplace",    name: "Fireplace",         icon: "assets/objects/fireplace.png" },
  // Level 4
  { id: "tophat",       name: "Black Top Hat",     icon: "assets/objects/tophat.png" },
  { id: "ribbon",       name: "Red Ribbon",        icon: "assets/objects/ribbon.png" },
  { id: "cross",        name: "Cross",             icon: "assets/objects/cross.png" },
  { id: "santa",        name: "Santa Claus",       icon: "assets/objects/santa.png" },
  { id: "lamp",         name: "Lamp",              icon: "assets/objects/lamp.png" },
  { id: "shootingstar", name: "Shooting Star",     icon: "assets/objects/shootingstar.png" },
  // Level 5
  { id: "boat",         name: "Toy Boat",          icon: "assets/objects/boat.png" },
  { id: "clock",        name: "Big Clock",         icon: "assets/objects/clock.png" },
  { id: "biplane",      name: "Toy Biplane",       icon: "assets/objects/biplane.png" },
  { id: "soccer",       name: "Soccer Ball",       icon: "assets/objects/soccer.png" },
  { id: "doll",         name: "Holiday Doll",      icon: "assets/objects/doll.png" },
  { id: "redcar",       name: "Red Car",           icon: "assets/objects/redcar.png" },
  { id: "globes",       name: "Globes",            icon: "assets/objects/globes.png" },
  { id: "glasses",      name: "Glasses",           icon: "assets/objects/glasses.png" },
  // Level 6
  { id: "mapglobe",     name: "Map Globe",         icon: "assets/objects/mapglobe.png" },
  { id: "spool",        name: "Wooden Spool",      icon: "assets/objects/spool.png" },
  { id: "dino",         name: "Dino Toy",          icon: "assets/objects/dino.png" },
  { id: "bulbs",        name: "Bulbs",             icon: "assets/objects/bulbs.png" },
  { id: "hammer",       name: "Hammer",            icon: "assets/objects/hammer.png" },
  { id: "moon",         name: "Moon",              icon: "assets/objects/moon.png" },
  // Level 7
  { id: "rocket",       name: "Rocket Toy",        icon: "assets/objects/rocket.png" },
  { id: "gingerbread",  name: "Gingerbread",       icon: "assets/objects/gingerbread.png" },
  { id: "robot",        name: "Blue Robot",        icon: "assets/objects/robot.png" },
  { id: "antlers",      name: "Reindeer Antlers",  icon: "assets/objects/antlers.png" },
  { id: "penguin",      name: "Penguin Scarf",     icon: "assets/objects/penguin.png" },
  // Level 8
  { id: "redgift",      name: "Big Red Gift",      icon: "assets/objects/redgift.png" },
  { id: "scissors",     name: "Scissors",          icon: "assets/objects/scissors.png" },
  { id: "xmaslogo",     name: "Christmas Logo",    icon: "assets/objects/xmaslogo.png" },
  { id: "stocking",     name: "Hanging Stocking",  icon: "assets/objects/stocking.png" },
  { id: "tape",         name: "Red Tape",          icon: "assets/objects/tape.png" },
  // Level 9
  { id: "rabbit",       name: "Rabbit",            icon: "assets/objects/rabbit.png" },
  { id: "bird",         name: "Bird",              icon: "assets/objects/bird.png" },
  { id: "carrots",      name: "Carrots",           icon: "assets/objects/carrots.png" },
  { id: "bucket",       name: "Wooden Bucket",     icon: "assets/objects/bucket.png" },
  { id: "pole",         name: "Pole",              icon: "assets/objects/pole.png" },
  // Level 10
  { id: "cat",          name: "Cat",               icon: "assets/objects/cat.png" },
  { id: "crown",        name: "Crown",             icon: "assets/objects/crown.png" },
  { id: "windmill",     name: "Windmill",          icon: "assets/objects/windmill.png" },
  // Level 11
  { id: "snowflakes",   name: "Snowflakes",        icon: "assets/objects/snowflakes.png" },
  { id: "ladder",       name: "Wooden Ladder",     icon: "assets/objects/ladder.png" },
  { id: "mailbox",      name: "Mailbox",           icon: "assets/objects/mailbox.png" },
  { id: "socks",        name: "Christmas Socks",   icon: "assets/objects/socks.png" },
  { id: "owl",          name: "Owl",               icon: "assets/objects/owl.png" },
  { id: "north",        name: "North Sign",        icon: "assets/objects/north.png" },
  // Level 12
  { id: "fox",          name: "Fox",               icon: "assets/objects/fox.png" },
  { id: "ball",         name: "Ball",              icon: "assets/objects/ball.png" },
  { id: "dwarf",        name: "Dwarf",             icon: "assets/objects/dwarf.png" },
  { id: "sleigh",       name: "Santa Sleigh",      icon: "assets/objects/sleigh.png" },
  { id: "chimney",      name: "Chimney",           icon: "assets/objects/chimney.png" },
  { id: "sign",         name: "Wooden Sign",       icon: "assets/objects/sign.png" },
  // Level 13
  { id: "envelope",     name: "Envelope",          icon: "assets/objects/envelope.png" },
  { id: "sack",         name: "Santa Sac",         icon: "assets/objects/sack.png" },
  // Level 14
  { id: "trainlight",   name: "Train Light",       icon: "assets/objects/trainlight.png" },
  { id: "trafficlight", name: "Traffic Light",     icon: "assets/objects/trafficlight.png" },
  { id: "streetlamp",   name: "Street Lamp",       icon: "assets/objects/streetlamp.png" },
  { id: "traintoy",     name: "Train Toy",         icon: "assets/objects/traintoy.png" },
  { id: "trainlogo",    name: "Train Logo",        icon: "assets/objects/trainlogo.png" },
  { id: "blanket",      name: "Blanket",           icon: "assets/objects/blanket.png" },
  // Level 16
  { id: "frozenhouse",  name: "Frozen House",      icon: "assets/objects/frozenhouse.png" },
  { id: "broom",        name: "Witch Broom",       icon: "assets/objects/broom.png" },
  { id: "hedgehog",     name: "Hedgehog",          icon: "assets/objects/hedgehog.png" },
  { id: "toyhouse",     name: "Toy House",         icon: "assets/objects/toyhouse.png" },
  { id: "gloves",       name: "Right Gloves",      icon: "assets/objects/gloves.png" },
  // Level 17
  { id: "wolf",         name: "Wolf",              icon: "assets/objects/wolf.png" },
  { id: "bridge",       name: "Bridge",            icon: "assets/objects/bridge.png" },
  // Level 18
  { id: "letters",      name: "Letters",           icon: "assets/objects/letters.png" },
  { id: "suit",         name: "Santa Suit",        icon: "assets/objects/suit.png" },
  { id: "rope",         name: "Rope",              icon: "assets/objects/rope.png" },
  // Level 19
  { id: "ferriswheel",  name: "Ferris Wheel",      icon: "assets/objects/ferriswheel.png" },
  { id: "twobell",      name: "Two Bells",         icon: "assets/objects/twobell.png" },
  { id: "door",         name: "Door",              icon: "assets/objects/door.png" },
  { id: "soldierhat",   name: "Soldier Hat",       icon: "assets/objects/soldierhat.png" },
  { id: "letterw",      name: "Letter W",          icon: "assets/objects/letterw.png" },
  { id: "lettert",      name: "Letter T",          icon: "assets/objects/lettert.png" },
  // Level 20
  { id: "boots",        name: "Soldier Boots",     icon: "assets/objects/boots.png" },
  { id: "mustache",     name: "Mustache",          icon: "assets/objects/mustache.png" },
  { id: "belt",         name: "Santa's Belt",      icon: "assets/objects/belt.png" },
  { id: "land",         name: "Land",              icon: "assets/objects/land.png" },
  { id: "smallhouse",   name: "Small House",       icon: "assets/objects/smallhouse.png" },
  { id: "final",        name: "Final Sign",        icon: "assets/objects/final.png" },
  { id: "bigbeart",     name: "Big Bear Hat",      icon: "assets/objects/bigbeart.png" },
  { id: "swan",         name: "One Swan",          icon: "assets/objects/swan.png" }
];

/* ============================================================
   OBJECT COORDINATES PER LEVEL (1–20 calibrated)
   ============================================================ */
var LEVEL_COORDS = {
  /* ----- LEVEL 1 ----- */
  1: [
    { id: "star",  x: 39.3, y: 6.9,  size: 50 },
    { id: "gift",  x: 36.8, y: 72.9, size: 50 },
    { id: "bell",  x: 16.1, y: 11.3, size: 50 },
    { id: "candy", x: 12.7, y: 59.8, size: 50 },
    { id: "hat",   x: 79.0, y: 51.6, size: 50 }
  ],

  /* ----- LEVEL 2 ----- */
  2: [
    { id: "teddy",      x: 63.2, y: 79.3, size: 50 },
    { id: "horse",      x: 86.1, y: 74.3, size: 50 },
    { id: "sled",       x: 27.1, y: 89.7, size: 50 },
    { id: "nutcracker", x: 98.2, y: 52.4, size: 50 },
    { id: "balloon",    x: 77.2, y: 8.9,  size: 50 },
    { id: "reindeer",   x: 69.8, y: 63.6, size: 50 }
  ],

  /* ----- LEVEL 3 ----- */
  3: [
    { id: "snowman",   x: 27.9, y: 24.1, size: 50 },
    { id: "star",      x: 59.2, y: 32.7, size: 50 },
    { id: "snowglobe", x: 6.9,  y: 18.7, size: 50 },
    { id: "pillow",    x: 98.0, y: 53.6, size: 50 },
    { id: "car",       x: 14.4, y: 82.9, size: 50 },
    { id: "candy",     x: 46.0, y: 34.1, size: 50 },
    { id: "fireplace", x: 3.8,  y: 57.6, size: 50 }
  ],

  /* ----- LEVEL 4 ----- */
  4: [
    { id: "tophat",       x: 11.7, y: 66.3, size: 50 },
    { id: "ribbon",       x: 23.5, y: 45.4, size: 50 },
    { id: "cross",        x: 69.2, y: 44.8, size: 50 },
    { id: "santa",        x: 67.2, y: 21.5, size: 50 },
    { id: "lamp",         x: 2.0,  y: 45.2, size: 50 },
    { id: "scarf",        x: 13.1, y: 79.1, size: 50 },
    { id: "shootingstar", x: 22.2, y: 16.9, size: 50 }
  ],

  /* ----- LEVEL 5 ----- */
  5: [
    { id: "boat",    x: 20.6, y: 39.8, size: 45 },
    { id: "clock",   x: 98.5, y: 17.9, size: 45 },
    { id: "biplane", x: 76.4, y: 18.1, size: 45 },
    { id: "soccer",  x: 98.1, y: 90.9, size: 45 },
    { id: "doll",    x: 90.9, y: 74.3, size: 45 },
    { id: "redcar",  x: 82.2, y: 56.6, size: 45 },
    { id: "globes",  x: 33.5, y: 51.0, size: 45 },
    { id: "glasses", x: 35.9, y: 37.8, size: 45 }
  ],

  /* ----- LEVEL 6 ----- */
  6: [
    { id: "mapglobe", x: 69.4, y: 20.9, size: 45 },
    { id: "spool",    x: 91.1, y: 79.7, size: 45 },
    { id: "star",     x: 96.3, y: 74.7, size: 45 },
    { id: "dino",     x: 89.6, y: 40.6, size: 45 },
    { id: "bulbs",    x: 42.5, y: 6.7,  size: 45 },
    { id: "hat",      x: 97.2, y: 10.3, size: 45 },
    { id: "hammer",   x: 35.9, y: 73.7, size: 45 },
    { id: "moon",     x: 23.4, y: 11.7, size: 45 }
  ],

  /* ----- LEVEL 7 ----- */
  7: [
    { id: "redcar",      x: 58.3, y: 54.2, size: 40 },
    { id: "rocket",      x: 96.6, y: 70.5, size: 40 },
    { id: "gingerbread", x: 58.2, y: 76.9, size: 40 },
    { id: "star",        x: 15.7, y: 92.1, size: 40 },
    { id: "candy",       x: 96.8, y: 86.1, size: 40 },
    { id: "robot",       x: 74.1, y: 46.2, size: 40 },
    { id: "antlers",     x: 24.1, y: 60.8, size: 40 },
    { id: "penguin",     x: 65.9, y: 77.7, size: 40 }
  ],

  /* ----- LEVEL 8 ----- */
  8: [
    { id: "redgift",   x: 45.4, y: 54.4, size: 40 },
    { id: "reindeer",  x: 88.8, y: 49.4, size: 40 },
    { id: "santa",     x: 20.9, y: 50.8, size: 40 },
    { id: "snowflake", x: 95.8, y: 11.3, size: 40 },
    { id: "scissors",  x: 48.1, y: 85.7, size: 40 },
    { id: "xmaslogo",  x: 84.4, y: 71.1, size: 40 },
    { id: "stocking",  x: 61.0, y: 32.1, size: 40 },
    { id: "tape",      x: 62.6, y: 76.5, size: 40 }
  ],

  /* ----- LEVEL 9 ----- */
  9: [
    { id: "star",    x: 57.5, y: 28.3, size: 40 },
    { id: "rabbit",  x: 87.3, y: 68.3, size: 40 },
    { id: "bird",    x: 89.5, y: 66.5, size: 40 },
    { id: "carrots", x: 27.2, y: 48.2, size: 40 },
    { id: "bucket",  x: 97.0, y: 84.7, size: 40 },
    { id: "pole",    x: 10.7, y: 27.9, size: 40 },
    { id: "gift",    x: 8.4,  y: 77.5, size: 40 },
    { id: "wreath",  x: 67.1, y: 48.8, size: 40 }
  ],

  /* ----- LEVEL 10 ----- */
  10: [
    { id: "cat",      x: 10.4, y: 58.0, size: 40 },
    { id: "crown",    x: 87.4, y: 9.3,  size: 40 },
    { id: "ribbon",   x: 19.6, y: 23.7, size: 40 },
    { id: "star",     x: 59.5, y: 18.7, size: 40 },
    { id: "bauble",   x: 8.7,  y: 97.0, size: 40 },
    { id: "bird",     x: 33.0, y: 9.3,  size: 40 },
    { id: "windmill", x: 53.2, y: 26.7, size: 40 },
    { id: "hat",      x: 1.0,  y: 19.7, size: 40 }
  ],

  /* ----- LEVEL 11 ----- */
  11: [
    { id: "snowflakes",  x: 34.6, y: 88.1, size: 40 },
    { id: "ladder",      x: 85.7, y: 28.9, size: 40 },
    { id: "mailbox",     x: 39.4, y: 46.4, size: 40 },
    { id: "socks",       x: 88.8, y: 16.5, size: 40 },
    { id: "nutcracker",  x: 54.5, y: 63.6, size: 40 },
    { id: "owl",         x: 1.5,  y: 11.1, size: 40 },
    { id: "gingerbread", x: 98.8, y: 78.1, size: 40 },
    { id: "scarf",       x: 10.8, y: 42.0, size: 40 },
    { id: "star",        x: 82.5, y: 85.1, size: 40 },
    { id: "north",       x: 59.0, y: 36.8, size: 40 }
  ],

  /* ----- LEVEL 12 ----- */
  12: [
    { id: "fox",      x: 14.9, y: 17.9, size: 40 },
    { id: "ball",     x: 48.6, y: 92.1, size: 40 },
    { id: "dwarf",    x: 29.1, y: 53.4, size: 40 },
    { id: "bird",     x: 97.3, y: 11.1, size: 40 },
    { id: "clock",    x: 97.1, y: 28.1, size: 40 },
    { id: "hat",      x: 98.6, y: 68.5, size: 40 },
    { id: "sled",     x: 59.3, y: 89.7, size: 40 },
    { id: "sleigh",   x: 74.6, y: 49.0, size: 40 },
    { id: "chimney",  x: 75.5, y: 14.3, size: 40 },
    { id: "sign",     x: 8.8,  y: 41.0, size: 40 }
  ],

  /* ----- LEVEL 13 ----- */
  13: [
    { id: "star",       x: 8.7,  y: 65.5, size: 35 },
    { id: "penguin",    x: 48.3, y: 74.1, size: 35 },
    { id: "snowflakes", x: 88.9, y: 53.6, size: 35 },
    { id: "envelope",   x: 2.0,  y: 44.0, size: 35 },
    { id: "sack",       x: 83.4, y: 47.4, size: 35 },
    { id: "teddy",      x: 30.9, y: 82.7, size: 35 },
    { id: "dwarf",      x: 84.1, y: 69.3, size: 35 }
  ],

  /* ----- LEVEL 14 ----- */
  14: [
    { id: "trainlight",   x: 87.6, y: 33.3, size: 32 },
    { id: "clock",        x: 28.2, y: 33.7, size: 32 },
    { id: "ribbon",       x: 87.7, y: 44.4, size: 32 },
    { id: "cat",          x: 13.3, y: 78.3, size: 32 },
    { id: "trafficlight", x: 98.7, y: 14.3, size: 32 },
    { id: "lamp",         x: 39.3, y: 87.5, size: 32 },
    { id: "streetlamp",   x: 5.0,  y: 16.9, size: 32 },
    { id: "reindeer",     x: 97.8, y: 54.8, size: 32 },
    { id: "traintoy",     x: 47.9, y: 91.9, size: 32 },
    { id: "trainlogo",    x: 43.3, y: 23.3, size: 32 },
    { id: "blanket",      x: 24.4, y: 75.3, size: 32 },
    { id: "snowflakes",   x: 72.6, y: 90.7, size: 32 }
  ],

  /* ----- LEVEL 15 ----- */
  15: [
    { id: "stocking",   x: 2.5,  y: 46.2, size: 30 },
    { id: "nutcracker", x: 99.1, y: 56.6, size: 30 },
    { id: "bird",       x: 5.3,  y: 14.7, size: 30 },
    { id: "drum",       x: 24.2, y: 93.5, size: 30 },
    { id: "santa",      x: 50.9, y: 10.7, size: 30 },
    { id: "clock",      x: 4.9,  y: 24.9, size: 30 },
    { id: "star",       x: 78.3, y: 4.6,  size: 30 },
    { id: "traintoy",   x: 48.7, y: 84.7, size: 30 },
    { id: "teddy",      x: 26.4, y: 81.7, size: 30 },
    { id: "hat",        x: 11.2, y: 40.2, size: 30 }
  ],

  /* ----- LEVEL 16 ----- */
  16: [
    { id: "reindeer",    x: 94.3, y: 50.0, size: 30 },
    { id: "frozenhouse", x: 52.9, y: 22.1, size: 30 },
    { id: "broom",       x: 18.8, y: 47.6, size: 30 },
    { id: "hedgehog",    x: 80.7, y: 87.5, size: 30 },
    { id: "toyhouse",    x: 99.0, y: 14.9, size: 30 },
    { id: "candy",       x: 15.2, y: 65.1, size: 30 },
    { id: "ribbon",      x: 17.8, y: 25.3, size: 30 },
    { id: "tree",        x: 9.8,  y: 39.2, size: 30 },
    { id: "gloves",      x: 32.9, y: 63.0, size: 30 }
  ],

  /* ----- LEVEL 17 ----- */
  17: [
    { id: "pole",     x: 92.7, y: 51.4, size: 28 },
    { id: "wolf",     x: 77.3, y: 83.3, size: 28 },
    { id: "penguin",  x: 62.4, y: 79.9, size: 28 },
    { id: "star",     x: 43.3, y: 9.9,  size: 28 },
    { id: "bridge",   x: 72.8, y: 50.4, size: 28 },
    { id: "mapglobe", x: 82.5, y: 12.5, size: 28 },
    { id: "rabbit",   x: 40.2, y: 87.7, size: 28 },
    { id: "carrots",  x: 19.0, y: 49.8, size: 28 }
  ],

  /* ----- LEVEL 18 ----- */
  18: [
    { id: "letters",    x: 5.3,  y: 75.9, size: 28 },
    { id: "xmaslogo",   x: 90.1, y: 46.2, size: 28 },
    { id: "suit",       x: 65.1, y: 47.0, size: 28 },
    { id: "streetlamp", x: 94.2, y: 14.7, size: 28 },
    { id: "rope",       x: 79.8, y: 60.6, size: 28 },
    { id: "reindeer",   x: 36.8, y: 62.2, size: 28 },
    { id: "sack",       x: 71.5, y: 43.0, size: 28 },
    { id: "penguin",    x: 59.8, y: 78.3, size: 28 }
  ],

  /* ----- LEVEL 19 ----- */
  19: [
    { id: "bird",        x: 9.8,  y: 13.3, size: 24 },
    { id: "ferriswheel", x: 85.6, y: 28.9, size: 24 },
    { id: "moon",        x: 47.2, y: 11.7, size: 24 },
    { id: "owl",         x: 98.5, y: 12.5, size: 24 },
    { id: "twobell",     x: 97.5, y: 31.9, size: 24 },
    { id: "door",        x: 65.2, y: 69.1, size: 24 },
    { id: "candy",       x: 97.0, y: 81.7, size: 24 },
    { id: "soldierhat",  x: 93.3, y: 63.2, size: 24 },
    { id: "letterw",     x: 94.0, y: 49.2, size: 24 },
    { id: "lettert",     x: 7.9,  y: 36.2, size: 24 }
  ],

  /* ----- LEVEL 20 ----- */
  20: [
    { id: "fox",        x: 98.0, y: 92.7, size: 24 },
    { id: "owl",        x: 99.2, y: 15.5, size: 24 },
    { id: "crown",      x: 10.3, y: 43.6, size: 24 },
    { id: "boots",      x: 98.5, y: 81.9, size: 24 },
    { id: "star",       x: 12.6, y: 88.1, size: 24 },
    { id: "mustache",   x: 18.5, y: 55.2, size: 24 },
    { id: "belt",       x: 21.0, y: 62.8, size: 24 },
    { id: "snowflakes", x: 94.3, y: 81.3, size: 24 },
    { id: "land",       x: 15.3, y: 31.3, size: 24 },
    { id: "smallhouse", x: 89.4, y: 91.9, size: 24 },
    { id: "teddy",      x: 20.1, y: 81.5, size: 24 },
    { id: "final",      x: 8.4,  y: 46.8, size: 24 },
    { id: "bigbeart",   x: 2.3,  y: 81.3, size: 24 },
    { id: "swan",       x: 70.8, y: 85.3, size: 24 },
    { id: "hedgehog",   x: 48.9, y: 92.9, size: 24 }
  ]
};

/* ============================================================
   FIND WHAT'S MISSING — SPOT COORDINATES
   ============================================================ */
var MISSING_COORDS = {};

/* ============================================================
   LEVEL BUILDER — DO NOT EDIT BELOW
   ============================================================ */
function makeLevel(i) {
  var lvl = i + 1;
  var worldIdx = Math.floor(i / 4);
  var count = Math.min(5 + Math.floor(i / 2), 14);
  var time = Math.max(65, 120 - Math.floor(i / 2) * 5);
  var checklistMode = lvl <= 5 ? "icon+name" : (lvl <= 10 ? "silhouette+name" : "name");
  var defaultSize = lvl <= 5 ? 40 : (lvl <= 10 ? 34 : (lvl <= 15 ? 28 : 24));

  var coords = LEVEL_COORDS[lvl] || Array.from({ length: count }, function (_, j) {
    var cols = Math.ceil(Math.sqrt(count));
    var rows = Math.ceil(count / cols);
    var col = j % cols;
    var row = Math.floor(j / cols);
    var x = cols > 1 ? 15 + (col * 70 / (cols - 1)) : 50;
    var y = rows > 1 ? 20 + (row * 60 / (rows - 1)) : 50;
    return {
      id: POOL[j % POOL.length].id,
      x: x,
      y: y,
      size: defaultSize
    };
  });

  var objects = coords.map(function (c) {
    var base = POOL.find(function (p) { return p.id === c.id; }) || POOL[0];
    return {
      id: base.id,
      name: base.name,
      icon: base.icon,
      x: c.x,
      y: c.y,
      size: c.size || defaultSize
    };
  });

  return {
    id: lvl,
    world: WORLDS[worldIdx],
    title: LEVEL_NAMES[i],
    image: "assets/backgrounds/level" + lvl + ".jpg",
    time: time,
    checklistMode: checklistMode,
    objects: objects
  };
}

var LEVELS = Array.from({ length: 20 }, function (_, i) { return makeLevel(i); });