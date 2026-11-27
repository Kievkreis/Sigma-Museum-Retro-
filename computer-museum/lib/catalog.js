// lib/catalog.js — converted from the ES module in the project (imports → MUSEUM.mod, see runtime.js)
(function () {
'use strict';
// Exhibit data for the panel and the grid (from museum.sigma.software; notes where we differ). No three.js here:
// collection.html's grid imports only this file. Order = by year, as in the gallery. Builders: lib/exhibits/<id>.js (one module per exhibit).
const CATALOG = [
  // the site gives the decade only ("80s"): sorted as the mid-80s; origin not stated on the site
  { id: 'citizen-sr260', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-6-calculator.webp', name: 'Scientific Calculator Citizen SR-260', year: '80s', made: 'Citizen, Japan',
    desc: 'Scientific or programmable calculators were a real hammer in times when Excel was not something everybody has. This guy is from the late 80-s. It can do trigonometrics, exponentials, hyperbolics, standard deviation, continuous memory, unit conversions, constants, but his memory keeps only three numbers. Not very impressive. Nevertheless some people still buy these calculators, and Citizen even still produces them.',
    specs: ['10 + 2 digit LCD', 'Trigonometric, hyperbolic, exponential functions', 'Statistics, unit conversions, constants', 'Try it: the keys work'] },
  // the site gives the decade only ("80s") and no model; the exact model is unknown (no sensory-board Elektronika
  // matches these keys), so the 3D model takes 25 mm squares as its scale
  { id: 'chess-computer', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-1-chess-computer.webp', name: 'Chess computer', year: '80s', made: 'Made in the USSR',
    desc: 'This chess computer allows you to play both against humans and against computers that have several programs and levels of complexity. Its sensory chess board can directly read moves and allows key entry. LED lights positioned at the edge of the chessboard inform of the moves.',
    specs: ['Sensory 8 × 8 board, square names printed', 'Moves shown by LEDs along the ranks and files', 'Opening book, levels, edit and trainer modes', 'Try it: ПУСК replays Morphy’s Opera Game (1858)'] },
  { id: 'ibm-ps2', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-19-ibm-768x727.webp', name: 'IBM PS/2', year: '1987', made: 'Made in United Kingdom',
    desc: 'The Personal System/2 was IBM’s second generation of personal computers. Many of its innovations went on to become standards in the broader PC market.',
    specs: ['VGA video standard', '1440 KB 3.5" floppy format', '72-pin SIMMs, 16550 UART', 'PS/2 keyboard & mouse ports', '3 million sold by September 1988'] },
  { id: 'compaq-slt', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-18-compaq-slt-768x727.webp', name: 'Compaq SLT 286', year: '1988', made: 'Made in the USA',
    desc: 'Produced by Compaq Computer Corporation. Considered one of the most notable units in laptop history thanks to its battery life and superior performance compared to competing models.',
    specs: ['Battery life: up to 3 hours', 'Detachable keyboard', 'Price started at $5,399'] },
  // the site has no specs for this one: the list describes what the photo shows
  { id: 'gulipin', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-21-gulipin-computer.webp', name: 'Gulipin computer', year: '1988', made: 'Made in Germany',
    desc: 'Are you intrigued? Well, we confessed we were too :-) Gulipin computers are not widely known and are considered a rarity, although they were produced in cooperation with IBM. The company that made these computers was called «Soft-tronik» and was initially located in Germany, although in 1992 it also opened a factory for computer assembly in Warsaw.',
    specs: ['Horizontal AT desktop case', 'Two 5.25" floppy drives, TURBO and RESET buttons, key lock', 'ADI 14" CRT monitor on a tilt/swivel plinth', '101-key keyboard, three-button mouse', 'MS-DOS with Norton Commander'] },
  // the site's year is the Mega Drive's US launch (1989); the exhibit itself is the redesigned Mega Drive 2 (1993),
  // its pads say "MD 2" — the name and the text stay as on the site
  { id: 'sega-mega-drive-2', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-14-sega.webp', name: 'Sega Mega Drive 2', year: '1989', made: 'Made in Japan',
    desc: '16-bit fourth-generation home video game console developed and sold by Sega. It was released in 1988 in Japan as the Mega Drive, and in 1989 in North America as the Genesis. In Japan, the Mega Drive fared poorly against its two main competitors, Nintendo’s Super Famicom and NEC’s PC Engine, but it achieved considerable success in North America, Brazil, and Europe. 30.75 million first-party Genesis units were sold worldwide.',
    specs: ['16-bit Motorola 68000 CPU + Zilog Z80 for sound', '30.75 million first-party units sold', 'Two six-button pads', 'Try it: POWER, RESET, pull the cartridge out, press the pad buttons'] },
  { id: 'canon-navigator', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-8-canon-navigator.webp', name: 'Canon Navigator HD-40', year: '1990', made: 'Made in Japan',
    desc: 'Canon Navigator is a rare and such a cool machine, and boy it really was “all-in-one” with a built-in printer, scanner, phone, answering machine, fax and touchscreen too!',
    specs: ['Built-in thermal printer and fax modem', 'NEC V30 (~14 MHz) + NEC V50 for background tasks', '640 KB RAM + 128 KB for the Navigator tasks', '9–10″ grayscale EGA touchscreen (640 × 350, 16 shades)', '1.44 MB floppy drive, 40 MB HDD'] },
  // the site says BJ-10 (1990); the label on the photo reads BJ-10sx, a later version — the name and the year stay as on the site
  { id: 'canon-bj10', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-7-canon-printer.webp', name: 'Canon BJ-10 Printer', year: '1990', made: 'Made in Japan',
    desc: 'The Canon BJ-10 is a black and white portable inkjet printer manufactured by Canon since 1990. This one is produced in Japan (not in China!). Really small and elegant, but did his job well. The only minus was that the cartridge was really small.',
    specs: ['Bubble Jet (thermal inkjet), 360 dpi, black only', 'Portable: about 1.7 kg, optional battery pack', 'In the photo: the BJ-10sx', 'Try it: open and close the cover, POWER, ON LINE · FF prints a page'] },
  { id: 'hyundai-neuron', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-10-hyundai-neuron-768x727.webp', name: 'Hyundai Neuron', year: '1992', made: 'Made in Korea',
    desc: 'Laptop series created by Hyundai Technology, part of Hyundai Group.',
    specs: ['Slc 425', 'RAM 2 MB', 'Hard drive 120 MB', 'Video 256 KB', 'Monochrome matrix 10'] },
  // the site lists only the power rating; the monitors are the two «Электроника» of the photo
  { id: 'robik', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-27-робик.webp', name: 'Arithmetic and logical device “Robik”', year: '1992', made: 'Made in Ukraine, Cherkassy',
    desc: 'Personal (home) computer. Was produced in Ukraine for educational needs from 1989 to 1994.',
    specs: ['ZX Spectrum-compatible, keyboard case', 'Two «Электроника» monitors: colour and monochrome', 'Power 220 V, 50 Hz, 20 VA'] },
  { id: 'orel-bk08', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-25-орель.webp', name: 'Video game computer “Orel BK-08”', year: '1993', made: 'Made in Ukraine, Dnipro',
    desc: 'A personal computer produced by the Dnipro Machine-Building Plant. It is a clone of the ZX Spectrum computer of the British company Sinclair Research.',
    specs: ['Central processor UA880A, 3.5 MHz', 'RAM 64 KB on 8 KR565RU5B chips', 'Connects to a TV set (not in the photo)'] },
  // the site lists no specs; the photo shows the Advisor Linguist variant, the list describes the Advisor family
  { id: 'motorola-advisor', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-32-motorola-beeper.webp', name: 'Motorola Advisor pager', year: '1994', made: 'Made in the USA',
    desc: 'If you had one, you definitely can have your beer in a bar by now :-) The predecessor of SMS, it once was a symbol of prosperity and advancement in tech. By the way, did you know that the first pagers were invented back in 1949? Wow!',
    specs: ['Alphanumeric pager, 4 lines × 20 characters', 'Backlit LCD, message memory', 'In the photo: the Advisor Linguist', 'Try it: a page arrives after power-on'] },
  // the site gives the decade only ("90s"): sorted as the mid-90s
  { id: 'tetris-apollo', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-3-tetris.webp', name: 'Tetris Apollo 100 in 1', year: '90s', made: 'Made in Poland',
    desc: 'Vintage brick game Apollo from the 90s. “Talking” device, 100 games in one. Tetris was initially created in 1985 and is still popular. Built on simple rules, Tetris established itself as one of the greatest video games ever made. By December 2011, it had sold 202 million copies – approximately 70 million physical units and 132 million paid mobile game downloads – making it one of the best-selling video game franchises. Tetris is available on over 65 platforms, setting a Guinness world record for the most ported video game.',
    specs: ['10 × 20 brick LCD', '“Talking” device, 100 games in one', 'Try it: the falling-blocks game works'] },
  // the site gives the decade only ("90s"): sorted as the mid-90s, after the brick game. Not a Bandai egg: a dog-shaped
  // pocket pet whose maker and model are not identified; the 3D scale assumes the usual 90s pocket-pet size (54 × 87 mm)
  { id: 'tamagotchi', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-26-tamagochi.webp', name: 'Tamagotchi', year: '90s', made: 'Made in Japan',
    desc: 'Tamagotchi (“Egg Watch” from Japanese) was created in Japan in 1996, quickly becoming one of the biggest toy fads of the late 1990s and the early 2000s. As of March 2021, over 83 million units have been sold worldwide. Most Tamagotchi are housed in a small egg-shaped handheld video game with an interface consisting of three to five buttons.',
    specs: ['Virtual pet with a dot-matrix LCD', 'Three buttons: select, confirm, cancel', 'In the photo: a dog-shaped pocket pet', 'Try it: feed, play with and clean up after the pup'] },
  { id: 'polaroid-636', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-4-polaroid.webp', name: 'Polaroid 636 CloseUp Instant Camera', year: '1996', made: 'Made in UK',
    desc: 'Did you know that Polaroid was an American company , which was founded in the USA in 1937? We know it best as a producer of Polaroid instant cameras , and that magic opportunity they gave to get your pictures right away . That`s how Instagram would look like if it was originally from the 90s, don’t ` you think ?:-)',
    specs: ['Polaroid 600 integral film (the battery is in the film pack)', '116 mm f/11 fixed-focus lens, sliding close-up lens for 0.6–1.2 m', 'Automatic exposure, built-in flash', 'Try it: POWER, then the shutter (or Space) — the print rolls out and develops'] },
  { id: 'thinkpad-380d', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-11-ibm-thinkpad-380d-768x727.webp', name: 'IBM ThinkPad 380D', year: '1997', made: 'Made in UK',
    desc: 'The ThinkPad was developed to compete with Toshiba and Compaq, who had created the first two portable notebooks. The task was given to Arimasa Naitoh, a Japanese engineer and product designer now known as the “Father of ThinkPad”.',
    specs: ['Intel Pentium 150 MHz', '12.1″ DSTN SVGA display', 'CD-ROM, 48 MB RAM', 'Hard disk 773 MB', 'TrackPoint pointing stick'] },
  // the exhibit photo shows the monitor, keyboard and mouse only; the system unit is in the specs, not in 3D
  { id: 'pentium-i', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-15-pentium-1.webp', name: 'Pentium I – 200 MMX Socket 7', year: '1997', made: 'Made in the USA',
    desc: 'Vintage computer for old-school gaming.',
    specs: ['Motherboard ASUS TX97E', 'RAM 32 MB (2 × 16 MB)', 'HDD 3 GB Quantum Fireball ST', 'ASUS PCI-264GT/PLUS (ATI 3D Rage II+ DVD, 4 MB)', 'DVD-ROM Samsung SD-616', 'Monitor 15" Samsung SyncMaster 550s', 'Speakers SVEN 210'] },
  // the site lists a laptop's specs for this exhibit; these are the toy's own (Hackaday teardown, Wikipedia)
  { id: 'precomputer-1000', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-2-precomputer-1000-768x727.webp', name: 'PreComputer 1000', year: '1998', made: 'Made in China',
    desc: 'An electronic learning aid for ages 9 and above. Contains a dot matrix LCD screen and a standard-size keyboard. It features several activities, including trivia on science, history, and general knowledge.',
    specs: ['One-line 20-character dot-matrix LCD', 'Standard-size keyboard', 'Activities: typing, drill, trivia, maths, games, calculator', 'Cartridge slot for extra content'] },
  { id: 'presario-1245', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-9-compaq-presario.webp', name: 'Compaq Presario 1245', year: '1998', made: 'Made in Taiwan',
    desc: 'Portable Computer by the American company Compaq Computer Corporation. In the late 90s they were a new generation of multimedia portable computers with an innovative and integrated design, outstanding audio and video, advanced core features, and attractive styling. Allows full desktop functionality.',
    specs: ['Processor: 333 MHz AMD K6-2', 'RAM: 32MB On-board (expandable to 160MB)', 'Storage: 3.0 GB', 'Screen: 12.1" LCD'] },
  // the site lists a SyncMaster 550s; the monitor in the photo is a 550b (lighter grey, centred buttons), modelled as photographed
  { id: 'pentium-ii', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-22-pentium-2.webp', name: 'Pentium II – 400 MMX', year: '1999', made: 'Made in the USA',
    desc: 'A late-90s office PC in a Hyundai midi tower, with Windows XP on the 15" CRT.',
    specs: ['Motherboard ASUS P2B', 'RAM 128 MB (2 × 64 MB)', 'HDD 8 GB Fujitsu MPD3084AT', 'Video S3 Trio3D/2X, 2 MB', 'DVD-RW LG GSA-H10N', 'Keyboard SVEN Comfort 3235', 'Speakers Typhoon Stereo', 'Monitor 15" Samsung SyncMaster 550s'] },
  { id: 'imac-g3', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-16-imac-g3-266-mhz-tangerine-768x727.webp', name: 'iMac G3 Tangerine', year: '1999', made: 'Made in Mexico',
    desc: 'After the success of the Bondi Blue iMac, Jony Ive’s team introduced the five flavors — proof that a computer doesn’t have to look and feel boring.',
    specs: ['PowerPC G3 266 MHz', 'Display 15" CRT', 'ATI Rage Pro 6 MB', 'RAM 256 MB', 'HDD 6 GB · tray CD-ROM', 'Ethernet 10/100 · 56K modem'] },
  // the site says 1997; Toshiba's brochures date the 4300 to 2000–2001 (spec sheet June 2000, Celeron 650 with a
  // 13" DSTN screen in the January 2001 one). The model follows the photo, whose thin bezel matches the 14.1" panel
  // the site's photo shows a Nokia 5110 (stub antenna, oval keys): modelled after the photo, the text is the site's
  { id: 'nokia-3310', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-30-mobile-phones-3.webp', name: 'Nokia 3310', year: '2000', made: 'Made in Finland',
    desc: 'Discontinued GSM mobile phone, it replaced the popular Nokia 3210. It sold very well, being one of the most successful phones, with 126 million units sold worldwide, and being one of Nokia’s most iconic devices. The phone is still widely acclaimed and has gained a cult status due to its reputation for durability.',
    specs: ['126 million units sold', 'The phone in the exhibit photo is its predecessor, a Nokia 5110', 'Try it: Menu → Snake, or dial a number'] },
  // the site has a photo only (8 handsets, no text); phones are added to the 3D one by one
  { id: 'mobile-phones', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-5-mobile-phones.webp', name: 'Mobile phones', year: '2000', made: 'Various makers',
    desc: 'Mobile phones from the museum’s collection: from a Nokia with a stub antenna to the first touchscreens. In 3D so far: the Samsung GT-E1200, a basic black bar phone with a 128 × 128 colour screen, and the HTC Desire, an Android touchscreen phone with a trackball.',
    specs: ['Samsung GT-E1200: 108 × 45 × 13.5 mm, 65 g', '1.52″ 128 × 128 colour CSTN', 'HTC Desire: 119 × 60 × 11.9 mm, 135 g, 3.7″ 480 × 800 AMOLED', 'Try it: Samsung — OK → menu, dial; HTC — tap the screen, HOME / MENU / BACK / SEARCH'] },
  { id: 'satellite-pro-4300', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-28-toshiba-satellite-pro-4300.webp', name: 'Toshiba Satellite Pro 4300', year: '2000', made: 'Made in Europe',
    desc: 'The Satellite was a line of laptops manufactured by Toshiba’s computer subsidiary now known as Dynabook Inc. The earliest models in the series, introduced in the early 1990s, were one of the first to directly compete against IBM’s ThinkPad line. The consumer Satellite series later competed against Acer’s Aspire, Dell’s Inspiron and XPS laptops, HP’s Pavilion, and Lenovo’s IdeaPad.',
    specs: ['CPU Intel Celeron 650 MHz', 'Screen 13" DSTN (Pentium III versions: 14.1" TFT)', 'RAM 64 MB'] },
  { id: 'imac-g4', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-20-imac-g4-768x727.webp', name: 'iMac G4', year: '2002', made: 'Made in the USA',
    desc: 'The all-in-one that replaced the iMac G3 and the first iMac with a built-in LCD. Apple advertised it as having the adjustability of a desk lamp.',
    specs: ['First iMac with an LCD display', 'Swivelling “desk lamp” chrome neck', 'Hemispherical base'] },
  { id: 'siemens-a55', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-29-mobile-phones-2.webp', name: 'Siemens A55', year: '2003', made: 'Made in Germany',
    desc: 'The first Siemens mobile phones were released in 1985. Before being sold to the Taiwan-based BenQ in 2005, they released about 140 models of mobile phones. Siemens A55 was very popular among Ukrainians in the early 2000s. The phone was released in monochrome.',
    specs: ['GSM 900 / GSM 1800', 'no GPRS', 'no USB', 'no IrDA or Bluetooth'] },
  // the site's photo is broken (404); the image is the WP media original of the same phone. Specs: Motorola's spec sheet
  { id: 'razr-v3', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/mobile-phones-4.webp', name: 'Motorola RAZR V3', year: '2004', made: 'Made in the USA',
    desc: 'The Motorola RAZR V3, popularly called simply the Razr, was released in November 2004, and was the first device using the RAZR moniker. With its unique and then-thin aluminium body, and affordable price it soon became extremely successful. Over the Razr’s four-year run, it sold more than 130 million units, becoming the best-selling clamshell phone in the world. The Razr became identified as a “fashion” product and an iconic cell phone in the mid-2000s.',
    specs: ['13.9 mm thin aluminium clamshell', '2.2″ 176 × 220 colour TFT + external display', 'Etched nickel keypad, VGA camera', '130+ million sold', 'Try it: menu key, the ring, dial a number'] },
  { id: 'ds-lite', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-13-nintendo-768x727.webp', name: 'Nintendo DS Lite', year: '2006', made: 'Made in Japan',
    desc: 'The DS, an initialism for “Dual Screen”, introduced distinctive new features to handheld games: two LCD screens working in tandem, a built-in microphone and support for wireless connectivity.',
    specs: ['CPU 67 MHz ARM9 and 33 MHz ARM7', 'Memory 4 MB RAM', 'Two 3" LCDs, 256 × 192 pixels each', 'Lower screen is touch-sensitive (stylus)'] },
  // the site lists no specs for this exhibit: these are the P440's listed specs (productindetail.com), matching the
  // stickers on the photo (Pentium 4, Windows XP). That hardware is 2002-era; the year is the site's
  { id: 'versa-p440', photo: 'https://museum.sigma.software/wp-content/uploads/2024/11/exhibit-23-nec-versa.webp', name: 'NEC Versa P440', year: '2006', made: 'Made in Malaysia',
    desc: 'The Versa was a line of laptop computers sold by the Japanese electronics conglomerate NEC Corporation from 1993 to 2009. It comprised many form factors of laptops, from conventional clamshell notebooks to pen-enabled convertibles featuring detachable displays, before the line was effectively discontinued in 2009 after NEC pulled out of the global market for personal computers.',
    specs: ['Intel Pentium 4-M 1.6 GHz', '14.1″ XGA TFT (1024 × 768)', '128 MB RAM · 20 GB HDD', 'NVIDIA GeForce2 Go', '2.5 kg · 328 × 275 × 35 mm'] },
];

MUSEUM.mod['lib/catalog.js'] = { CATALOG };
})();
