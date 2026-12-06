window.GAME_DATA = {
  "meta": {
    "title": "Beznaděj: Konec a začátek",
    "version": "0.9",
    "baseWidth": 1456,
    "baseHeight": 816,
    "startRoom": "0",
    "deathRoom": "100",
    "startMusic": "end_of_days3.mp3",
    "aboutMusic": "end_of_days.mp3",
    "chatEndpoint": "api/erebus.php",
    "counterEndpoint": "api/counter.php",
    "buyMeACoffee": "kopeckyk",
    "buyMeACoffeeText": "Podpořit tuto hru a další projekty od Kamila.",
    "sparks": true,
    "tts": {
      "voiceId": "4wpciNAsk7ENssuc9Vbo",
      "voiceName": "Sam - Confident Impressive",
      "model": "eleven_v4",
      "stability": 0.5,
      "similarity": 0.75
    },
    "deathSound": "smrt_game_apocalypse.mp3",
    "handSets": [
      "foto",
      "cb"
    ]
  },
  "rooms": {
    "0": {
      "name": "Úvod",
      "image": "00.jpg",
      "music": "end_of_days3.mp3",
      "description": "Píše se rok 2044 a na zemi došlo k apokalypse. Ze dne na den zanikla téměř celá civilizace, obrovská města s miliony obyvatel se proměnila v ruiny, ekosystém zkolaboval. Proč se tak stalo? A jde lidstvo ještě nějak zachránit a obnovit planetu? To je úkol přesně pro tebe!",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VYDAT SE K TROSKÁM VZDÁLENÉHO MĚSTA",
          "to": "1",
          "actions": []
        }
      ],
      "map": {
        "x": 60,
        "y": 380
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_0.mp3",
        "hash": "1t2l96a",
        "chars": 271,
        "model": "eleven_v4"
      }
    },
    "1": {
      "name": "Ruiny města (auto)",
      "image": "01.jpg",
      "music": "end_of_days3.mp3",
      "description": "Bloudíš troskami města. Z kdysi nádherné metropole plné života jsou dnes jen opuštěné ruiny, ve kterých nedokáže nic a nikdo přežít. Vidíš rezavý starý automobil, který už mnoho let nejezdí.",
      "objects": [
        {
          "kind": "decor",
          "id": "kostraAuto",
          "image": "kostra_noir_polosed.png",
          "x": 110,
          "y": 560,
          "w": 300,
          "className": "ground",
          "hint": "Kostra opřená o trosky, lebku zvrácenou k nebi. Žádná zranění, jen kůže a kosti… Umřel tu snad hlady?",
          "clickSound": "kosti1.mp3"
        },
        {
          "id": "auto",
          "kind": "hotspot",
          "x": 868,
          "y": 372,
          "w": 385,
          "h": 385,
          "hint": "Staré rezavé nefunkční auto. Kdysi to muselo být fáro, dnes už je to jen šrot."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "JÍT K NEMOCNICI",
          "to": "2",
          "actions": []
        },
        {
          "id": "e2",
          "label": "JÍT KE ŠKOLE",
          "to": "3",
          "actions": []
        },
        {
          "id": "e3",
          "label": "JÍT K BANCE",
          "to": "4",
          "actions": []
        }
      ],
      "map": {
        "x": 240,
        "y": 380
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_1.mp3",
        "hash": "gx5857",
        "chars": 190,
        "model": "eleven_v4"
      }
    },
    "2": {
      "name": "Nemocnice",
      "image": "02.jpg",
      "music": "end_of_days3.mp3",
      "description": "Nemocnice je v troskách a už dlouho nepřijímá pacienty. Před ní stojí opuštěná nefunkční sanitka.",
      "objects": [
        {
          "id": "napisNemocnice",
          "kind": "hotspot",
          "x": 682,
          "y": 680,
          "w": 272,
          "h": 110,
          "hint": "Leták pohozený u sanitky: ŽÁDNÉ LÉKY, ŽÁDNÉ JÍDLO. Hladomor tehdy přišel dřív než všechno ostatní."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K AUTU",
          "to": "1",
          "actions": []
        },
        {
          "id": "e2",
          "label": "PROZKOUMAT SANITKU",
          "to": "10",
          "actions": []
        },
        {
          "id": "e3",
          "label": "VEJÍT DO NEMOCNICE",
          "to": "25",
          "actions": []
        }
      ],
      "map": {
        "x": 420,
        "y": 120
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_2.mp3",
        "hash": "1nqd9im",
        "chars": 97,
        "model": "eleven_v4"
      }
    },
    "3": {
      "name": "Škola",
      "image": "03.jpg",
      "music": "end_of_days3.mp3",
      "description": "Polorozbořená škola. Před pár lety se v ní snad i učilo, teď už je to jenom ruina. Nedaleko od školy stojí také knihovna.",
      "objects": [
        {
          "id": "skola",
          "kind": "hotspot",
          "x": 711,
          "y": 164,
          "w": 362,
          "h": 362,
          "hint": "Školní budova, klasická hranatá krabice. Podíváme se dovnitř?"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K AUTU",
          "to": "1",
          "actions": []
        },
        {
          "id": "e2",
          "label": "VEJÍT DO ŠKOLY",
          "to": "11",
          "actions": []
        },
        {
          "id": "e3",
          "label": "JÍT KE KNIHOVNĚ",
          "to": "22",
          "actions": []
        },
        {
          "id": "e4",
          "label": "JÍT K BANCE",
          "to": "4",
          "actions": []
        }
      ],
      "map": {
        "x": 420,
        "y": 320
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_3.mp3",
        "hash": "1j5ytjn",
        "chars": 121,
        "model": "eleven_v4"
      }
    },
    "4": {
      "name": "Banka",
      "image": "04.jpg",
      "music": "end_of_days3.mp3",
      "description": "Toto bývala banka, symbol slávy a bohatství. Teď jsou z ní jen ruiny. Celá stavba vypadá, že se každou chvíli zřítí k zemi. Nedaleko od banky stojí tramvajová zastávka, třeba tam najdeme nějaké odpovědi.",
      "objects": [
        {
          "id": "napisBanka",
          "kind": "hotspot",
          "x": 1005,
          "y": 350,
          "w": 210,
          "h": 95,
          "hint": "PENÍZE SE NEDAJÍ JÍST. Když se zhroutila úroda, byly bankovky k ničemu."
        },
        {
          "id": "banka",
          "kind": "hotspot",
          "x": 527,
          "y": 281,
          "w": 338,
          "h": 338,
          "hint": "Polorozpadlá budova banky. Dovnitř bych nechodil, vypadá, že se každou chvíli zřítí k zemi."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K AUTU",
          "to": "1"
        },
        {
          "id": "e2",
          "label": "VSTOUPIT DO RUINY BANKY",
          "actions": [
            {
              "do": "death",
              "text": "Nejdříve se ozvalo praskání a budova se začala třást, poté začala praskat omítka, strop i stěny povolily a pohřbily tě pod svými troskami. <br>Tady tvůj příběh končí."
            }
          ]
        },
        {
          "id": "e3",
          "label": "POKRAČOVAT K TRAMVAJÍM",
          "to": "5"
        }
      ],
      "map": {
        "x": 420,
        "y": 560
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_4.mp3",
        "hash": "nr2osb",
        "chars": 203,
        "model": "eleven_v4"
      }
    },
    "5": {
      "name": "Tramvajová zastávka",
      "image": "05.jpg",
      "music": "end_of_days3.mp3",
      "description": "Tramvaje propojovaly všechny části města a tvořily páteř dopravy, teď tu rezaví. V okolí je naprostý klid.",
      "objects": [
        {
          "id": "napisZastavka",
          "kind": "hotspot",
          "x": 662,
          "y": 648,
          "w": 246,
          "h": 142,
          "hint": "Na kolejích leží roztržený plakát: PO SETMĚNÍ NEVYCHÁZET. Pod nápisem je silueta kudlanky. Že by varování před něčím, co loví ve tmě?"
        },
        {
          "kind": "decor",
          "id": "kostraZastavka",
          "image": "kostra_noir_sedici.png",
          "x": 1120,
          "y": 470,
          "w": 150,
          "className": "ground",
          "hint": "Někdo tu čekal na tramvaj, která už nikdy nepřijela.",
          "clickSound": "kosti2.mp3"
        },
        {
          "id": "tramvaj",
          "kind": "hotspot",
          "x": 380,
          "y": 205,
          "w": 425,
          "h": 430,
          "hint": "Tramvaj, šalina, električka... ovšem nefunkční a notně prorezavělá."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K BANCE",
          "to": "4"
        },
        {
          "id": "e2",
          "label": "PROZKOUMAT TRAMVAJ",
          "to": "6"
        },
        {
          "id": "e3",
          "label": "POKRAČOVAT PO KOLEJÍCH",
          "to": "7"
        }
      ],
      "map": {
        "x": 600,
        "y": 620
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_5.mp3",
        "hash": "qxmvyx",
        "chars": 106,
        "model": "eleven_v4"
      }
    },
    "6": {
      "name": "Uvnitř tramvaje",
      "image": "06.jpg",
      "music": "end_of_days3.mp3",
      "description": "Rozbité sedačky a rozmlácená okna, nic zajímavého k vidění.",
      "objects": [
        {
          "id": "klic",
          "kind": "item",
          "image": "klic.png",
          "x": 899,
          "y": 656,
          "w": 135,
          "pickup": "klic",
          "clickSound": "klic.mp3",
          "hint": "Podívejme, na podlaze leží klíč! Ten by se mohl hodit, co myslíš?",
          "note": "Pozice odhadnuta ze starého kódu (byla počítána od spodního okraje). Dolaď v editoru."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VYSTOUPIT Z TRAMVAJE NA ZASTÁVKU",
          "to": "5"
        }
      ],
      "map": {
        "x": 600,
        "y": 800
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.8
        }
      ],
      "voice": {
        "file": "room_6.mp3",
        "hash": "1e57nf3",
        "chars": 59,
        "model": "eleven_v4"
      }
    },
    "7": {
      "name": "Koleje",
      "image": "07.jpg",
      "music": "end_of_days3.mp3",
      "description": "Koleje pokračují dále do města. Nikde ani živáčka. Katastrofa musela být totální, snad se mi podaří zjistit, co se stalo.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K TRAMVAJI",
          "to": "5"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT DÁLE PO KOLEJÍCH",
          "to": "8"
        },
        {
          "id": "e3",
          "label": "VYDAT SE BOČNÍ ULIČKOU",
          "to": "9"
        }
      ],
      "map": {
        "x": 780,
        "y": 620
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_7.mp3",
        "hash": "1rh613s",
        "chars": 121,
        "model": "eleven_v4"
      }
    },
    "8": {
      "name": "Kostra na kolejích",
      "image": "08.jpg",
      "music": "end_of_days3.mp3",
      "description": "Na kolejích leží lidská kostra, jeden z posledních důkazů, že zde někdo žil. Věnujme mu tichou vzpomínku.",
      "objects": [
        {
          "id": "klice",
          "kind": "item",
          "image": "klice.png",
          "x": 728,
          "y": 682,
          "w": 135,
          "pickup": "klice",
          "clickSound": "klice.mp3",
          "hint": "Svazek klíčů. Evidentně něco otevírají, ale co?",
          "note": "Pozice odhadnuta ze starého kódu (byla počítána od spodního okraje). Dolaď v editoru."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE PO KOLEJÍCH K BOČNÍ ULIČCE",
          "to": "7"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT DÁLE PO KOLEJÍCH",
          "to": "20"
        }
      ],
      "map": {
        "x": 960,
        "y": 620
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_8.mp3",
        "hash": "1iftz0o",
        "chars": 105,
        "model": "eleven_v4"
      }
    },
    "9": {
      "name": "Boční ulička",
      "image": "09.jpg",
      "music": "end_of_days3.mp3",
      "description": "Z obyvatel města zbyly jen hromady koster, muselo se tu stát skutečně něco hrozného.",
      "objects": [
        {
          "id": "napisErebus",
          "kind": "hotspot",
          "x": 700,
          "y": 698,
          "w": 186,
          "h": 96,
          "hint": "Zmuchlaný leták v prachu: EREBUS LŽE! Kdo nebo co je Erebus? Zní to jako jméno nějakého stroje…"
        },
        {
          "id": "labcard",
          "kind": "item",
          "image": "labcardsmall.png",
          "x": 1180,
          "y": 706,
          "w": 111,
          "pickup": "labcard",
          "clickSound": "idcard.mp3",
          "hint": "Vypadá to na přístupovou kartu do laboratoře."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE KE KOLEJÍM",
          "to": "7"
        },
        {
          "id": "e2",
          "label": "KOUKNOUT SE DO DALŠÍCH ULIČEK",
          "to": "13"
        },
        {
          "id": "e3",
          "label": "JÍT KE HŘBITOVU",
          "to": "18"
        }
      ],
      "map": {
        "x": 780,
        "y": 440
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_9.mp3",
        "hash": "rfk6mf",
        "chars": 84,
        "model": "eleven_v4"
      }
    },
    "10": {
      "name": "Sanitka",
      "image": "10.jpg",
      "music": "end_of_days3.mp3",
      "description": "Sanitka je zdevastovaná a nefunkční.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VYLÉZT ZE SANITKY K NEMOCNICI",
          "to": "2"
        }
      ],
      "map": {
        "x": 600,
        "y": 40
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_10.mp3",
        "hash": "1n9qw0o",
        "chars": 36,
        "model": "eleven_v4"
      }
    },
    "11": {
      "name": "Učebna 1",
      "image": "11.jpg",
      "music": "end_of_days3.mp3",
      "description": "Učebny jsou zničené. Omítka opadla na zem, lavice jsou plesnivé.",
      "objects": [
        {
          "id": "ucebna",
          "kind": "hotspot",
          "x": 592,
          "y": 276,
          "w": 362,
          "h": 362,
          "hint": "Tady by to nutně potřebovalo uklidit, vymalovat, pořídit nový nabytek. Jinak je to fuj!"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE PŘED ŠKOLU",
          "to": "3"
        },
        {
          "id": "e2",
          "label": "PROHLÉDNOUT DALŠÍ UČEBNU",
          "to": "12"
        }
      ],
      "map": {
        "x": 600,
        "y": 300
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.9
        }
      ],
      "voice": {
        "file": "room_11.mp3",
        "hash": "faznc7",
        "chars": 64,
        "model": "eleven_v4"
      }
    },
    "12": {
      "name": "Učebna 2",
      "image": "12.jpg",
      "music": "end_of_days3.mp3",
      "description": "V těchto místnostech se už velmi dlouho neučilo, vše je zničeno. Na zemi jsou zbytky omítky, prkna a nějaké staré papíry.",
      "objects": [
        {
          "id": "denik",
          "kind": "item",
          "image": "denik.png",
          "x": 899,
          "y": 656,
          "w": 135,
          "pickup": "denik",
          "clickSound": "booksimple.mp3",
          "hint": "Na zemi ve vrstvách prachu leží kniha. Co takhle ji sebrat a prozkoumat?",
          "note": "Pozice odhadnuta ze starého kódu (byla počítána od spodního okraje). Dolaď v editoru."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE PŘED ŠKOLU",
          "to": "3"
        },
        {
          "id": "e2",
          "label": "PROHLÉDNOUT PŘEDCHOZÍ UČEBNU",
          "to": "11"
        }
      ],
      "map": {
        "x": 780,
        "y": 260
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.9
        }
      ],
      "voice": {
        "file": "room_12.mp3",
        "hash": "1w9ytd1",
        "chars": 121,
        "model": "eleven_v4"
      }
    },
    "13": {
      "name": "Ulice s nápisy",
      "image": "13.jpg",
      "music": "end_of_days3.mp3",
      "description": "Další pustá ulice bez života. Na stěnách okolních domů jsou nápisy 'AI KILLED US'. A uprostřed ulice… co to sakra je?! Mravenec. Obří mravenec, velký jako pes, si klidně přechází silnici, jako by mu patřila. Kousek odtud bývala policejní stanice – nepodíváme se, zda ještě stojí?",
      "objects": [
        {
          "id": "napis",
          "kind": "hotspot",
          "x": 1067,
          "y": 310,
          "w": 338,
          "h": 338,
          "hint": "Na zeď kdosi nasprejoval: AI killed us = Umělá inteligence nás zabila! Že by to nějak souviselo s apokalypsou?"
        },
        {
          "kind": "decor",
          "className": "breathe m-crawl ground enemy",
          "hoverSound": "kudlanka.mp3",
          "id": "mravenec",
          "image": "mravenec_cb2.png",
          "x": 420,
          "y": 560,
          "w": 380,
          "hint": "Obří mravenec přechází ulici, jako by mu patřila. Možná že teď už opravdu patří.",
          "eyes": [
            {
              "x": 24.5,
              "y": 25.5,
              "s": 5,
              "c": "#ff2a1a"
            },
            {
              "x": 36.3,
              "y": 24.5,
              "s": 6,
              "c": "#ff2a1a"
            }
          ],
          "attack": {
            "mode": "stick",
            "sound": "kudlanka.mp3",
            "say": "hlas_ksa.mp3",
            "hands": "cb",
            "flyImage": "mravenec_cb_skok.png",
            "flyRatio": 0.6666666666666666
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE KE KOLEJÍM",
          "to": "7"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT K POLICEJNÍ STANICI",
          "to": "14"
        }
      ],
      "map": {
        "x": 960,
        "y": 380
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_13.mp3",
        "hash": "1amjkz",
        "chars": 279,
        "model": "eleven_v4"
      }
    },
    "14": {
      "name": "Policejní stanice",
      "image": "14.jpg",
      "music": "end_of_days3.mp3",
      "description": "Zbytky policejní stanice, kterou strážci zákona opustili již před léty. Před ní stojí nefunkční policejní vůz.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO ULICE S NÁPISY",
          "to": "13"
        },
        {
          "id": "e2",
          "label": "JÍT KE HŘBITOVU",
          "to": "18"
        },
        {
          "id": "e3",
          "label": "VEJÍT DO STANICE",
          "to": "15"
        }
      ],
      "map": {
        "x": 1140,
        "y": 380
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_14.mp3",
        "hash": "1bjcsfg",
        "chars": 110,
        "model": "eleven_v4"
      }
    },
    "15": {
      "name": "Vstupní místnost stanice",
      "image": "15.jpg",
      "music": "end_of_days3.mp3",
      "description": "Běžná policejní místnost, mříže, stoly, stará nefunkční televize a spousta papírů. Už dlouho se tu neuklízelo. Ze stropu u okna visí slizký kokon a pomalu se houpe.",
      "objects": [
        {
          "id": "brouci",
          "kind": "decor",
          "image": "brouci.gif",
          "x": 450,
          "y": 647,
          "w": 815
        },
        {
          "id": "kokon",
          "kind": "decor",
          "image": "kokon_cb.png",
          "x": 885,
          "y": -60,
          "w": 165,
          "className": "m-sway",
          "hoverSound": "chapadla.mp3",
          "hint": "Z rozbitého podhledu visí slizký kokon. Vlákna se táhnou až k mřížím. Uvnitř se něco pohnulo… Kdo tu asi držel poslední službu?",
          "attack": {
            "mode": "reveal",
            "dbl": true,
            "image": "kokon_cb_otevreny.png",
            "sound": "chapadla.mp3"
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VYJÍT PŘED POLICEJNÍ STANICI",
          "to": "14"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT DO DALŠÍ MÍSTNOSTI",
          "to": "16"
        }
      ],
      "map": {
        "x": 1320,
        "y": 300
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.8
        }
      ],
      "voice": {
        "file": "room_15.mp3",
        "hash": "1h1fawy",
        "chars": 164,
        "model": "eleven_v4"
      }
    },
    "16": {
      "name": "Místnost s trezorem",
      "image": "16.jpg",
      "music": "end_of_days3.mp3",
      "description": "Uprostřed této místnosti stojí uzamčený trezor.",
      "objects": [
        {
          "id": "blackie2",
          "kind": "decor",
          "image": "blackie2.gif",
          "x": 993,
          "y": 499,
          "w": 88,
          "hint": "Tak tam nesáhnu ani náhodou..."
        },
        {
          "id": "trezor",
          "kind": "hotspot",
          "x": 702,
          "y": 204,
          "w": 338,
          "h": 338,
          "hint": "Masivní opancéřovaný trezor. Takové trezory mohou skrývat důležité věci!"
        },
        {
          "id": "papirek",
          "kind": "item",
          "image": "papirek_blur.png",
          "x": 997,
          "y": 281,
          "w": 103,
          "hidden": true,
          "pickup": "papirek",
          "hint": "Papír s nějakým textem..."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO VSTUPNÍ MÍSTNOSTI",
          "to": "15"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT DO DALŠÍ MÍSTNOSTI",
          "to": "17"
        }
      ],
      "map": {
        "x": 1500,
        "y": 300
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.8
        }
      ],
      "voice": {
        "file": "room_16.mp3",
        "hash": "1ur0vc8",
        "chars": 47,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_16_b2dagy.mp3",
          "hash": "b2dagy",
          "chars": 65,
          "model": "eleven_v4"
        }
      ]
    },
    "17": {
      "name": "Záchod na stanici",
      "image": "17.jpg",
      "music": "end_of_days3.mp3",
      "description": "Každá pořádná policejní stanice musí mít záchod, tedy hajzlík. Nevím, co jste čekali, ale není uklizený a nevoní to zde.",
      "objects": [
        {
          "id": "zachod",
          "kind": "hotspot",
          "x": 1031,
          "y": 398,
          "w": 338,
          "h": 338,
          "hint": "No fuj, asi si umíš představit, jak vypadá takový záchod v době apokalypsy. Není to vůbec hezký pohled ani vůně... A každopádně není v něm nic, co by ti mohlo pomoci."
        },
        {
          "id": "toaletak",
          "kind": "hotspot",
          "x": 487,
          "y": 354,
          "w": 90,
          "h": 90,
          "hint": "Ano, rulička toaleťáku... ale není ti k užitku."
        },
        {
          "id": "blackie",
          "kind": "decor",
          "image": "blackie.gif",
          "x": 227,
          "y": 619,
          "w": 132,
          "hint": "Tak tam nesáhnu ani náhodou..."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K TREZORU",
          "to": "16"
        }
      ],
      "map": {
        "x": 1680,
        "y": 300
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_17.mp3",
        "hash": "e08v38",
        "chars": 120,
        "model": "eleven_v4"
      }
    },
    "18": {
      "name": "Hřbitov",
      "image": "18.jpg",
      "music": "end_of_days3.mp3",
      "description": "Hřbitov, místo, které nám připomíná, že prach jsme a v prach se obrátíme. Je zde mnoho náhrobků a mrazivé ticho. Ticho? Ne tak docela – z jednoho rozkopaného hrobu se hrabou obří mravenci a cvakají kusadly. O kousek dál je vidět jakási socha...",
      "objects": [
        {
          "id": "hrob",
          "kind": "hotspot",
          "x": 1084,
          "y": 391,
          "w": 96,
          "h": 96,
          "hint": "Na památku ChatGPT, Google Gemini, Anthropic Claude a MS Copilot. R.I.P."
        },
        {
          "id": "diraZad",
          "kind": "decor",
          "image": "hrob_dira.png",
          "x": 10,
          "y": 450,
          "w": 560,
          "className": "nohit"
        },
        {
          "kind": "decor",
          "className": "breathe m-twitch enemy",
          "hoverSound": "kudlanka.mp3",
          "id": "mravenec",
          "image": "mravenci_cb_trio.png",
          "x": 80,
          "y": 445,
          "w": 420,
          "hint": "Tři mravenci velcí jako psi se hrabou ven z rozkopaného hrobu. Kusadla cvakají. Tady už nikdo v pokoji neodpočívá.",
          "eyes": [
            {
              "x": 42.8,
              "y": 51.6,
              "s": 3.2,
              "c": "#ff2a1a"
            },
            {
              "x": 56.4,
              "y": 51.6,
              "s": 3.2,
              "c": "#ff2a1a"
            },
            {
              "x": 15.6,
              "y": 19.2,
              "s": 2.2,
              "c": "#ff2a1a"
            },
            {
              "x": 21.5,
              "y": 19.2,
              "s": 2.2,
              "c": "#ff2a1a"
            },
            {
              "x": 77.6,
              "y": 24,
              "s": 2.2,
              "c": "#ff2a1a"
            },
            {
              "x": 84.6,
              "y": 24,
              "s": 2.2,
              "c": "#ff2a1a"
            }
          ],
          "attack": {
            "mode": "stick",
            "sound": "kudlanka.mp3",
            "say": "hlas_zmizte.mp3",
            "hands": "cb",
            "flyImage": "mravenci_cb_skok.png",
            "flyRatio": 0.6666666666666666
          }
        },
        {
          "id": "diraPredek",
          "kind": "decor",
          "image": "hrob_dira_predek.png",
          "x": 10,
          "y": 450,
          "w": 560,
          "className": "nohit"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO BOČNÍ ULIČKY",
          "to": "9"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT K SOŠE",
          "to": "19"
        }
      ],
      "map": {
        "x": 960,
        "y": 500
      },
      "effects": [
        {
          "type": "fog",
          "intensity": 0.9
        },
        {
          "type": "ash",
          "intensity": 0.3
        }
      ],
      "voice": {
        "file": "room_18.mp3",
        "hash": "3r90v4",
        "chars": 244,
        "model": "eleven_v4"
      }
    },
    "19": {
      "name": "Socha anděla smrti",
      "image": "19.jpg",
      "music": "end_of_days3.mp3",
      "description": "Socha anděla smrti, který dohlíží na klid všech zesnulých.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "ZPĚT K HROBŮM",
          "to": "18"
        },
        {
          "id": "e2",
          "label": "JÍT K POLICEJNÍ STANICI",
          "to": "14"
        }
      ],
      "map": {
        "x": 1140,
        "y": 500
      },
      "effects": [
        {
          "type": "fog",
          "intensity": 0.9
        },
        {
          "type": "ash",
          "intensity": 0.3
        }
      ],
      "voice": {
        "file": "room_19.mp3",
        "hash": "qwapqf",
        "chars": 58,
        "model": "eleven_v4"
      }
    },
    "20": {
      "name": "Okraj města",
      "image": "20.jpg",
      "music": "end_of_days3.mp3",
      "description": "Po kolejích jsi došel až na okraj města, dál to může být docela nebezpečné.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE PO KOLEJÍCH KE KOSTŘE",
          "to": "8"
        },
        {
          "id": "e2",
          "label": "VYRAZIT DO PUSTINY",
          "to": "21"
        }
      ],
      "map": {
        "x": 1140,
        "y": 680
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_20.mp3",
        "hash": "rf9qth",
        "chars": 75,
        "model": "eleven_v4"
      }
    },
    "21": {
      "name": "Pustina (rozcestí)",
      "image": "21.jpg",
      "music": "endless_night.mp3",
      "description": "Pustina? Nebo spíš divočina? Nebezpečná, tajemná, smrtící, ale také nabízející mnoho odpovědí. U cesty se krčí něco, co vypadá jako kočka, a nepřátelsky si tě měří.<br> Kterou cestou se vydáš?",
      "objects": [
        {
          "id": "cat",
          "kind": "decor",
          "image": "cat.gif",
          "x": 330,
          "y": 545,
          "w": 125,
          "hint": "Na první pohled to vypadá jako kočka, na druhý pohled jde o chlupatou bestii s drápy a nepřátelským pohledem. Nehrál bych si s tím!",
          "className": "breathe ground enemy"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO MĚSTA",
          "to": "20"
        },
        {
          "id": "e2",
          "label": "VYRAZIT NA SEVER",
          "to": "30"
        },
        {
          "id": "e3",
          "label": "VYRAZIT NA ZÁPAD",
          "to": "50"
        },
        {
          "id": "e4",
          "label": "VYRAZIT NA VÝCHOD",
          "to": "40"
        }
      ],
      "map": {
        "x": 1320,
        "y": 760
      },
      "effects": [
        {
          "type": "redash",
          "intensity": 1
        },
        {
          "type": "embers",
          "intensity": 0.4
        }
      ],
      "voice": {
        "file": "room_21.mp3",
        "hash": "1ifozro",
        "chars": 188,
        "model": "eleven_v4"
      }
    },
    "22": {
      "name": "Před knihovnou",
      "image": "22.jpg",
      "music": "end_of_days3.mp3",
      "description": "Stojíš před budovou knihovny, centra poznání. Teda spíš jejími troskami... Moment – co to sakra je?! Na hromadě suti vlevo se krčí obří mravenec a pohupuje tykadly, jako by větřil. Snad si tě ještě nevšiml.",
      "objects": [
        {
          "id": "napisKnihovna",
          "kind": "hotspot",
          "x": 530,
          "y": 335,
          "w": 335,
          "h": 180,
          "hint": "AI NÁS NENAKRMÍ! ROJ NÁS SEŽERE! Někdo to napsal přes celé průčelí knihovny. Jaký roj?"
        },
        {
          "kind": "decor",
          "className": "breathe m-twitch ground enemy",
          "hoverSound": "kudlanka.mp3",
          "id": "mravenec",
          "image": "mravenec_cb3.png",
          "x": 40,
          "y": 520,
          "w": 300,
          "hint": "Mravenec se vztyčil na zadních a cvaká kusadly. Raději nedělej prudké pohyby.",
          "eyes": [
            {
              "x": 46.5,
              "y": 17.6,
              "s": 7,
              "c": "#ff2a1a"
            },
            {
              "x": 33.9,
              "y": 12.6,
              "s": 3.5,
              "c": "#ff2a1a"
            }
          ],
          "attack": {
            "mode": "stick",
            "sound": "kudlanka.mp3",
            "say": "hlas_ksa.mp3",
            "hands": "cb",
            "flyImage": "mravenec_cb_skok.png",
            "flyRatio": 0.6666666666666666
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "JÍT KE ŠKOLE",
          "to": "3"
        },
        {
          "id": "e2",
          "label": "VSTOUPIT DO KNIHOVNY",
          "to": "23"
        }
      ],
      "map": {
        "x": 600,
        "y": 180
      },
      "effects": [
        {
          "type": "ash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_22.mp3",
        "hash": "17ar12f",
        "chars": 206,
        "model": "eleven_v4"
      }
    },
    "23": {
      "name": "Knihovna",
      "image": "23.jpg",
      "music": "end_of_days3.mp3",
      "description": "Vstoupil jsi dovnitř knihovny... tedy toho, co z ní zbylo. Spousta knih ale katastrofu přežila, mohl bys zde najít mnoho odpovědí! Jen pozor – mezi rozházenými knihami se svíjí obří stonožka a z trámu tě pozoruje havran.",
      "objects": [
        {
          "id": "stonozka",
          "kind": "decor",
          "image": "stonozka_cb.png",
          "x": 20,
          "y": 610,
          "w": 400,
          "className": "ground enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Obří stonožka se prohrabává hromadou knih. Stovky nožiček šustí po stránkách. Asi ji literatura moc nezajímá.",
          "head": {
            "x": 76,
            "y": 24,
            "rx": 15,
            "ry": 26
          },
          "eyes": [
            {
              "x": 69.5,
              "y": 17.3,
              "s": 3.6,
              "c": "#62ff3a"
            },
            {
              "x": 78.5,
              "y": 16.3,
              "s": 3.6,
              "c": "#62ff3a"
            }
          ],
          "attack": {
            "mode": "reveal",
            "image": "stonozka_cb_koukne.png",
            "shake": false,
            "sound": "stonozka_plazeni.mp3"
          }
        },
        {
          "id": "knihy1",
          "kind": "hotspot",
          "x": 100,
          "y": 480,
          "w": 121,
          "h": 121,
          "hint": "Historie 2023-2030",
          "onHover": [
            {
              "actions": [
                {
                  "do": "setFlag",
                  "flag": "historie1",
                  "value": true
                }
              ]
            }
          ]
        },
        {
          "id": "knihy2",
          "kind": "hotspot",
          "x": 266,
          "y": 480,
          "w": 121,
          "h": 121,
          "hint": "Historie 2030-2035",
          "onHover": [
            {
              "actions": [
                {
                  "do": "setFlag",
                  "flag": "historie2",
                  "value": true
                }
              ]
            }
          ]
        },
        {
          "id": "knihy3",
          "kind": "hotspot",
          "x": 777,
          "y": 458,
          "w": 121,
          "h": 121,
          "hint": "Historie 2035-2040",
          "onHover": [
            {
              "actions": [
                {
                  "do": "setFlag",
                  "flag": "historie3",
                  "value": true
                }
              ]
            }
          ]
        },
        {
          "id": "knihy4",
          "kind": "hotspot",
          "x": 912,
          "y": 456,
          "w": 121,
          "h": 121,
          "hint": "Komenského sebrané spisy! Ty přežijí všechno!"
        },
        {
          "id": "knihy5",
          "kind": "hotspot",
          "x": 1049,
          "y": 456,
          "w": 121,
          "h": 121,
          "hint": "Kamasutra v době apokalyptické."
        },
        {
          "id": "knihy6",
          "kind": "hotspot",
          "x": 907,
          "y": 164,
          "w": 121,
          "h": 121,
          "hint": "Moderní kuchařka pro každého - jak uvařit bažiňáka na 10 způsobů."
        },
        {
          "id": "havran",
          "kind": "decor",
          "image": "raven.gif",
          "x": 1200,
          "y": 549,
          "w": 124,
          "hint": "Nikdy víc!",
          "hoverSound": "raven.mp3"
        },
        {
          "id": "binarybook",
          "kind": "item",
          "image": "binarybook.png",
          "x": 656,
          "y": 606,
          "w": 95,
          "pickup": "binarybook",
          "clickSound": "booksimple.mp3",
          "hint": "Na schodech leží tlustá knížka a na obale má nápis: Binární kód do každé rodiny."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VYJÍT Z KNIHOVNY",
          "to": "22"
        }
      ],
      "map": {
        "x": 780,
        "y": 120
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 1.3
        }
      ],
      "voice": {
        "file": "room_23.mp3",
        "hash": "onui5o",
        "chars": 220,
        "model": "eleven_v4"
      }
    },
    "25": {
      "name": "Recepce nemocnice",
      "image": "25.jpg",
      "music": "end_of_days3.mp3",
      "description": "Vstoupil jsi na recepci, je totálně zničena a samozřejmě zde nikdo není.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VYJÍT PŘED NEMOCNICI",
          "to": "2"
        },
        {
          "id": "e2",
          "label": "JÍT DO NEMOCNIČNÍHO POKOJE 1",
          "to": "26"
        }
      ],
      "map": {
        "x": 420,
        "y": -60
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.9
        }
      ],
      "voice": {
        "file": "room_25.mp3",
        "hash": "156ltg1",
        "chars": 72,
        "model": "eleven_v4"
      }
    },
    "26": {
      "name": "Nemocniční pokoj 1",
      "image": "26.jpg",
      "music": "end_of_days3.mp3",
      "description": "Špinavý neudržovaný nemocniční pokoj. Jen tu chybí živí pacienti. Ze stropu mezi postelemi visí slizký kokon.",
      "objects": [
        {
          "id": "kostra1",
          "kind": "hotspot",
          "x": 427,
          "y": 265,
          "w": 183,
          "h": 183,
          "hint": "Pacient je nezdravě vychrtlý a má velmi nízké BMI.",
          "clickSound": "kosti1.mp3"
        },
        {
          "id": "kostra2",
          "kind": "hotspot",
          "x": 951,
          "y": 271,
          "w": 183,
          "h": 183,
          "hint": "Pacient je jen kost a kůže... pokud si tedy odmyslíme tu kůži.",
          "clickSound": "kosti2.mp3"
        },
        {
          "id": "kokon",
          "kind": "decor",
          "image": "kokon_cb.png",
          "x": 640,
          "y": -40,
          "w": 200,
          "className": "m-sway",
          "hoverSound": "chapadla.mp3",
          "hint": "Ze stropu visí slizký kokon velký jako člověk. Uvnitř se cosi pomalu kroutí… Tak tohle se stalo s pacienty, kteří nezemřeli?",
          "attack": {
            "mode": "reveal",
            "dbl": true,
            "image": "kokon_cb_otevreny2.png",
            "sound": "chapadla.mp3"
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "JÍT NA RECEPCI",
          "to": "25"
        },
        {
          "id": "e2",
          "label": "JÍT DO NEMOCNIČNÍHO POKOJE 2",
          "to": "27"
        }
      ],
      "map": {
        "x": 600,
        "y": -120
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.8
        }
      ],
      "voice": {
        "file": "room_26.mp3",
        "hash": "5avgnc",
        "chars": 109,
        "model": "eleven_v4"
      }
    },
    "27": {
      "name": "Nemocniční pokoj 2",
      "image": "27.jpg",
      "music": "end_of_days3.mp3",
      "description": "Kupodivu tento nemocniční pokoj zůstal z velké části zachován. Po místnosti jsou rozházeny různé lahvičky od léčiv, vypadají však, že jsou prázdné a nepoužitelné.",
      "objects": [
        {
          "id": "lahvicka",
          "kind": "item",
          "image": "lahvicka.png",
          "x": 1342,
          "y": 688,
          "w": 50,
          "pickup": "lahvicka",
          "clickSound": "lahvicka.mp3",
          "hint": "Podívejme, lahvička... a dokonce obsahuje nějaké léky!"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "JÍT DO NEMOCNIČNÍHO POKOJE 1",
          "to": "26"
        },
        {
          "id": "e2",
          "label": "JÍT NA RECEPCI",
          "to": "25"
        }
      ],
      "map": {
        "x": 420,
        "y": -200
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_27.mp3",
        "hash": "y05pk",
        "chars": 162,
        "model": "eleven_v4"
      }
    },
    "30": {
      "name": "Severní cesta",
      "image": "30.jpg",
      "music": "endless_night.mp3",
      "description": "Severní cesta se proměnila v děsivou krajinu plnou toxického odpadu. Voda v kanálech se postupně mění v kyselinu, která je pro člověka smrtelně nebezpečná. Kolem jsou rezavé nádrže a potrubí, z nichž unikají nebezpečné látky. A přesto tu něco žije: nad kanálem krouží obří můra se slizem na rozedraných křídlech a na břehu číhá přikrčená strašilka, dlouhá jako člověk a tenká jako suchá větev.",
      "objects": [
        {
          "kind": "decor",
          "id": "kamenMech",
          "image": "kamen_mchovy.png",
          "x": 190,
          "y": 480,
          "w": 160,
          "className": "shade ground",
          "hint": "Balvan obrostlý slizkým mechem. Kořínky se do něj zakously jako prsty."
        },
        {
          "kind": "decor",
          "id": "mury",
          "image": "motyl_telo.png",
          "x": 445,
          "y": 75,
          "w": 400,
          "className": "m-fly enemy",
          "parts": [
            {
              "image": "motyl_kridla.png",
              "anim": "flapx",
              "px": 50.3,
              "py": 50,
              "under": true
            }
          ],
          "hoverSound": "mura.mp3",
          "hint": "Nad kanálem krouží obří můra. Z rozedraných křídel jí kape sliz a na každém má kresbu jako oko. Dívá se na tebe.",
          "drips": [
            {
              "x": 23,
              "y": 92
            },
            {
              "x": 32.5,
              "y": 94
            },
            {
              "x": 33,
              "y": 83
            },
            {
              "x": 55,
              "y": 91
            },
            {
              "x": 65,
              "y": 92
            },
            {
              "x": 76,
              "y": 85
            },
            {
              "x": 17.5,
              "y": 67
            },
            {
              "x": 84,
              "y": 67
            }
          ],
          "dripColor": "#8fb81c",
          "attack": {
            "mode": "miss",
            "sound": "mura_vypad.mp3",
            "say": "hlas_mura.mp3"
          }
        },
        {
          "kind": "decor",
          "id": "strasilka",
          "image": "strasilka_plazici.png",
          "x": 960,
          "y": 420,
          "w": 340,
          "className": "breathe ground enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Na břehu číhá přikrčená strašilka, dlouhá jako člověk. Tenká jako suchá větev, jen tykadla se pořád pohybují. Čeká, co vyleze z vody… nebo kdo přijde po cestě."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA ROZCESTÍ V PUSTINĚ",
          "to": "21"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT SEVERNÍ CESTOU",
          "to": "31"
        }
      ],
      "map": {
        "x": 1500,
        "y": 560
      },
      "effects": [
        {
          "type": "fallout",
          "intensity": 0.8
        },
        {
          "type": "fog",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_30.mp3",
        "hash": "n0xc30",
        "chars": 393,
        "model": "eleven_v4"
      }
    },
    "31": {
      "name": "Bažiny",
      "image": "31.jpg",
      "music": "endless_night.mp3",
      "description": "Bažiny. I v těchto nehostinných podmínkách si život našel svou cestičku... V kalné vodě leží mrtvá obří vosa a na břehu se rozvaluje slizký bažiňák podobný obří žábě. Kouká na tebe a mlaská.",
      "objects": [
        {
          "kind": "decor",
          "id": "kamenSvit",
          "image": "kamen_popraskany_svetelkujici.png",
          "x": 520,
          "y": 460,
          "w": 120,
          "className": "shade ground",
          "hint": "Puklinami v kameni prosvítá tyrkysová záře. Radši na to nesahej."
        },
        {
          "id": "bazinak",
          "kind": "decor",
          "image": "bazinna_zaba.png",
          "x": 930,
          "y": 560,
          "w": 240,
          "hint": "Bažiňák! Tlustý, slizký a celý zarostlý mechem. Cení zuby, ale je zcela neškodný – jen se tak tváří.",
          "hoverSound": "bazinak_kvak.mp3",
          "className": "breathe m-twitch ground enemy",
          "attack": {
            "mode": "splat"
          }
        },
        {
          "id": "mrtvaVosa",
          "kind": "decor",
          "image": "mrtvy_vosa.png",
          "x": 130,
          "y": 560,
          "w": 380,
          "className": "shade ground",
          "hint": "Mrtvá obří vosa napůl ponořená v jedovaté vodě. Křídla potrhaná, krunýř matný. I hmyz Roje tu umírá."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE Z BAŽIN NA SEVERNÍ CESTU",
          "to": "30"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT SEVERNÍ CESTOU",
          "to": "32"
        }
      ],
      "map": {
        "x": 1680,
        "y": 560
      },
      "effects": [
        {
          "type": "fallout",
          "intensity": 0.8
        },
        {
          "type": "fog",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_31.mp3",
        "hash": "103syi6",
        "chars": 190,
        "model": "eleven_v4"
      }
    },
    "32": {
      "name": "Mrtvé jezírko s letadlem",
      "image": "32locked.jpg",
      "music": "endless_night.mp3",
      "description": "Stojíš u mrtvého jezírka. Před tebou leží opuštěné, zrezivělé letadlo, jehož trup je pokryt mechem. Křídla jsou poškozená a motor je nefunkční. Všude kolem jsou zbytky mrtvých stromů, jejich siluety se ztrácejí v mlze. Ale nejsi tu sám: kolem letadla se z bahna vynořují bažiňáci. Jeden u stromů, další na břehu a v mělčině se převaluje třetí – placatý a rozplizlý jako obří žába.",
      "objects": [
        {
          "id": "bublina",
          "kind": "decor",
          "image": "bublina.gif",
          "x": 786,
          "y": 637,
          "w": 61
        },
        {
          "id": "bublina2",
          "kind": "decor",
          "image": "bublina.gif",
          "x": 345,
          "y": 647,
          "w": 51
        },
        {
          "id": "bublina3",
          "kind": "decor",
          "image": "bublina2.gif",
          "x": 751,
          "y": 594,
          "w": 51
        },
        {
          "id": "bazinak2",
          "kind": "decor",
          "image": "rostlinny_bazinak.png",
          "x": 50,
          "y": 400,
          "w": 120,
          "hint": "Další bažiňák – tenhle vypadá jako chodící trs rákosí. Z hlavy mu rostou orobince. Neškodný, jen zvědavý.",
          "className": "breathe ground enemy",
          "hoverSound": "bazinak_kvak.mp3",
          "attack": {
            "mode": "mud",
            "say": "hlas_potvora.mp3"
          }
        },
        {
          "id": "dvere",
          "kind": "hotspot",
          "x": 480,
          "y": 362,
          "w": 143,
          "h": 143,
          "hint": "Vstupní dveře do letadla. Jsou uzavřené silnými kovovými pláty, které jsou upevněny velkými šrouby."
        },
        {
          "id": "vrtule",
          "kind": "hotspot",
          "x": 771,
          "y": 445,
          "w": 143,
          "h": 143,
          "hint": "Vrtule... tahle už se ale nikdy neroztočí."
        },
        {
          "id": "vrtule2",
          "kind": "hotspot",
          "x": 264,
          "y": 402,
          "w": 143,
          "h": 143,
          "hint": "Přední vrtule je rozsekaná."
        },
        {
          "kind": "decor",
          "id": "bazinak4",
          "image": "bazinak.png",
          "x": 1285,
          "y": 365,
          "w": 115,
          "className": "breathe m-twitch ground enemy",
          "hint": "Další bažiňák. Stojí na břehu, slizký jako mokrý mech, a cení na tebe zuby.",
          "attack": {
            "mode": "mud",
            "say": "hlas_potvora.mp3"
          }
        },
        {
          "kind": "decor",
          "id": "bazinak5",
          "image": "bazinna_zaba.png",
          "x": 1075,
          "y": 612,
          "w": 215,
          "flip": true,
          "className": "breathe m-twitch ground enemy",
          "hint": "Z mělčiny se vynořil další bažiňák – placatější, rozplizlý, s tlamou plnou zubů. Sliz z něj kape zpátky do jezírka. Radši k němu nechoď blíž.",
          "attack": {
            "mode": "splat"
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K BAŽINÁM",
          "to": "31"
        },
        {
          "id": "letadlo",
          "label": "VLÉZT DO LETADLA",
          "to": "33",
          "hidden": true
        },
        {
          "id": "sever",
          "label": "POKRAČOVAT NA SEVER ZA BAŽINY",
          "to": "34",
          "hidden": true
        }
      ],
      "map": {
        "x": 1860,
        "y": 560
      },
      "effects": [
        {
          "type": "fallout",
          "intensity": 0.8
        },
        {
          "type": "fog",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_32.mp3",
        "hash": "vjl3b7",
        "chars": 380,
        "model": "eleven_v4"
      }
    },
    "33": {
      "name": "Uvnitř letadla",
      "image": "33.jpg",
      "music": "endless_night.mp3",
      "description": "Jsi uvnitř letadla, tedy aspoň toho, co z něj zbylo. V kokpitu visí obří vosí hnízdo a hlasitě bzučí. Za ním cosi modře světélkuje.",
      "objects": [
        {
          "id": "kapitan",
          "kind": "hotspot",
          "x": 647,
          "y": 600,
          "w": 200,
          "h": 200,
          "hint": "Lidské ostatky... pravděpodobně kapitána letadla."
        },
        {
          "id": "cepice",
          "kind": "item",
          "image": "cepice.png",
          "x": 857,
          "y": 596,
          "w": 98,
          "rotate": 20,
          "pickup": "cepice",
          "hint": "Kapitánská čepice"
        },
        {
          "id": "hnizdo",
          "kind": "decor",
          "image": "vosi_hnizdo.png",
          "x": 500,
          "y": 110,
          "w": 320,
          "hoverSound": "bzuceni.mp3",
          "hint": "Obří vosí hnízdo. Bzučí to v něm jako v úle… jen je každá vosa velká jako kočka. Za hnízdem něco modře světélkuje."
        },
        {
          "id": "clanek",
          "kind": "item",
          "image": "item_clanek.png",
          "x": 700,
          "y": 400,
          "w": 70,
          "hidden": true,
          "pickup": "clanek",
          "hint": "Energetický článek z nouzového zdroje letadla!"
        },
        {
          "id": "vosa",
          "kind": "decor",
          "image": "vosa_trup.png",
          "x": 800,
          "y": 230,
          "w": 330,
          "className": "m-fly enemy",
          "hoverSound": "bzuceni.mp3",
          "hint": "Obří vosa hlídá hnízdo. Žihadlo dlouhé jako nůž. Holýma rukama ji nezaženeš.",
          "parts": [
            {
              "image": "vosa_kridla_v.png",
              "anim": "flap",
              "px": 41,
              "py": 25.6,
              "under": true
            },
            {
              "image": "vosa_noha1.png",
              "anim": "dangle",
              "px": 30.7,
              "py": 51.6,
              "under": true
            },
            {
              "image": "vosa_noha2.png",
              "anim": "dangle",
              "px": 50,
              "py": 57,
              "under": true
            },
            {
              "image": "vosa_noha3.png",
              "anim": "dangle",
              "px": 37.4,
              "py": 54
            },
            {
              "image": "vosa_noha4.png",
              "anim": "dangle",
              "px": 44.6,
              "py": 57.7
            },
            {
              "image": "vosa_noha5.png",
              "anim": "dangle",
              "px": 53.1,
              "py": 58.6
            }
          ],
          "attack": {
            "mode": "miss",
            "sound": "vosa_vypad.mp3",
            "say": "hlas_uff.mp3"
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VYLÉZT Z LETADLA K JEZÍRKU",
          "to": "32"
        }
      ],
      "map": {
        "x": 2040,
        "y": 560
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.8
        }
      ],
      "voice": {
        "file": "room_33.mp3",
        "hash": "1ooaad5",
        "chars": 131,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_33_uq5tp3.mp3",
          "hash": "uq5tp3",
          "chars": 86,
          "model": "eleven_v4"
        }
      ]
    },
    "34": {
      "name": "Bunkr Sever",
      "image": "34.jpg",
      "music": "Whispering Shadows.mp3",
      "description": "Za bažinami, napůl zapadlý v rašelině, stojí vstup do dalšího bunkru. Na pancéřových dveřích někdo načmáral: ŽIJEME. U dveří visí interkom s blikající zelenou kontrolkou. Nejsi tu ale sám – u dveří se kroutí bahenní červ s rukama a po hrbu bunkru šplhá obří strašilka.",
      "objects": [
        {
          "id": "interkom",
          "kind": "hotspot",
          "x": 1010,
          "y": 370,
          "w": 150,
          "h": 180,
          "hint": "Interkom. Zelená kontrolka bliká – někdo uvnitř poslouchá!",
          "onClick": [
            {
              "when": [
                {
                  "has": "feromon"
                }
              ],
              "actions": [
                {
                  "do": "sound",
                  "file": "opendoor.mp3"
                },
                {
                  "do": "ending",
                  "ending": "feromon"
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "sound",
                  "file": "radio_sever.mp3",
                  "duck": true
                },
                {
                  "do": "message",
                  "text": "Z interkomu zachrastí hlas: <span class=\"hl\">„Stůj! Kdo jsi? … Ne, neotevřeme. Roj umí být chytrý, nevíme, co jsi zač.“</span><br><br>Chvíle ticha, pak tišeji: <span class=\"hl\">„Jestli jsi opravdu člověk a chceš pomoct… najdi feromon. Pojistku Projektu Roj. Vyrábělo se to v biologické laboratoři na západě. Jenže bez vzorku z královny Roje to nikdo nevyrobí. Přines feromon a otevřeme.“</span>"
                },
                {
                  "do": "setFlag",
                  "flag": "severMluvil",
                  "value": true
                }
              ]
            }
          ]
        },
        {
          "id": "bazinak3",
          "kind": "decor",
          "image": "bahenni_cerv.png",
          "x": 1235,
          "y": 445,
          "w": 150,
          "className": "breathe m-twitch ground enemy",
          "hoverSound": "bazinak_kvak.mp3",
          "hint": "Bahenní bažiňák – připomíná obří žížalu s rukama. Kouká na dveře bunkru stejně jako ty. Že by taky chtěl dovnitř?",
          "attack": {
            "mode": "mud",
            "say": "hlas_potvora.mp3"
          },
          "flip": true
        },
        {
          "kind": "decor",
          "id": "strasilka2",
          "image": "strasilka_splhajici.png",
          "x": 255,
          "y": 60,
          "w": 250,
          "rotate": 16,
          "className": "breathe enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Po hrbu bunkru šplhá obří strašilka. Dlouhá jako člověk, tenká jako suchá větev – a tykadly ohmatává mech, jako by hledala cestu dovnitř.",
          "attack": {
            "mode": "miss",
            "sound": "kudlanka.mp3",
            "say": "hlas_strasilka.mp3"
          }
        },
        {
          "kind": "decor",
          "id": "kamenVrstva",
          "image": "kamen_vrstveny.png",
          "x": 1190,
          "y": 560,
          "w": 170,
          "className": "shade ground",
          "hint": "Vrstevnatý kámen porostlý mechem, ze kterého kape sliz."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K JEZÍRKU S LETADLEM",
          "to": "32"
        }
      ],
      "map": {
        "x": 1860,
        "y": 400
      },
      "effects": [
        {
          "type": "fog",
          "intensity": 0.6
        },
        {
          "type": "fallout",
          "intensity": 0.27
        }
      ],
      "voice": {
        "file": "room_34.mp3",
        "hash": "1wx5lcv",
        "chars": 268,
        "model": "eleven_v4"
      }
    },
    "40": {
      "name": "Východní cesta",
      "image": "40.jpg",
      "music": "The Last Bow.mp3",
      "description": "Východní cesta se vine skrz vyprahlou poušť, kde slunce nemilosrdně pálí a teplota je nesnesitelná. Pouze pár odolných keřů a suchých stromů vzdoruje extrémním podmínkám. Půda je popraskaná a vyschlá, zcela bez vody. U cesty leží uschlá mrtvola obří kudlanky. A v dálce mezi kameny se krčí zubatá bestie a hladově cvaká tlamou.",
      "objects": [
        {
          "id": "bestie",
          "kind": "decor",
          "image": "bestie_tlama_zavrena.png",
          "x": 260,
          "y": 355,
          "w": 210,
          "className": "ground enemy",
          "hoverSound": "vrceni2.mp3",
          "hint": "V dálce se mezi kameny přikrčila zubatá bestie a hladově cvaká tlamou naprázdno. Dál na východ jich bude víc…",
          "frames": [
            "bestie_tlama_privrena.png",
            "bestie_tlama_otevrena.png"
          ],
          "frameHold": 0.35
        },
        {
          "id": "mrtvaKudlanka",
          "kind": "decor",
          "image": "mrtvy_kudlanka.png",
          "x": 880,
          "y": 560,
          "w": 480,
          "hint": "Uschlá mrtvá kudlanka, velká jako auto. Leží na zádech, nohy zkroucené k nebi. Slunce z ní udělalo prázdnou skořápku.",
          "className": "ground"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA ZÁPAD, NA ROZCESTÍ",
          "to": "21"
        },
        {
          "id": "e2",
          "label": "DÁLE NA VÝCHOD",
          "to": "41"
        }
      ],
      "map": {
        "x": 1500,
        "y": 760
      },
      "effects": [
        {
          "type": "dust",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_40.mp3",
        "hash": "lzkmwk",
        "chars": 327,
        "model": "eleven_v4"
      }
    },
    "41": {
      "name": "Klikatá cesta",
      "image": "41.jpg",
      "music": "The Last Bow.mp3",
      "description": "Cesta se dále klikatí. U cesty slídí obří rezavý mravenec a asi sto metrů na jih je patrný další pohyb. Že by tu přeci jen něco žilo?",
      "objects": [
        {
          "id": "mravenec",
          "kind": "decor",
          "image": "mravenec_komiks_telo.png",
          "x": 110,
          "y": 510,
          "w": 340,
          "className": "breathe m-skitter ground enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Obří rezavý mravenec slídí u cesty a cvaká kusadly. Zatím si tě nevšiml.",
          "attack": {
            "mode": "shoo",
            "sound": "kudlanka.mp3",
            "say": "hlas_ksa.mp3"
          },
          "parts": [
            {
              "image": "mravenec_kusadlo_l.png",
              "anim": "pinch",
              "px": 56.7,
              "py": 39.1
            },
            {
              "image": "mravenec_kusadlo_p.png",
              "anim": "pinchr",
              "px": 75.5,
              "py": 38.7
            }
          ]
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE ZPĚT NA ZÁPAD",
          "to": "40"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT DÁL NA VÝCHOD",
          "to": "42"
        },
        {
          "id": "e3",
          "label": "VYDAT SE NA JIH",
          "to": "47"
        }
      ],
      "map": {
        "x": 1680,
        "y": 760
      },
      "effects": [
        {
          "type": "dust",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_41.mp3",
        "hash": "aohury",
        "chars": 133,
        "model": "eleven_v4"
      }
    },
    "42": {
      "name": "Konec cesty",
      "image": "42.jpg",
      "music": "The Last Bow.mp3",
      "description": "Cesta najednou skončila. Nad obzorem se vlní hnědé mračno – obrovský roj sarančat. V suché trávě u cesty sedí obří kobylka a ostražitě natáčí tykadla. Ale v dáli jakoby stála nějaká stavba... To by chtělo prozkoumat!",
      "objects": [
        {
          "id": "kobylka",
          "kind": "decor",
          "image": "kobylka_telo.png",
          "x": 110,
          "y": 430,
          "w": 480,
          "className": "breathe m-twitch m-lunge ground enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Obří kobylka s ostnatýma nohama. Zatím jen nehybně pozoruje obzor… ale ty zadní nohy umí skočit desítky metrů. Nedělej prudké pohyby.",
          "head": {
            "x": 22,
            "y": 36,
            "rx": 16,
            "ry": 24
          },
          "parts": [
            {
              "image": "kobylka_noha.png",
              "anim": "kick",
              "px": 57,
              "py": 63
            }
          ],
          "attack": {
            "mode": "stick",
            "fly": true,
            "sound": "bzuceni.mp3",
            "say": "hlas_fuj.mp3",
            "flyImage": "kobylka_nalet.png",
            "flyRatio": 0.624375,
            "flyParts": [
              {
                "image": "kobylka_nalet_kridla.png",
                "anim": "flapxf",
                "px": 50,
                "py": 30,
                "under": true
              }
            ]
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA ZÁPAD, NA KLIKATOU CESTU",
          "to": "41"
        },
        {
          "id": "e2",
          "label": "POKRAČOVAT KE STAVBĚ",
          "to": "43"
        }
      ],
      "map": {
        "x": 1860,
        "y": 720
      },
      "effects": [
        {
          "type": "dust",
          "intensity": 0.7
        },
        {
          "type": "swarm",
          "intensity": 1
        }
      ],
      "voice": {
        "file": "room_42.mp3",
        "hash": "124tzam",
        "chars": 216,
        "model": "eleven_v4"
      }
    },
    "43": {
      "name": "Stavba v dálce",
      "image": "43.jpg",
      "music": "The Last Bow.mp3",
      "description": "Stavba, skutečná lidská stavba! Možná nějaký bunkr! Třeba někdo přežil! Mezi kameny se pomalu plazí pancéřovaný brouk velký jako tank.",
      "objects": [
        {
          "id": "broukPancir",
          "kind": "decor",
          "image": "brouk_pancir.png",
          "x": 250,
          "y": 540,
          "w": 330,
          "className": "breathe m-crawl ground enemy",
          "hoverSound": "brouk_pancir.mp3",
          "hint": "Pancéřovaný brouk velký jako tank. Rudé oči, klepeta jako kleště. Pomalu se plazí mezi kameny – zatím o tobě neví.",
          "head": {
            "x": 22,
            "y": 45,
            "rx": 17,
            "ry": 26
          },
          "attack": {
            "mode": "stick",
            "sound": "brouk_vypad.mp3",
            "flyImage": "brouk_spodek_telo.png",
            "flyRatio": 0.64,
            "flyParts": [
              {
                "image": "brouk_spodek_noha_l1.png",
                "anim": "scrab",
                "px": 37.3,
                "py": 32.9,
                "under": true
              },
              {
                "image": "brouk_spodek_noha_l2.png",
                "anim": "scrab",
                "px": 35.7,
                "py": 46.9,
                "under": true
              },
              {
                "image": "brouk_spodek_noha_l3.png",
                "anim": "scrab",
                "px": 38.3,
                "py": 60.8,
                "under": true
              },
              {
                "image": "brouk_spodek_noha_p1.png",
                "anim": "scrab",
                "px": 62.7,
                "py": 32.9,
                "under": true
              },
              {
                "image": "brouk_spodek_noha_p2.png",
                "anim": "scrab",
                "px": 64.3,
                "py": 46.9,
                "under": true
              },
              {
                "image": "brouk_spodek_noha_p3.png",
                "anim": "scrab",
                "px": 61.7,
                "py": 60.8,
                "under": true
              },
              {
                "image": "brouk_spodek_tykadlo_l.png",
                "anim": "wiggle",
                "px": 40.8,
                "py": 8,
                "under": true
              },
              {
                "image": "brouk_spodek_tykadlo_p.png",
                "anim": "wiggle",
                "px": 59.2,
                "py": 8,
                "under": true
              }
            ],
            "say": "hlas_slez.mp3"
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA KONEC CESTY",
          "to": "42"
        },
        {
          "id": "e2",
          "label": "VYRAZIT KE STAVBĚ",
          "to": "44"
        }
      ],
      "map": {
        "x": 2040,
        "y": 720
      },
      "effects": [
        {
          "type": "dust",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_43.mp3",
        "hash": "1otv8n9",
        "chars": 134,
        "model": "eleven_v4"
      }
    },
    "44": {
      "name": "Před bunkrem",
      "image": "44.jpg",
      "music": "The Last Bow.mp3",
      "description": "Stojíš před bunkrem. Jeho vstupní hala je otevřena, takže by se do něj možná dalo vstoupit. Před vchodem hlídkuje černý mravenec s rudýma očima.",
      "objects": [
        {
          "id": "mravenecZly",
          "kind": "decor",
          "image": "mravenec_zly.png",
          "x": 1030,
          "y": 540,
          "w": 380,
          "className": "breathe m-crawl ground enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Černý mravenec s rudě žhnoucíma očima hlídkuje před bunkrem. Kusadla má jako dvě kosy.",
          "attack": {
            "mode": "stick",
            "sound": "kudlanka.mp3",
            "say": "hlas_ksa.mp3",
            "flyImage": "mravenec_spodek_telo.png",
            "flyRatio": 0.6666666666666666,
            "flyParts": [
              {
                "image": "mravenec_spodek_noha_l1.png",
                "anim": "scrab",
                "px": 39.1,
                "py": 46.9,
                "under": true
              },
              {
                "image": "mravenec_spodek_noha_l2.png",
                "anim": "scrab",
                "px": 44.9,
                "py": 53.2,
                "under": true
              },
              {
                "image": "mravenec_spodek_noha_l3.png",
                "anim": "scrab",
                "px": 44.9,
                "py": 58.6,
                "under": true
              },
              {
                "image": "mravenec_spodek_noha_p1.png",
                "anim": "scrab",
                "px": 60.9,
                "py": 46.9,
                "under": true
              },
              {
                "image": "mravenec_spodek_noha_p2.png",
                "anim": "scrab",
                "px": 55.1,
                "py": 53.2,
                "under": true
              },
              {
                "image": "mravenec_spodek_noha_p3.png",
                "anim": "scrab",
                "px": 55.1,
                "py": 58.6,
                "under": true
              },
              {
                "image": "mravenec_spodek_tykadlo_l.png",
                "anim": "wiggle",
                "px": 38.4,
                "py": 6.3,
                "under": true
              },
              {
                "image": "mravenec_spodek_tykadlo_p.png",
                "anim": "wiggle",
                "px": 61.6,
                "py": 6.3,
                "under": true
              }
            ]
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VZDÁLIT SE OD BUNKRU",
          "to": "43"
        },
        {
          "id": "e2",
          "label": "VSTOUPIT DO BUNKRU",
          "to": "45"
        }
      ],
      "map": {
        "x": 2220,
        "y": 720
      },
      "effects": [
        {
          "type": "dust",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_44.mp3",
        "hash": "3o07wm",
        "chars": 144,
        "model": "eleven_v4"
      }
    },
    "45": {
      "name": "Vstupní hala bunkru",
      "image": "45.jpg",
      "music": "The Last Bow.mp3",
      "description": "Vstoupil jsi do vstupní haly bunkru. Vidíš řadu přístrojů, které dosud fungují, a také masivní dveře, které chrání vstup do dalších částí bunkru.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VYJÍT Z BUNKRU VEN",
          "to": "44"
        },
        {
          "id": "e2",
          "label": "JÍT KE DVEŘÍM",
          "to": "46"
        }
      ],
      "map": {
        "x": 2400,
        "y": 720
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.6
        },
        {
          "type": "electric",
          "intensity": 0.8
        }
      ],
      "voice": {
        "file": "room_45.mp3",
        "hash": "12c9g16",
        "chars": 145,
        "model": "eleven_v4"
      }
    },
    "46": {
      "name": "Dveře bunkru",
      "image": "46.jpg",
      "music": "The Last Bow.mp3",
      "description": "Jakmile jsi se přiblížil ke dveřím, rozsvítilo se na nich červené světlo. Zároveň se ze zdi vysunul panel, který požaduje, abys zadal heslo.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO VSTUPNÍ HALY",
          "to": "45"
        },
        {
          "id": "vstup",
          "label": "PROJÍT DVEŘMI DO BUNKRU",
          "to": "60",
          "hidden": true
        }
      ],
      "map": {
        "x": 2580,
        "y": 720
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.5
        },
        {
          "type": "electric",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_46.mp3",
        "hash": "tzedqk",
        "chars": 140,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_46_1q0tx1b.mp3",
          "hash": "1q0tx1b",
          "chars": 50,
          "model": "eleven_v4"
        }
      ]
    },
    "47": {
      "name": "Zubaté bestie",
      "image": "47.jpg",
      "music": "The Last Bow.mp3",
      "description": "A sakra, cestu hlídají nějaké dvě zubaté bestie. Nejsem si jist, jestli pokračovat dál...",
      "objects": [
        {
          "id": "zubatec1",
          "kind": "decor",
          "image": "bestie_hlava_nizko.png",
          "x": 180,
          "y": 330,
          "w": 400,
          "hoverSound": "vrceni.mp3",
          "hint": "Odporná, hladová, zmutovaná bestie, která žije v poušti... Nezahrával bych si s ní!",
          "className": "ground enemy"
        },
        {
          "id": "zubatec2",
          "kind": "decor",
          "image": "zubata_bestie_zavrena.png",
          "x": 660,
          "y": 380,
          "w": 220,
          "hoverSound": "vrceni2.mp3",
          "hint": "Bestie vypadá dost hladově!",
          "className": "ground enemy",
          "flip": true,
          "frames": [
            "zubata_bestie_1.png"
          ],
          "frameHold": 0.9
        },
        {
          "id": "spi1",
          "kind": "decor",
          "image": "zubata_prisera_spi.png",
          "x": 250,
          "y": 565,
          "w": 420,
          "hidden": true,
          "className": "breathe ground",
          "hoverSound": "chrapani.mp3",
          "hint": "Spinká... jako by ho do vody hodil.",
          "snore": "CHRRR…",
          "snoreX": 80,
          "snoreY": 22
        },
        {
          "id": "spi2",
          "kind": "decor",
          "image": "zubata_prisera_spi.png",
          "x": 680,
          "y": 490,
          "w": 220,
          "flip": true,
          "hidden": true,
          "className": "breathe ground",
          "hoverSound": "chrapani.mp3",
          "hint": "Krásně spinká...",
          "snore": "BZZZ…",
          "snoreX": 80,
          "snoreY": 22
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA SEVER, NA KLIKATOU CESTU",
          "to": "41"
        },
        {
          "id": "odvazne",
          "label": "ODVÁŽNĚ POKRAČOVAT DÁL",
          "actions": [
            {
              "do": "death",
              "text": "To nebyl dobrý nápad, zubaté bestie se na tebe vrhly a svými ostrými zuby a drápy tě rozcupovaly na malé kousíčky. <br>Tady tvá cesta končí."
            }
          ]
        },
        {
          "id": "bezpecne",
          "label": "POKRAČOVAT BEZPEČNĚ DÁL",
          "to": "48",
          "hidden": true
        }
      ],
      "map": {
        "x": 1680,
        "y": 920
      },
      "effects": [
        {
          "type": "dust",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_47.mp3",
        "hash": "13xsbvq",
        "chars": 89,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_47_1ed3us7.mp3",
          "hash": "1ed3us7",
          "chars": 47,
          "model": "eleven_v4"
        }
      ]
    },
    "48": {
      "name": "Hromada šrotu",
      "image": "48.jpg",
      "music": "The Last Bow.mp3",
      "description": "Tady už jsou vidět známky lidské činnosti, především obří hromada nejrůznějších součástek, drátů, jedním slovem šrotu. Třeba by se mezi tím šrotem dalo najít něco užitečného.",
      "objects": [
        {
          "id": "robot",
          "kind": "decor",
          "image": "robot_sedici.png",
          "x": 806,
          "y": 477,
          "w": 383,
          "hint": "Neuvěřitelné, pokročilý humanoidní robot Alfa druhé generace v dobrém stavu! Jenom teď nefunguje, protože mu došla energie.",
          "className": "ground"
        },
        {
          "id": "robotb",
          "kind": "decor",
          "image": "robot_stojici.gif",
          "x": 870,
          "y": 295,
          "w": 290,
          "hidden": true,
          "hint": "Robot Alfa druhé generace. Stojí, oči mu svítí, ale nic nedělá – jako by na něco čekal.",
          "onClick": [
            {
              "when": [
                {
                  "flag": "robotVelitel"
                },
                {
                  "notFlag": "robotOpraven"
                }
              ],
              "actions": [
                {
                  "do": "puzzle",
                  "title": "PAMĚŤOVÉ JÁDRO ALFA-2",
                  "text": "Servisní štítek na vnitřní straně krytu (napůl smytý slizem):<br>⚡ NAPÁJENÍ … červený<br>⇄ DATA … modrý<br>⏚ ZEMĚNÍ … žlutý<br>◉ SENZORY … zelený<br>▦ PAMĚŤ … <span class=\"smudge\">▒▒▒▒▒</span>",
                  "wires": "červená:⚡, modrá:⇄, žlutá:⏚, zelená:◉, bílá:▦",
                  "solvedText": "Jádro naběhlo! Robot ožívá…",
                  "onSolve": [
                    {
                      "do": "sound",
                      "file": "roboton.mp3"
                    },
                    {
                      "do": "sound",
                      "file": "zaznam_alfa.mp3",
                      "duck": true
                    },
                    {
                      "do": "message",
                      "text": "<span class=\"hl\">Poslední kabel zapadl na místo. Robotovi se rozsvítily oči a z reproduktoru se ozval ženský hlas – záznam z paměťového jádra:</span><br><i>„Tady Dr. Jana Zvědavá, 14. 3. 2038. Alfo, jestli tohle někdo uslyší… Projekt Roj se vymkl kontrole. Larva ROJ-01 utekla z inkubátoru. Hmyz Roje nesnáší ultrazvuk. A jeho královna, Matka, má žlázu, ze které se dá vyrobit sterilizační feromon. Alfo… chraň každého, kdo přežil.“</i><br>„ROZKAZ PŘIJAT, VELITELI,“ zaskřípal robot. „PŮJDU S VÁMI.“"
                    },
                    {
                      "do": "setFlag",
                      "flag": "robotOpraven",
                      "value": true
                    },
                    {
                      "do": "setFlag",
                      "flag": "robotDoprovod",
                      "value": true
                    },
                    {
                      "do": "setFlag",
                      "flag": "datumRoj",
                      "value": true
                    },
                    {
                      "do": "setFlag",
                      "flag": "rojZaznam",
                      "value": true
                    },
                    {
                      "do": "animate",
                      "object": "robotb",
                      "dx": -700,
                      "dy": 0,
                      "duration": 2600,
                      "hideAfter": true
                    },
                    {
                      "do": "setDescription",
                      "text": "Hromada šrotu. Kde stál robot Alfa, zbyly jen stopy v prachu – teď jde s tebou."
                    }
                  ]
                }
              ]
            },
            {
              "when": [
                {
                  "flag": "robotOpraven"
                }
              ],
              "actions": [
                {
                  "do": "message",
                  "text": "„ČEKÁM NA ROZKAZY, VELITELI.“"
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "sound",
                  "file": "roboton.mp3"
                },
                {
                  "do": "message",
                  "text": "<i>„ALFA-2 V PROVOZU. KRITICKÉ POŠKOZENÍ PAMĚŤOVÉHO JÁDRA. SERVISNÍ PŘÍSTUP POUZE PRO VELITELE.“</i><br>Robot si tě pozorně prohlíží. Jeho oči se zastaví na tvé hlavě, jako by tam něco hledal… Nějaké hodnostní označení?"
                }
              ]
            }
          ],
          "className": "ground"
        },
        {
          "id": "ultrazvukova",
          "kind": "item",
          "image": "ultrazvukova.gif",
          "x": 134,
          "y": 634,
          "w": 127,
          "pickup": "ultrazvukova",
          "hint": "To vypadá jako něco, co umí generovat vysokofrekvenční zvukové vlny!"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE KE SPÍCÍM POTVORÁM",
          "to": "47"
        }
      ],
      "map": {
        "x": 1860,
        "y": 920
      },
      "voice": {
        "file": "room_48.mp3",
        "hash": "4hcxm",
        "chars": 174,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_48_nwabgs.mp3",
          "hash": "nwabgs",
          "chars": 79,
          "model": "eleven_v4"
        }
      ]
    },
    "50": {
      "name": "Západ – lávové peklo",
      "image": "50.jpg",
      "music": "endless_night.mp3",
      "description": "Jedním slovem peklo. Všude kolem vytéká na povrch láva a likviduje vše, co jí přijde do cesty. Pokračovat můžeš po zbytcích silnice, ale není jisté, jak daleko se dostaneš. Silnice, kdysi znamení civilizace, se nyní mění v nebezpečnou stezku skrz peklo. Každý krok může být poslední, ale naděje na záchranu lidstva tě pohání vpřed.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA ROZCESTÍ V PUSTINĚ",
          "to": "21"
        },
        {
          "id": "e2",
          "label": "DÁLE PO ZBYTCÍCH SILNICE",
          "to": "51"
        }
      ],
      "map": {
        "x": 1320,
        "y": 1000
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_50.mp3",
        "hash": "148r2l6",
        "chars": 331,
        "model": "eleven_v4"
      }
    },
    "51": {
      "name": "Zbytky silnice",
      "image": "52.jpg",
      "music": "endless_night.mp3",
      "description": "Láva, horko, ani stopy po civilizaci. Civilizace, jak ji známe, je pryč. V této pustině je jedinou nadějí pokračovat vpřed, navzdory všem překážkám, s vírou v nalezení záchrany.",
      "objects": [
        {
          "id": "jiskry7",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 816,
          "y": 121,
          "w": 500
        },
        {
          "id": "jiskry8",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 228,
          "y": 92,
          "w": 500,
          "flip": true
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA ZAČÁTEK ZÁPADNÍ SILNICE",
          "to": "50"
        },
        {
          "id": "e2",
          "label": "DÁLE PO ZBYTCÍCH SILNICE",
          "to": "52"
        },
        {
          "id": "e3",
          "label": "VYDAT SE MIMO SILNICI",
          "to": "54"
        }
      ],
      "map": {
        "x": 1320,
        "y": 1160
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_51.mp3",
        "hash": "v6f9vn",
        "chars": 177,
        "model": "eleven_v4"
      }
    },
    "52": {
      "name": "Vraky u silnice",
      "image": "51.jpg",
      "music": "endless_night.mp3",
      "description": "Pokračuješ dál... Pořád to ještě jde... U cesty vidíš zbytky vraků dopravních prostředků.",
      "objects": [
        {
          "id": "jiskry6",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 816,
          "y": 121,
          "w": 500
        },
        {
          "id": "motorka",
          "kind": "hotspot",
          "x": 1020,
          "y": 461,
          "w": 278,
          "h": 278,
          "hint": "Slušná mašina, dnes už je ale pořádně rezavá a jezdit se na ní nedá."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K ODBOČCE ZE SILNICE",
          "to": "51"
        },
        {
          "id": "e2",
          "label": "DÁLE PO ZBYTCÍCH SILNICE",
          "to": "53"
        }
      ],
      "map": {
        "x": 1140,
        "y": 1260
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_52.mp3",
        "hash": "xnif3k",
        "chars": 89,
        "model": "eleven_v4"
      }
    },
    "53": {
      "name": "Lávová řeka",
      "image": "53.jpg",
      "music": "endless_night.mp3",
      "description": "Dál už to skutečně nejde. Láva se rozlila všude kolem a pohltila poslední zbytky silnice, která se změnila v neprostupnou řeku žhnoucího kamene. A v ní dokonce uvízlo vozidlo, které se snažilo uprchnout před apokalypsou.",
      "objects": [
        {
          "id": "flames2",
          "kind": "decor",
          "image": "flames.gif",
          "x": 728,
          "y": 169,
          "w": 460
        },
        {
          "id": "jiskry9",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 710,
          "y": 158,
          "w": 500
        },
        {
          "id": "auto",
          "kind": "hotspot",
          "x": 632,
          "y": 148,
          "w": 346,
          "h": 346,
          "hint": "Vrak auťáku, nepojízdný. Majitel se asi snažil uprchnout z města, ale láva ho zastavila."
        },
        {
          "id": "magmapool",
          "kind": "decor",
          "image": "magmapool.gif",
          "x": 419,
          "y": 521,
          "w": 207,
          "flip": true
        },
        {
          "id": "baterie",
          "kind": "item",
          "image": "baterie.png",
          "x": 1018,
          "y": 488,
          "w": 120,
          "pickup": "baterie",
          "hint": "Vypadá to jako autobaterie..."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K VRAKU MOTORKY",
          "to": "52"
        },
        {
          "id": "e2",
          "label": "ZKUSIT JÍT DÁLE LÁVOU",
          "actions": [
            {
              "do": "death",
              "text": "Skutečně nevím, co tě to napadlo... Láva tě pohltila a strašlivé horko ukončilo tvůj život. <br>Příště na to musíš jít jinak!"
            }
          ]
        }
      ],
      "map": {
        "x": 960,
        "y": 1260
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_53.mp3",
        "hash": "1gzm910",
        "chars": 220,
        "model": "eleven_v4"
      }
    },
    "54": {
      "name": "Stezka mezi skalami",
      "image": "54.jpg",
      "music": "endless_night.mp3",
      "description": "Silnice zmizela, zůstala jen nenápadná stezka mezi skalami. A přímo uprostřed ní stojí obrněný brouk velký jako auto. Krunýř se mu leskne jako kalená ocel a kusadla výhružně cvakají.",
      "objects": [
        {
          "id": "jiskry1",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 1040,
          "y": 147,
          "w": 500
        },
        {
          "id": "jiskry2",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 121,
          "y": 155,
          "w": 500,
          "flip": true
        },
        {
          "kind": "decor",
          "className": "breathe shade m-crawl ground enemy",
          "hoverSound": "brouk_obrneny.mp3",
          "id": "brouk",
          "image": "brouk_obrneny.png",
          "x": 540,
          "y": 470,
          "w": 380,
          "hint": "Obrněný brouk s rudýma očima. Krunýř se mu duhově leskne jako kalená ocel. Raději ho obejdi velkým obloukem.",
          "onClick": [
            {
              "when": [
                {
                  "notFlag": "broukCvakl"
                }
              ],
              "actions": [
                {
                  "do": "setFlag",
                  "flag": "broukCvakl",
                  "value": true
                },
                {
                  "do": "message",
                  "text": "Natáhl ses blíž – a brouk se prudce otočil. Klepeta cvakla kousek od tvé ruky! Uskočil jsi zpátky na stezku.<br><span class=\"hl\">Krunýř má tlustý jako pancéřové dveře. S tímhle se rvát nebudeš.</span>"
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "message",
                  "text": "Brouk na tebe jen výhružně cvakl klepety. Dohoda platí: ty necháš na pokoji jeho, on tebe."
                }
              ]
            }
          ],
          "attack": {
            "mode": "miss",
            "sound": "brouk_vypad.mp3"
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA ZBYTKY SILNICE",
          "to": "51"
        },
        {
          "id": "e2",
          "label": "DÁLE PO STEZCE MEZI SKALAMI",
          "to": "55"
        }
      ],
      "map": {
        "x": 1500,
        "y": 1160
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_54.mp3",
        "hash": "p8bzfs",
        "chars": 182,
        "model": "eleven_v4"
      }
    },
    "55": {
      "name": "Popelavá pláň",
      "image": "55.jpg",
      "music": "endless_night.mp3",
      "description": "Popelavá pláň. Skutečné peklo na zemi – jaká je asi šance, že by tu přežil člověk? A přece tu něco žije: po popelu se plazí obří stonožka s krunýřem jako rezavé brnění.",
      "objects": [
        {
          "id": "jiskry3",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 825,
          "y": 232,
          "w": 500
        },
        {
          "id": "stonozkaLava",
          "kind": "decor",
          "image": "stonozka_lavova.png",
          "x": 150,
          "y": 585,
          "w": 600,
          "className": "breathe m-crawl shade ground enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Obří stonožka s krunýřem jako rezavé brnění. Popel ani žár jí zjevně nevadí – stovky nohou šustí po strusce.",
          "attack": {
            "mode": "reveal",
            "image": "stonozka_lavova_koukne.png",
            "shake": false
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA ZAČÁTEK STEZKY MEZI SKALAMI",
          "to": "54"
        },
        {
          "id": "e2",
          "label": "DÁLE PO STEZCE MEZI SKALAMI",
          "to": "56"
        }
      ],
      "map": {
        "x": 1680,
        "y": 1160
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_55.mp3",
        "hash": "cqd573",
        "chars": 168,
        "model": "eleven_v4"
      }
    },
    "56": {
      "name": "Lávový brouk",
      "image": "56.jpg",
      "music": "endless_night.mp3",
      "description": "Ne, zde člověk přežít nemůže, zato obrovskému hmyzu se zde daří... Mezi kameny se plazí lávový brouk a z jeho krunýře sálá žár jako z pece.",
      "objects": [
        {
          "id": "lavabeetle1",
          "kind": "decor",
          "image": "lavabeetle1.gif",
          "x": 364,
          "y": 516,
          "w": 279,
          "hoverSound": "lavabeetle.mp3",
          "hint": "Obrovský brouk, který se přizpůsobil nehostinnému prostředí... Nevypadá nebezpečně.",
          "className": "ground enemy"
        },
        {
          "id": "jiskry4",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 711,
          "y": 279,
          "w": 500
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA POPELAVOU PLÁŇ",
          "to": "55"
        },
        {
          "id": "e2",
          "label": "DÁLE PO STEZCE MEZI SKALAMI",
          "to": "57"
        }
      ],
      "map": {
        "x": 1860,
        "y": 1160
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_56.mp3",
        "hash": "1v06au5",
        "chars": 139,
        "model": "eleven_v4"
      }
    },
    "57": {
      "name": "Obří pavouk",
      "image": "57.jpg",
      "music": "endless_night.mp3",
      "description": "Lávy postupně ubývá... a šance, že by tu někdo mohl přežít, je vyšší. A skutečně, kolem cesty jsou dokonce rozesety důkazy lidské přítomnosti - lidské kosti! A pak ho uvidíš: přes cestu se rozkročil obří pavouk s oplátovaným tělem. Teď je jasné, kdo ty kosti ohlodal.",
      "objects": [
        {
          "id": "spider1",
          "kind": "decor",
          "image": "spider1.gif",
          "x": 552,
          "y": 442,
          "w": 529,
          "hoverSound": "spider.mp3",
          "hint": "Tak tento obrovský pavouk nevypadá zrovna přátelsky. Dokonale se přizpůsobil nehostinným podmínkám, jeho tělo je silně oplátované a odolné.",
          "className": "enemy"
        },
        {
          "id": "smoke",
          "kind": "decor",
          "image": "smoke3.gif",
          "x": 958,
          "y": 220,
          "w": 480
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K LÁVOVÉMU BROUKOVI",
          "to": "56"
        },
        {
          "id": "kolem",
          "label": "ZKUSIT PROJÍT KOLEM PAVOUKA",
          "actions": [
            {
              "do": "death",
              "text": "Pokusil ses projít kolem pavouka... ale nedopadlo to zrovna dobře. Jed milosrdně ukončil tvé utrpení.<br>Příště to promysli!"
            }
          ]
        },
        {
          "id": "dale",
          "label": "DÁLE PO STEZCE MEZI SKALAMI",
          "to": "58",
          "hidden": true
        }
      ],
      "map": {
        "x": 2040,
        "y": 1160
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_57.mp3",
        "hash": "44ktbs",
        "chars": 267,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_57_18b8011.mp3",
          "hash": "18b8011",
          "chars": 150,
          "model": "eleven_v4"
        }
      ]
    },
    "58": {
      "name": "Stezka k jeskyni",
      "image": "58.jpg",
      "music": "endless_night.mp3",
      "description": "Stezka pokračuje a směřuje... k jakési jeskyni...",
      "objects": [
        {
          "id": "flames1",
          "kind": "decor",
          "image": "flames.gif",
          "x": 78,
          "y": 435,
          "w": 460
        },
        {
          "id": "stonozkaClanky",
          "kind": "decor",
          "x": 0,
          "y": 0,
          "w": 1456,
          "h": 816,
          "className": "centipede shade",
          "chain": {
            "y": 690,
            "band": 40,
            "size": 30,
            "speed": 55,
            "segments": 9
          },
          "hint": "Obří stonožka. Desítky nohou šustí po kamení a celé tělo se vlní jako had. Radši jí nepřekážet.",
          "hoverSound": "stonozka_plazeni.mp3"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE K MÍSTU S KOSTMI",
          "to": "57"
        },
        {
          "id": "e2",
          "label": "DÁLE PO STEZCE K JESKYNI",
          "to": "59"
        }
      ],
      "map": {
        "x": 2220,
        "y": 1160
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_58.mp3",
        "hash": "8z0cwo",
        "chars": 49,
        "model": "eleven_v4"
      }
    },
    "59": {
      "name": "Strážný robot",
      "image": "59.jpg",
      "music": "endless_night.mp3",
      "description": "Vstup do jeskyně hlídá autonomní strážný robot řízený umělou inteligencí! A pozor, je zcela funkční! V jeskyni musí být určitě něco důležitého!",
      "objects": [
        {
          "id": "roboguard",
          "kind": "decor",
          "image": "roboguard.gif",
          "x": 634,
          "y": 343,
          "w": 188,
          "hint": "Robotický plně funkční strážný robot ovládaný umělou inteligencí. Hlídá vstup do jeskyně a jen tak tě tam nepustí.",
          "className": "ground enemy"
        },
        {
          "id": "jiskry5",
          "kind": "decor",
          "image": "jiskry.gif",
          "x": 0,
          "y": 408,
          "w": 500
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE NA STEZKU K JESKYNI",
          "to": "58"
        },
        {
          "id": "e2",
          "label": "POKUSIT SE VSTOUPIT DO JESKYNĚ",
          "to": "70"
        }
      ],
      "map": {
        "x": 2400,
        "y": 1160
      },
      "effects": [
        {
          "type": "embers",
          "intensity": 1
        },
        {
          "type": "redash",
          "intensity": 0.5
        }
      ],
      "voice": {
        "file": "room_59.mp3",
        "hash": "offzlh",
        "chars": 143,
        "model": "eleven_v4"
      }
    },
    "60": {
      "name": "Koridor bunkru",
      "image": "60.jpg",
      "music": "end_of_days4.mp3",
      "description": "Tlakové dveře se se skřípěním otevřely a za nimi se táhne dlouhý koridor. Zářivky blikají jen tu a tam, vzduch je těžký a zatuchlý. Čerstvý závan proudí jen od dveří, které jsi právě otevřel. Na cedulích nad dveřmi čteš: Ubikace, Sklad potravin, Společenská místnost, Technická místnost. Konec chodby se ztrácí ve tmě.",
      "objects": [
        {
          "id": "dvereUbikace",
          "kind": "hotspot",
          "x": 104,
          "y": 261,
          "w": 192,
          "h": 374,
          "hint": "UBIKACE – tady lidé z bunkru spali.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "goto",
                  "room": "61"
                }
              ]
            }
          ]
        },
        {
          "id": "dvereSklad",
          "kind": "hotspot",
          "x": 440,
          "y": 344,
          "w": 100,
          "h": 231,
          "hint": "SKLAD POTRAVIN – zásoby, které měly vydržet roky.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "goto",
                  "room": "62"
                }
              ]
            }
          ]
        },
        {
          "id": "dvereSpolecenska",
          "kind": "hotspot",
          "x": 971,
          "y": 344,
          "w": 96,
          "h": 231,
          "hint": "SPOLEČENSKÁ MÍSTNOST – kdysi tu bylo nejvíc lidí.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "goto",
                  "room": "63"
                }
              ]
            }
          ]
        },
        {
          "id": "dvereTechnicka",
          "kind": "hotspot",
          "x": 1215,
          "y": 261,
          "w": 213,
          "h": 400,
          "hint": "TECHNICKÁ MÍSTNOST – elektřina, voda, vzduch. Srdce bunkru.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "goto",
                  "room": "64"
                }
              ]
            }
          ]
        },
        {
          "id": "konecChodby",
          "kind": "hotspot",
          "x": 688,
          "y": 374,
          "w": 113,
          "h": 122,
          "hint": "Konec chodby. Odtamtud se ozývá podivné mlaskání…",
          "onClick": [
            {
              "actions": [
                {
                  "do": "goto",
                  "room": "65"
                }
              ]
            }
          ]
        }
      ],
      "exits": [
        {
          "id": "e2",
          "label": "JÍT DO UBIKACÍ",
          "to": "61"
        },
        {
          "id": "e3",
          "label": "JÍT DO SKLADU POTRAVIN",
          "to": "62"
        },
        {
          "id": "e4",
          "label": "JÍT DO SPOLEČENSKÉ MÍSTNOSTI",
          "to": "63"
        },
        {
          "id": "e5",
          "label": "JÍT DO TECHNICKÉ MÍSTNOSTI",
          "to": "64"
        },
        {
          "id": "e6",
          "label": "JÍT NA KONEC KORIDORU",
          "to": "65"
        },
        {
          "id": "e1",
          "label": "VRÁTIT SE K VSTUPNÍM DVEŘÍM BUNKRU",
          "to": "46"
        }
      ],
      "map": {
        "x": 2760,
        "y": 720
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.5
        },
        {
          "type": "electric",
          "intensity": 0.3
        },
        {
          "type": "drips",
          "intensity": 0.6
        },
        {
          "type": "flicker",
          "intensity": 1
        }
      ],
      "voice": {
        "file": "room_60.mp3",
        "hash": "1u0k80v",
        "chars": 318,
        "model": "eleven_v4"
      }
    },
    "61": {
      "name": "Ubikace",
      "image": "61.jpg",
      "music": "end_of_days4.mp3",
      "description": "Ubikace. Řady palandových postelí s potrhanými matracemi, všude pavučiny a prach. Na některých postelích leží kostry – původní obyvatelé bunkru. Usnuli a už se neprobudili. Když se zastavila vzduchotechnika, neměli kam utéct… Dveřím, které jsi otevřel, se už nedočkali. A mezi postelemi se po zemi plazí rudá obří stonožka.",
      "objects": [
        {
          "id": "kostra1",
          "kind": "hotspot",
          "x": 148,
          "y": 392,
          "w": 313,
          "h": 110,
          "hint": "Kostra pod tenkou dekou, hlava na polštáři. Vypadá to, jako by jen spala. Kdo ví, jak dlouho tu takhle leží.",
          "clickSound": "kosti1.mp3"
        },
        {
          "id": "kostra2",
          "kind": "hotspot",
          "x": 1071,
          "y": 396,
          "w": 100,
          "h": 60,
          "hint": "Další kostra. Ruce složené na hrudi – jako by věděla, že se už neprobudí.",
          "clickSound": "kosti2.mp3"
        },
        {
          "id": "dvereUbikaci",
          "kind": "hotspot",
          "x": 714,
          "y": 274,
          "w": 131,
          "h": 192,
          "hint": "Druhé dveře z ubikací jsou zaseknuté a zrezivělé. Ani se nehnou."
        },
        {
          "kind": "decor",
          "className": "breathe shade m-crawl ground enemy",
          "hoverSound": "kudlanka.mp3",
          "id": "stonozka",
          "image": "stonozka.png",
          "x": 960,
          "y": 560,
          "w": 380,
          "hint": "Obří stonožka vylézá zpod palandy. Stovky nohou cvakají o kovovou podlahu. Kostry jí zřejmě nestačily…",
          "attack": {
            "mode": "reveal",
            "image": "stonozka_koukne.png",
            "shake": false
          }
        }
      ],
      "exits": [
        {
          "id": "zpet",
          "label": "VRÁTIT SE DO KORIDORU BUNKRU",
          "to": "60"
        }
      ],
      "map": {
        "x": 2940,
        "y": 560
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.8
        },
        {
          "type": "drips",
          "intensity": 0.8
        },
        {
          "type": "flicker",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_61.mp3",
        "hash": "1e3mhqe",
        "chars": 323,
        "model": "eleven_v4"
      }
    },
    "62": {
      "name": "Sklad potravin",
      "image": "62.jpg",
      "music": "end_of_days4.mp3",
      "description": "Sklad potravin – nebo spíš to, co z něj zbylo. Regály zejí prázdnotou, na zemi se válí roztrhané obaly, prázdné plechovky a lahve. Někdo odsud vybral úplně všechno. Tady se zřejmě bojovalo o poslední konzervu. Obří saranče, která se prohrabuje mezi regály, tu zřejmě dojídá poslední drobky.",
      "objects": [
        {
          "kind": "decor",
          "id": "kostraSklad",
          "image": "kostra_detail_sesunuta_sedici.png",
          "x": 1110,
          "y": 470,
          "w": 170,
          "className": "shade ground",
          "hint": "Poslední hlídač skladu. Seděl tu, dokud mu nedošly síly – regály za ním byly prázdné už tehdy.",
          "clickSound": "kosti1.mp3"
        },
        {
          "id": "regaly",
          "kind": "hotspot",
          "x": 70,
          "y": 218,
          "w": 261,
          "h": 348,
          "hint": "Prázdné regály. Ani drobek. Kdo přišel poslední, odešel s prázdnou."
        },
        {
          "id": "plechovka",
          "kind": "hotspot",
          "x": 932,
          "y": 700,
          "w": 100,
          "h": 60,
          "hint": "Prázdná plechovka. Někdo ji vylízal do posledního zbytku."
        },
        {
          "id": "lahev",
          "kind": "hotspot",
          "x": 1049,
          "y": 600,
          "w": 113,
          "h": 60,
          "hint": "Prázdná lahev od vody. Ani kapka."
        },
        {
          "id": "dvereSkladu",
          "kind": "hotspot",
          "x": 697,
          "y": 248,
          "w": 165,
          "h": 240,
          "hint": "Těžké dveře na konci skladu jsou zamčené. Na kole zámku je zaschlá krev – někdo se je marně snažil otevřít."
        },
        {
          "kind": "decor",
          "className": "breathe shade m-twitch m-lunge ground enemy",
          "hoverSound": "kudlanka.mp3",
          "id": "sarance",
          "image": "sarance.png",
          "x": 300,
          "y": 470,
          "w": 360,
          "hint": "Obří saranče! Že by sklad nevyrabovali jen lidé? Roj měl hlavně jíst… a jí opravdu všechno.",
          "attack": {
            "mode": "stick",
            "fly": true,
            "sound": "bzuceni.mp3",
            "say": "hlas_fuj.mp3",
            "flyImage": "sarance_nalet.png",
            "flyRatio": 0.53875,
            "flyParts": [
              {
                "image": "sarance_nalet_kridla2.png",
                "anim": "flapxf",
                "px": 50,
                "py": 46,
                "under": true
              },
              {
                "image": "sarance_nalet_kridla.png",
                "anim": "flapxf",
                "px": 50,
                "py": 46,
                "under": true
              }
            ]
          }
        }
      ],
      "exits": [
        {
          "id": "zpet",
          "label": "VRÁTIT SE DO KORIDORU BUNKRU",
          "to": "60"
        },
        {
          "id": "e2",
          "label": "PŘEJÍT DO SPOLEČENSKÉ MÍSTNOSTI",
          "to": "63"
        }
      ],
      "map": {
        "x": 2940,
        "y": 720
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.7
        },
        {
          "type": "drips",
          "intensity": 0.7
        },
        {
          "type": "flicker",
          "intensity": 0.8
        }
      ],
      "voice": {
        "file": "room_62.mp3",
        "hash": "s7sv3r",
        "chars": 290,
        "model": "eleven_v4"
      }
    },
    "63": {
      "name": "Společenská místnost",
      "image": "63.jpg",
      "music": "end_of_days4.mp3",
      "description": "Společenská místnost. Kdysi se tu jedlo, hrálo a sledovaly zprávy z povrchu. Teď je obrazovka na stěně rozbitá, židle převržené a na stolech zůstaly plechové hrnky – jako by všichni jednoho dne prostě vstali a odešli. Na nástěnce visí cáry vybledlých oznámení.",
      "objects": [
        {
          "kind": "decor",
          "id": "kostraSpolecenska",
          "image": "kostra_detail_polosed.png",
          "x": 90,
          "y": 560,
          "w": 320,
          "className": "shade ground",
          "hint": "Kostra v roztrhaném plášti se sesunula k zemi. Možná doktor bunkru – v kapse má ještě tužky.",
          "clickSound": "kosti2.mp3"
        },
        {
          "id": "obrazovka",
          "kind": "hotspot",
          "x": 601,
          "y": 200,
          "w": 322,
          "h": 183,
          "hint": "Velká obrazovka, kdysi okno do světa nad hlavou. Prasklé sklo, mrtvý displej. Poslední zprávy, které tu lidé viděli, asi nebyly dobré."
        },
        {
          "id": "nastenka",
          "kind": "hotspot",
          "x": 1180,
          "y": 257,
          "w": 205,
          "h": 161,
          "hint": "Vybledlá oznámení: <span class=\"hl\">„Příděl vody snížen na 1 litr denně.“ „Filtrační jednotka B mimo provoz – NEPANIKAŘTE.“ „Kontakt s povrchem zakázán do odvolání.“</span>"
        },
        {
          "id": "rostliny",
          "kind": "hotspot",
          "x": 0,
          "y": 348,
          "w": 226,
          "h": 139,
          "hint": "Hydroponické záhony. Rostliny dávno uschly – bez světla a vody neměly šanci."
        },
        {
          "id": "stul",
          "kind": "hotspot",
          "x": 313,
          "y": 475,
          "w": 348,
          "h": 100,
          "hint": "Na stole zůstaly hrnky a rozházené papíry. Poslední společná večeře?"
        }
      ],
      "exits": [
        {
          "id": "zpet",
          "label": "VRÁTIT SE DO KORIDORU BUNKRU",
          "to": "60"
        },
        {
          "id": "e2",
          "label": "PŘEJÍT DO SKLADU POTRAVIN",
          "to": "62"
        }
      ],
      "map": {
        "x": 2940,
        "y": 880
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.6
        },
        {
          "type": "drips",
          "intensity": 0.6
        },
        {
          "type": "flicker",
          "intensity": 0.7
        }
      ],
      "voice": {
        "file": "room_63.mp3",
        "hash": "18p3ajh",
        "chars": 260,
        "model": "eleven_v4"
      }
    },
    "64": {
      "name": "Technická místnost",
      "image": "64.jpg",
      "music": "end_of_days4.mp3",
      "description": "Technická místnost – srdce bunkru. Generátor, čerpadla vody i obří ventilátor vzduchotechniky. Všechno zkolabovalo: z prasklého potrubí kape rezavá voda, ventilátor stojí a generátor sotva dýchá. Trocha proudu tu ještě je, ale vzduch? Dýcháš jen proto, že jsi otevřel vstup do bunkru a dovnitř proudí čerstvý vzduch zvenku. Z mřížky vzduchotechniky pod stropem na tebe zírá obří šváb.",
      "objects": [
        {
          "id": "generator",
          "kind": "hotspot",
          "x": 174,
          "y": 287,
          "w": 418,
          "h": 279,
          "hint": "Generátor. Kontrolky ještě slabě svítí, ale vnitřek je ohořelý. Na víc než pár blikajících zářivek už nemá sílu.",
          "hoverSound": "bzuceni.mp3"
        },
        {
          "id": "ventilator",
          "kind": "hotspot",
          "x": 897,
          "y": 74,
          "w": 218,
          "h": 222,
          "hint": "Hlavní ventilátor vzduchotechniky. Lopatky se nehýbou, motor je mrtvý. Bez něj tu lidé dlouho nevydrželi."
        },
        {
          "id": "cerpadlo",
          "kind": "hotspot",
          "x": 958,
          "y": 392,
          "w": 244,
          "h": 200,
          "hint": "Vodní čerpadlo. Rozbité, z prasklých trubek odkapává rezavá břečka."
        },
        {
          "id": "nadrz",
          "kind": "hotspot",
          "x": 1236,
          "y": 209,
          "w": 165,
          "h": 366,
          "hint": "Nádrž na vodu je proražená a prázdná. Bez vody, bez vzduchu… bunkr se stal hrobkou."
        },
        {
          "id": "radio",
          "kind": "hotspot",
          "x": 10,
          "y": 300,
          "w": 150,
          "h": 200,
          "hint": "Stará vysílačka zabudovaná do pultu. Kontrolka slabě bliká – ještě má trochu proudu.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "sound",
                  "file": "radio_sever.mp3",
                  "duck": true
                },
                {
                  "do": "message",
                  "text": "Otočil jsi knoflíkem vysílačky. Šum… praskání… a pak ženský hlas:<br><br><span class=\"hl\">„Tady bunkr Sever… opakuji, tady bunkr Sever. Kdokoli slyšíte tohle vysílání… jsme naživu. Je nás tu čtyřicet dva. Ven chodíme jen ve dne, Roj se pohybuje za soumraku. Hledáme kohokoli z Projektu Roj. Víme, že existuje pojistka… feromon… Pokud nás slyšíte, jděte na sever, za bažiny. Lidé ještě žijí…“</span><br><br>Lidé ještě žijí!"
                },
                {
                  "do": "setFlag",
                  "flag": "radioSlyseno",
                  "value": true
                },
                {
                  "do": "showExit",
                  "room": "32",
                  "exit": "sever"
                }
              ]
            }
          ]
        },
        {
          "id": "paka",
          "kind": "hotspot",
          "x": 850,
          "y": 330,
          "w": 90,
          "h": 110,
          "hint": "Rozvaděč s velkou pákou. Nápis: NOUZOVÝ VÝBOJ – VZT. VYSOKÉ NAPĚTÍ!",
          "onClick": [
            {
              "when": [
                {
                  "notFlag": "chapadlaStazena"
                },
                {
                  "flag": "kudlankaZahnana"
                }
              ],
              "actions": [
                {
                  "do": "sound",
                  "file": "zapnout.mp3"
                },
                {
                  "do": "flash",
                  "strength": 0.9
                },
                {
                  "do": "message",
                  "text": "<span class=\"hl\">Přepnul jsi páku s vybledlým nápisem NOUZOVÝ VÝBOJ – VZT. Generátor zaúpěl, zářivky zhasly a potrubím vzduchotechniky projel elektrický výboj.</span><br><br>Z konce koridoru se ozval nelidský skřek… a pak mlaskavé ticho."
                },
                {
                  "do": "setFlag",
                  "flag": "chapadlaStazena",
                  "value": true
                },
                {
                  "do": "setRoomImage",
                  "room": "60",
                  "image": "60_bez_chapadel.jpg"
                },
                {
                  "do": "setHint",
                  "room": "65",
                  "object": "chapadla",
                  "text": "Chapadla se po výboji stáhla do stropních šachet. Pořád se ale lehce chvějí…"
                },
                {
                  "do": "hideObject",
                  "room": "65",
                  "object": "chapadla"
                },
                {
                  "do": "showExit",
                  "room": "65",
                  "exit": "hnizdo"
                },
                {
                  "do": "setDescription",
                  "room": "65",
                  "text": "Konec koridoru. Chapadla se po výboji stáhla do stropních šachet a kudlanka je pryč. Cesta k hnízdu je volná."
                }
              ]
            },
            {
              "when": [
                {
                  "notFlag": "chapadlaStazena"
                }
              ],
              "actions": [
                {
                  "do": "sound",
                  "file": "zapnout.mp3"
                },
                {
                  "do": "flash",
                  "strength": 0.9
                },
                {
                  "do": "message",
                  "text": "<span class=\"hl\">Přepnul jsi páku s vybledlým nápisem NOUZOVÝ VÝBOJ – VZT. Generátor zaúpěl, zářivky zhasly a potrubím vzduchotechniky projel elektrický výboj.</span><br><br>Z konce koridoru se ozval nelidský skřek… a pak mlaskavé ticho."
                },
                {
                  "do": "setFlag",
                  "flag": "chapadlaStazena",
                  "value": true
                },
                {
                  "do": "setRoomImage",
                  "room": "60",
                  "image": "60_bez_chapadel.jpg"
                },
                {
                  "do": "setHint",
                  "room": "65",
                  "object": "chapadla",
                  "text": "Chapadla se po výboji stáhla do stropních šachet. Pořád se ale lehce chvějí…"
                },
                {
                  "do": "hideObject",
                  "room": "65",
                  "object": "chapadla"
                },
                {
                  "do": "setDescription",
                  "room": "65",
                  "text": "Konec koridoru. Chapadla se po výboji stáhla do stropních šachet. Jenže kudlanka tu pořád stojí a hlídá. Kolem ní neprojdeš…"
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "message",
                  "text": "Generátor sotva dýchá. Na další výboj už nemá sílu – a snad už ani nebude potřeba."
                }
              ]
            }
          ]
        },
        {
          "id": "svab",
          "kind": "decor",
          "image": "svab_mriz.png",
          "x": 1125,
          "y": 85,
          "w": 170,
          "className": "shade enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Z mřížky vzduchotechniky na tebe zírá obří šváb. Šachtami se Roj dostal do celého bunkru… a ucpal je."
        }
      ],
      "exits": [
        {
          "id": "zpet",
          "label": "VRÁTIT SE DO KORIDORU BUNKRU",
          "to": "60"
        }
      ],
      "map": {
        "x": 3120,
        "y": 720
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.5
        },
        {
          "type": "electric",
          "intensity": 1
        },
        {
          "type": "drips",
          "intensity": 1.4
        },
        {
          "type": "flicker",
          "intensity": 1.4
        }
      ],
      "voice": {
        "file": "room_64.mp3",
        "hash": "vezyao",
        "chars": 384,
        "model": "eleven_v4"
      }
    },
    "65": {
      "name": "Konec koridoru (kudlanka)",
      "image": "65.jpg",
      "music": "Whispering Shadows.mp3",
      "description": "Konec koridoru. Celou chodbu až ke stropu ucpala obrovská slizká chapadla, která prorůstají trubkami i zdmi. A před nimi, jako strážce hnízda, stojí obří kudlanka. Zatím se nehýbe – jen tykadla se pomalu pohupují a složené oči tě sledují. Tudy dál cesta nevede.",
      "objects": [
        {
          "id": "chapadla",
          "kind": "hotspot",
          "x": 261,
          "y": 87,
          "w": 1001,
          "h": 566,
          "hint": "Slizká chapadla se pomalu svíjejí. Je v nich něco… živého. Dál se nedostaneš.",
          "hoverSound": "chapadla.mp3",
          "onClick": [
            {
              "actions": [
                {
                  "do": "sound",
                  "file": "chapadla.mp3"
                },
                {
                  "do": "message",
                  "text": "Natáhl jsi ruku k chapadlům… a jedno z nich sebou prudce škublo! Z hloubi chodby se ozvalo mlaskavé zavrčení. Rychle jsi ucukl. Tudy cesta opravdu nevede."
                }
              ]
            }
          ]
        },
        {
          "id": "bocniDvere",
          "kind": "hotspot",
          "x": 1289,
          "y": 200,
          "w": 139,
          "h": 409,
          "hint": "Boční dveře – zarostlé chapadly. Nejdou otevřít."
        },
        {
          "id": "kudlanka",
          "kind": "decor",
          "image": "kudlanka_telo.png",
          "x": 348,
          "y": 390,
          "w": 760,
          "className": "breathe shade m-lunge ground enemy",
          "hoverSound": "kudlanka.mp3",
          "hint": "Obří kudlanka. Ostnaté přední končetiny má složené jako k modlitbě – ale tohle rozhodně není modlitba. Jedno špatné hnutí a zaútočí.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "goto",
                  "room": "66"
                }
              ]
            }
          ],
          "head": {
            "x": 52,
            "y": 30,
            "rx": 13,
            "ry": 20
          },
          "parts": [
            {
              "image": "kudlanka_hlava.png",
              "anim": "nod",
              "px": 52.5,
              "py": 20
            }
          ]
        },
        {
          "id": "alfaRuka",
          "kind": "decor",
          "image": "alfa_ruka.png",
          "x": 430,
          "y": 640,
          "w": 560,
          "hidden": true,
          "className": "shade ground",
          "hint": "Utržená ruka robota Alfa. Kovové prsty pořád svírají tvou kapitánskou čepici. Z ramene občas odletí jiskra.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "sound",
                  "file": "vypnout.mp3"
                },
                {
                  "do": "message",
                  "text": "Klekl sis k ruce. Prsty jsou sevřené tak pevně, že čepici nevytáhneš.<br><i>„Utečte, veliteli.“</i> Byl to jen stroj. Tak proč tě to tolik bolí?"
                }
              ]
            }
          ]
        }
      ],
      "exits": [
        {
          "id": "zpet",
          "label": "POTICHU USTOUPIT DO KORIDORU BUNKRU",
          "to": "60"
        },
        {
          "id": "kolem",
          "label": "ZKUSIT SE PROPLÍŽIT KOLEM KUDLANKY",
          "to": "66"
        },
        {
          "id": "hnizdo",
          "label": "PROJÍT KOLEM STAŽENÝCH CHAPADEL K HNÍZDU",
          "to": "67",
          "hidden": true
        }
      ],
      "map": {
        "x": 2760,
        "y": 560
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.5
        },
        {
          "type": "fog",
          "intensity": 0.4
        },
        {
          "type": "drips",
          "intensity": 0.5
        },
        {
          "type": "flicker",
          "intensity": 0.5
        }
      ],
      "onEnter": [
        {
          "when": [
            {
              "flag": "kudlankaZahnana"
            },
            {
              "flag": "chapadlaStazena"
            }
          ],
          "actions": [
            {
              "do": "showExit",
              "exit": "hnizdo"
            },
            {
              "do": "hideExit",
              "exit": "kolem"
            }
          ]
        }
      ],
      "voice": {
        "file": "room_65.mp3",
        "hash": "176olgs",
        "chars": 261,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_65_1azmb4w.mp3",
          "hash": "1azmb4w",
          "chars": 109,
          "model": "eleven_v4"
        },
        {
          "file": "room_65_1xmwrix.mp3",
          "hash": "1xmwrix",
          "chars": 124,
          "model": "eleven_v4"
        },
        {
          "file": "room_65_iehwi3.mp3",
          "hash": "iehwi3",
          "chars": 119,
          "model": "eleven_v4"
        },
        {
          "file": "room_65_1uelwnv.mp3",
          "hash": "1uelwnv",
          "chars": 109,
          "model": "eleven_v4"
        },
        {
          "file": "room_65_5jjyyl.mp3",
          "hash": "5jjyyl",
          "chars": 118,
          "model": "eleven_v4"
        }
      ]
    },
    "66": {
      "name": "Útok kudlanky",
      "image": "66.jpg",
      "music": "Whispering Shadows.mp3",
      "description": "Sotva ses pohnul, kudlanka se bleskově vztyčila! Ostnaté přední končetiny se rozevřely jako past a obrovské složené oči se upřely přímo na tebe. Z kusadel jí kape sliz. Máš jen zlomek vteřiny…",
      "onEnter": [
        {
          "when": [
            {
              "flag": "robotDoprovod"
            },
            {
              "notFlag": "robotObet"
            }
          ],
          "actions": [
            {
              "do": "sound",
              "file": "kudlanka.mp3"
            },
            {
              "do": "flash",
              "strength": 0.5
            },
            {
              "do": "showExit",
              "exit": "robot"
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "kudlanka.mp3"
            },
            {
              "do": "flash",
              "strength": 0.5
            },
            {
              "do": "hideExit",
              "exit": "robot"
            }
          ]
        }
      ],
      "objects": [],
      "exits": [
        {
          "id": "utek",
          "label": "UTÉCT ZPĚT DO KORIDORU BUNKRU",
          "to": "60",
          "actions": [
            {
              "do": "message",
              "text": "Uskočil jsi na poslední chvíli – ostny ti jen roztrhly rukáv. Kudlanka se nepronásledovala, stáhla se zpátky ke chapadlům. Jako by něco hlídala…"
            }
          ]
        },
        {
          "id": "robot",
          "label": "POSLAT ROBOTA ALFA PROTI KUDLANCE",
          "hidden": true,
          "to": "65",
          "actions": [
            {
              "do": "sound",
              "file": "roboton.mp3"
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Nasadil jsi Alfovi svou kapitánskou čepici. „ROZKAZ PŘIJAT, VELITELI.“</span><br>Robot vykročil před tebe. Kudlanka se na něj vrhla, ale Alfa ji sevřel v kovovém objetí a oba se zřítili do šachty mezi chapadly. Skřípění kovu… syčení… a pak ticho.<br>Kudlanka už se nevrátila. Alfa také ne."
            },
            {
              "do": "setFlag",
              "flag": "robotObet",
              "value": true
            },
            {
              "do": "setFlag",
              "flag": "robotDoprovod",
              "value": false
            },
            {
              "do": "setFlag",
              "flag": "kudlankaZahnana",
              "value": true
            },
            {
              "do": "hideObject",
              "room": "65",
              "object": "kudlanka"
            },
            {
              "do": "hideExit",
              "room": "65",
              "exit": "kolem"
            },
            {
              "do": "removeItem",
              "item": "cepice"
            },
            {
              "do": "showObject",
              "room": "65",
              "object": "alfaRuka"
            },
            {
              "do": "setDescription",
              "room": "65",
              "text": "Konec koridoru. Na zemi leží utržená kovová ruka robota Alfa. Kudlanka zmizela – ale chapadla pořád ucpávají cestu dál."
            }
          ]
        },
        {
          "id": "boj",
          "label": "POSTAVIT SE JÍ",
          "actions": [
            {
              "do": "death",
              "text": "Postavil ses obří kudlance… Její ostnaté končetiny tě sevřely dřív, než jsi stačil mrknout. Hmyz v bunkru má hlad.<br>Příště to promysli!"
            }
          ]
        }
      ],
      "map": {
        "x": 2760,
        "y": 400
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.4
        },
        {
          "type": "drips",
          "intensity": 0.4
        },
        {
          "type": "flicker",
          "intensity": 1.6
        }
      ],
      "voice": {
        "file": "room_66.mp3",
        "hash": "von9hx",
        "chars": 192,
        "model": "eleven_v4"
      }
    },
    "67": {
      "name": "Hnízdo Matky",
      "image": "67.jpg",
      "music": "endless_night.mp3",
      "description": "Hnízdo. Celá zadní část bunkru se proměnila v líheň. Mezi stovkami průsvitných vajec, v nichž se kroutí larvy, trůní Matka – královna Roje. Obrovské složené oči se pomalu otáčejí, ale po výboji je zřejmě pořád omámená. Na jejím boku pulzuje světélkující žláza.",
      "objects": [
        {
          "id": "matka",
          "kind": "hotspot",
          "x": 560,
          "y": 110,
          "w": 380,
          "h": 320,
          "hint": "Matka. Královna Roje. Srdce všeho, co se stalo. Ani se nehni…",
          "hoverSound": "chapadla.mp3"
        },
        {
          "id": "zlaza",
          "kind": "hotspot",
          "x": 930,
          "y": 250,
          "w": 200,
          "h": 170,
          "hint": "Světélkující žláza na boku Matky. Odtud se šíří feromony, kterými Matka řídí celý Roj.",
          "onClick": [
            {
              "when": [
                {
                  "notFlag": "vzorekOdebran"
                }
              ],
              "actions": [
                {
                  "do": "sound",
                  "file": "chapadla.mp3"
                },
                {
                  "do": "message",
                  "text": "<span class=\"hl\">Opatrně, se zatajeným dechem, jsi seškrábl trochu světélkujícího slizu ze žlázy. Matka sebou trhla… ale neprobudila se.</span><br><br>Máš vzorek! Teď rychle pryč."
                },
                {
                  "do": "giveItem",
                  "item": "vzorek"
                },
                {
                  "do": "setFlag",
                  "flag": "vzorekOdebran",
                  "value": true
                },
                {
                  "do": "setHint",
                  "object": "zlaza",
                  "text": "Žláza Matky. Víc už štěstí nepokoušej."
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "message",
                  "text": "Jednou ti to vyšlo. Podruhé by nemuselo."
                }
              ]
            }
          ]
        },
        {
          "id": "vejce",
          "kind": "hotspot",
          "x": 0,
          "y": 600,
          "w": 430,
          "h": 216,
          "hint": "Vajíčka. V každém se kroutí larva. Za pár týdnů se vylíhnou a Roj bude zase o kus větší."
        },
        {
          "id": "vejce2",
          "kind": "hotspot",
          "x": 1060,
          "y": 560,
          "w": 396,
          "h": 256,
          "hint": "Další vajíčka. Stovky, možná tisíce…"
        }
      ],
      "exits": [
        {
          "id": "zpet",
          "label": "RYCHLE ZPÁTKY KE KONCI KORIDORU",
          "to": "65"
        },
        {
          "id": "utok",
          "label": "ZAÚTOČIT NA MATKU",
          "actions": [
            {
              "do": "ending",
              "ending": "matka"
            }
          ]
        }
      ],
      "map": {
        "x": 2580,
        "y": 560
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.5
        },
        {
          "type": "drips",
          "intensity": 0.6
        },
        {
          "type": "flicker",
          "intensity": 0.6
        },
        {
          "type": "fog",
          "intensity": 0.3
        }
      ],
      "voice": {
        "file": "room_67.mp3",
        "hash": "onnqj5",
        "chars": 260,
        "model": "eleven_v4"
      }
    },
    "70": {
      "name": "Robot u jeskyně",
      "image": "70.jpg",
      "music": "endless_night.mp3",
      "description": "Robot ti stále brání ve vstupu do jeskyně. Zobrazil ti panel se spoustou jedniček a nul! Co to sakra je?",
      "objects": [
        {
          "id": "binary",
          "kind": "text",
          "className": "binary",
          "x": 447,
          "y": 353,
          "w": 600,
          "hint": "Robot se s tebou snaží komunikovat pomocí binárního kódu. Asi bys měl zjistit, co po tobě skutečně chce.",
          "text": "<img src=\"assets/images/binarystrip.gif\" style=\"width:100%;opacity:.5\">01010000 01110010 01101111 00100000 01110110 01110011 01110100 01110101 01110000 00100000 01100100 01101111 00100000 01101011 01101111 01101101 01110000 01101100 01100101 01111000 01110101 00100000 01110101 01110110 01100101 01100100 00100000 01110011 01110110 01101111 01101010 01101001 00100000 01110100 01101111 01110100 01101111 01111010 01101110 01101111 01110011 01110100 00101110<img src=\"assets/images/binarystrip.gif\" style=\"width:100%;opacity:.5\">"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "USTOUPIT OD ROBOTA",
          "to": "59"
        },
        {
          "id": "jeskyne",
          "label": "VSTOUPIT DO JESKYNĚ",
          "to": "71",
          "hidden": true
        }
      ],
      "map": {
        "x": 2580,
        "y": 1160
      },
      "voice": {
        "file": "room_70.mp3",
        "hash": "k975f7",
        "chars": 104,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_70_ag9tgu.mp3",
          "hash": "ag9tgu",
          "chars": 60,
          "model": "eleven_v4"
        }
      ]
    },
    "71": {
      "name": "Temná jeskyně",
      "image": "71.jpg",
      "music": "endless_night.mp3",
      "description": "Vstoupil jsi hlouběji do jeskyně. Je tu strašná tma a není vidět vůbec nic...",
      "objects": [
        {
          "id": "switch",
          "kind": "decor",
          "image": "switch.gif",
          "x": 1138,
          "y": 565,
          "w": 32,
          "clickable": true,
          "hint": "Vypínač",
          "onClick": [
            {
              "when": [
                {
                  "notFlag": "svetlo"
                }
              ],
              "actions": [
                {
                  "do": "setRoomImage",
                  "image": "71b.jpg"
                },
                {
                  "do": "setObjectImage",
                  "object": "switch",
                  "image": "switchgreen.png"
                },
                {
                  "do": "sound",
                  "file": "zapnout.mp3"
                },
                {
                  "do": "setDescription",
                  "text": "Zapnul jsi světlo a objevil se vchod do laboratoře!"
                },
                {
                  "do": "showExit",
                  "exit": "lab"
                },
                {
                  "do": "setFlag",
                  "flag": "svetlo",
                  "value": true
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "setRoomImage",
                  "image": "71.jpg"
                },
                {
                  "do": "setObjectImage",
                  "object": "switch",
                  "image": "switch.gif"
                },
                {
                  "do": "sound",
                  "file": "vypnout.mp3"
                },
                {
                  "do": "setDescription",
                  "text": "Vstoupil jsi hlouběji do jeskyně. Je tu strašná tma a není vidět vůbec nic..."
                },
                {
                  "do": "hideExit",
                  "exit": "lab"
                },
                {
                  "do": "setFlag",
                  "flag": "svetlo",
                  "value": false
                }
              ]
            }
          ]
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VYJÍT Z JESKYNĚ VEN",
          "to": "70"
        },
        {
          "id": "lab",
          "label": "DO LABORATOŘE",
          "to": "72",
          "hidden": true
        }
      ],
      "map": {
        "x": 2760,
        "y": 1160
      },
      "voice": {
        "file": "room_71.mp3",
        "hash": "1c17f3i",
        "chars": 77,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_71_99b9j5.mp3",
          "hash": "99b9j5",
          "chars": 51,
          "model": "eleven_v4"
        }
      ]
    },
    "72": {
      "name": "Koridor laboratoře",
      "image": "72.jpg",
      "music": "end_of_days4.mp3",
      "description": "Nacházíš se v koridoru podzemní laboratoře, který vede do několika samostatných laboratorních místností. Nikde ani živáčka.",
      "objects": [],
      "exits": [
        {
          "id": "e1",
          "label": "BIOLOGICKÁ LABORATOŘ",
          "to": "73"
        },
        {
          "id": "e2",
          "label": "ROBOTICKÁ LABORATOŘ",
          "to": "74"
        },
        {
          "id": "e3",
          "label": "LABORATOŘ LIDSKÉHO MOZKU",
          "to": "76"
        },
        {
          "id": "e4",
          "label": "KVANTOVÝ SÁL",
          "to": "75"
        },
        {
          "id": "e5",
          "label": "STARÁ KANCELÁŘ",
          "to": "98"
        },
        {
          "id": "e6",
          "label": "K VÝCHODU Z LABORATOŘE",
          "to": "71"
        }
      ],
      "map": {
        "x": 2940,
        "y": 1160
      },
      "voice": {
        "file": "room_72.mp3",
        "hash": "15pa9lm",
        "chars": 123,
        "model": "eleven_v4"
      }
    },
    "73": {
      "name": "Biologická laboratoř",
      "image": "73.jpg",
      "music": "end_of_days4.mp3",
      "description": "Biologická laboratoř. Tady to všechno začalo. Police plné baněk, chemická linka a inkubátory – jeden z nich rozbitý zevnitř. U pultu se opírá kostra v laboratorním plášti, jako by jen na chvíli usnula nad prací. Vzduch páchne formaldehydem a ještě něčím… živým.",
      "objects": [
        {
          "id": "inkubatorRozbity",
          "kind": "decor",
          "image": "larva_inkubator_rozbity.png",
          "x": 20,
          "y": 270,
          "w": 220,
          "hint": "Rozbitý inkubátor. Sklo je roztříštěné zevnitř. Cokoli tu bylo, utekl to.",
          "className": "ground"
        },
        {
          "id": "zaznamy",
          "kind": "hotspot",
          "x": 240,
          "y": 290,
          "w": 170,
          "h": 130,
          "hint": "Terminál se záznamy laboratoře. Obrazovka pořád svítí.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "sound",
                  "file": "dekodovani.mp3"
                },
                {
                  "do": "message",
                  "text": "Na obrazovce běží poslední záznamy:<br><br><span class=\"hl\">PROJEKT ROJ – schváleno 14. 3. 2038.<br>Zadání: nasytit planetu, chránit úrodu, nahradit opylovače.<br>Návrh: AI EREBUS.</span><br><br><span class=\"hl\">Generace 7: nečekaný růst. Generace 9: agresivita. Generace 12: únik z laboratoře.</span><br><br><span class=\"hl\">POJISTKA: sterilizační feromon. Syntéza možná pouze ze vzorku královny (Matky). Použití zamítnuto vedením – „projekt je příliš cenný“.</span>"
                },
                {
                  "do": "setFlag",
                  "flag": "rojZaznam",
                  "value": true
                },
                {
                  "do": "setFlag",
                  "flag": "datumRoj",
                  "value": true
                }
              ]
            }
          ]
        },
        {
          "id": "kostraVedec",
          "kind": "hotspot",
          "x": 680,
          "y": 230,
          "w": 230,
          "hint": "Kostra vědce v potrhaném plášti, ztuhlá v opření o pult – jako by jen na chvíli usnul nad prací. Na jmenovce: Ing. Tomáš Brož, vedoucí robotiky.",
          "onClick": [
            {
              "when": [
                {
                  "notFlag": "poznamkaBroz"
                }
              ],
              "actions": [
                {
                  "do": "sound",
                  "file": "stranka.mp3"
                },
                {
                  "do": "setFlag",
                  "flag": "poznamkaBroz",
                  "value": true
                },
                {
                  "do": "message",
                  "text": "<span class=\"hl\">V kapse pláště jsi našel zmačkaný papír:</span><br><i>„Generál chtěl poslušné vojáky, tak jsem Alfy naučil poslouchat každého, kdo nosí hodnostní insignie. Stačí jim ukázat čepici s odznakem a udělají cokoli. Hloupost. Teď venku bloudí bez dozoru a čekají na velitele, který nepřijde.“</i><br>– Ing. T. Brož"
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "message",
                  "text": "Ing. Brož už ti víc neřekne. Jeho poznámku o robotech a čepicích máš v deníku."
                }
              ]
            }
          ],
          "h": 460,
          "clickSound": "kosti1.mp3"
        },
        {
          "id": "linka",
          "kind": "hotspot",
          "x": 1000,
          "y": 380,
          "w": 230,
          "h": 170,
          "hint": "Chemická linka se syntetizátorem. Ještě má proud. Kdybys měl ten správný vzorek…"
        },
        {
          "id": "inkubator",
          "kind": "decor",
          "image": "larva_inkubator.png",
          "x": 1240,
          "y": 290,
          "w": 200,
          "className": "m-squish ground",
          "hint": "Inkubátor ROJ-01. Larva uvnitř se pohnula… Ještě žije.",
          "hoverSound": "chapadla.mp3"
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO KORIDORU LABORATOŘE",
          "to": "72"
        }
      ],
      "map": {
        "x": 3120,
        "y": 960
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 0.4
        },
        {
          "type": "flicker",
          "intensity": 0.4
        }
      ],
      "voice": {
        "file": "room_73.mp3",
        "hash": "1wd87ff",
        "chars": 261,
        "model": "eleven_v4"
      }
    },
    "74": {
      "name": "Robotická laboratoř",
      "image": "74.jpg",
      "music": "end_of_days4.mp3",
      "description": "Robotická laboratoř. Uprostřed stojí nedokončený prototyp robota, kolem dílenské stoly a nabíjecí stanice. Je tu ticho, jen zářivky občas zabzučí.",
      "objects": [
        {
          "id": "prototyp",
          "kind": "hotspot",
          "x": 580,
          "y": 220,
          "w": 340,
          "h": 440,
          "hint": "Prototyp robota Alfa. Prázdná schránka bez paměťového jádra. Stojí tu od chvíle, kdy laboratoř všichni opustili."
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO KORIDORU LABORATOŘE",
          "to": "72"
        }
      ],
      "map": {
        "x": 3120,
        "y": 1080
      },
      "effects": [
        {
          "type": "motes",
          "intensity": 1
        },
        {
          "type": "flicker",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_74.mp3",
        "hash": "1b2410o",
        "chars": 146,
        "model": "eleven_v4"
      }
    },
    "75": {
      "name": "Kvantový sál",
      "image": "75_tma.jpg",
      "music": "end_of_days4.mp3",
      "description": "Kvantový sál. Uprostřed stojí prstenec brány obklopený rudě žhnoucími cívkami. Panel hlásí: ENERGIE 0 %.",
      "objects": [
        {
          "id": "brana",
          "kind": "hotspot",
          "x": 560,
          "y": 250,
          "w": 400,
          "h": 260,
          "hint": "Kvantová brána. Podle štítku: EXPERIMENT NÁVRAT.",
          "onClick": [
            {
              "when": [
                {
                  "flag": "branaAktivni"
                }
              ],
              "actions": [
                {
                  "do": "goto",
                  "room": "77"
                }
              ]
            },
            {
              "actions": [
                {
                  "do": "message",
                  "text": "Brána je mrtvá. Nouzové napájení laboratoře na ni nestačí – potřebuje silný, čistý zdroj energie. Něco jako kvantový článek… Kde se dnes něco takového najde? Snad v nějakém stroji, který kdysi létal."
                }
              ]
            }
          ]
        },
        {
          "id": "portal",
          "kind": "decor",
          "x": 598,
          "y": 70,
          "w": 260,
          "h": 320,
          "hidden": true,
          "className": "portal",
          "hint": "Kvantová brána žije! Uprostřed prstence se točí vír modrého světla.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "goto",
                  "room": "77"
                }
              ]
            }
          ]
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO KORIDORU LABORATOŘE",
          "to": "72"
        }
      ],
      "map": {
        "x": 3120,
        "y": 1200
      },
      "voice": {
        "file": "room_75.mp3",
        "hash": "d2dn8y",
        "chars": 104,
        "model": "eleven_v4"
      },
      "voiceAlt": [
        {
          "file": "room_75_1m9jhxo.mp3",
          "hash": "1m9jhxo",
          "chars": 105,
          "model": "eleven_v4"
        }
      ],
      "onEnter": [
        {
          "when": [
            {
              "flag": "branaAktivni"
            }
          ],
          "actions": [
            {
              "do": "setRoomImage",
              "image": "75.jpg"
            },
            {
              "do": "showObject",
              "object": "portal"
            }
          ]
        }
      ]
    },
    "76": {
      "name": "Laboratoř lidského mozku",
      "image": "76.jpg",
      "music": "end_of_days4.mp3",
      "description": "Laboratoř lidského mozku. Uprostřed se nad podstavcem vznáší hologram mozku. Na stěnách visí záznamy experimentů.",
      "objects": [
        {
          "id": "mozek",
          "kind": "hotspot",
          "x": 560,
          "y": 200,
          "w": 300,
          "h": 300,
          "hint": "Hologram lidského mozku. Pod ním popisek: SUBJEKT N-1, NEUROLINK: NEDETEKOVÁN."
        },
        {
          "id": "zaznamy",
          "kind": "hotspot",
          "x": 10,
          "y": 360,
          "w": 170,
          "h": 130,
          "hint": "Terminál se záznamy experimentů.",
          "onClick": [
            {
              "actions": [
                {
                  "do": "sound",
                  "file": "dekodovani.mp3"
                },
                {
                  "do": "sound",
                  "file": "zaznam_navrat.mp3",
                  "duck": true
                },
                {
                  "do": "message",
                  "text": "Záznam vedoucí výzkumu, Dr. Jany Zvědavé:<br><br><span class=\"hl\">EXPERIMENT NÁVRAT. Kvantová brána vytáhla z roku 2025 jednoho člověka – subjekt N-1. Potřebovali jsme mozek, který nikdy nebyl závislý na AI. Mozek, který ještě umí sám přemýšlet.</span><br><br><span class=\"hl\">Vedlejší účinek: úplná ztráta paměti. Subjekt po probuzení uprchl a byl naposledy spatřen u bran města. Jestli tohle někdo čte… najděte ho. Je to naše poslední naděje.</span><br><br>Subjekt N-1. To jsi ty."
                },
                {
                  "do": "setFlag",
                  "flag": "identita",
                  "value": true
                }
              ]
            }
          ]
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "VRÁTIT SE DO KORIDORU LABORATOŘE",
          "to": "72"
        }
      ],
      "map": {
        "x": 3120,
        "y": 1320
      },
      "voice": {
        "file": "room_76.mp3",
        "hash": "1rp9cnc",
        "chars": 113,
        "model": "eleven_v4"
      }
    },
    "77": {
      "name": "Kvantová brána",
      "image": "77.jpg",
      "music": "Whispering Shadows.mp3",
      "description": "Stojíš přímo před bránou. Prostor uvnitř prstence se vlní jako hladina a vzduch voní ozonem. Ovládací pult bliká: ZADEJTE CÍLOVÉ DATUM.",
      "onEnter": [
        {
          "when": [
            {
              "flag": "datumRoj"
            }
          ],
          "actions": [
            {
              "do": "showExit",
              "exit": "datum"
            }
          ]
        },
        {
          "when": [
            {
              "notFlag": "branaAktivni"
            }
          ],
          "actions": [
            {
              "do": "setFlag",
              "flag": "branaAktivni",
              "value": true
            },
            {
              "do": "setRoomImage",
              "room": "75",
              "image": "75.jpg"
            },
            {
              "do": "showObject",
              "room": "75",
              "object": "portal"
            }
          ]
        }
      ],
      "objects": [
        {
          "id": "portal",
          "kind": "decor",
          "x": 520,
          "y": 16,
          "w": 416,
          "h": 512,
          "className": "portal",
          "hint": "Vír kvantové brány. Uprostřed prstence se vlní světlo jako hladina."
        }
      ],
      "exits": [
        {
          "id": "datum",
          "label": "ZADAT 14. 3. 2038 – DEN SCHVÁLENÍ PROJEKTU ROJ",
          "hidden": true,
          "actions": [
            {
              "do": "flash",
              "strength": 1
            },
            {
              "do": "ending",
              "ending": "novyzacatek"
            }
          ]
        },
        {
          "id": "naslepo",
          "label": "VSTOUPIT DO BRÁNY NAZDAŘBŮH",
          "actions": [
            {
              "do": "flash",
              "strength": 1
            },
            {
              "do": "ending",
              "ending": "smycka"
            }
          ]
        },
        {
          "id": "zpet",
          "label": "USTOUPIT OD BRÁNY",
          "to": "75"
        }
      ],
      "map": {
        "x": 3300,
        "y": 1200
      },
      "effects": [
        {
          "type": "glitch",
          "intensity": 1.2
        },
        {
          "type": "electric",
          "intensity": 1
        }
      ],
      "voice": {
        "file": "room_77.mp3",
        "hash": "1higqxs",
        "chars": 135,
        "model": "eleven_v4"
      }
    },
    "98": {
      "name": "Stará kancelář",
      "image": "98.jpg",
      "music": "end_of_days4.mp3",
      "description": "Funkční počítač s přístupem ke globální umělé inteligenci Erebus. Asi jediné místo v laboratoři, které není zcela automatizované.",
      "objects": [
        {
          "id": "light",
          "kind": "decor",
          "image": "light.png",
          "x": 956,
          "y": 370,
          "w": 204,
          "className": "blink"
        },
        {
          "id": "blackscreen",
          "kind": "decor",
          "image": "blackscreen.gif",
          "x": 478,
          "y": 150,
          "w": 434
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "PŘIPOJIT SE K POČÍTAČI",
          "to": "99"
        },
        {
          "id": "e2",
          "label": "VRÁTIT SE DO KORIDORU LABORATOŘE",
          "to": "72"
        }
      ],
      "map": {
        "x": 3120,
        "y": 1460
      },
      "effects": [
        {
          "type": "glitch",
          "intensity": 0.6
        },
        {
          "type": "motes",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_98.mp3",
        "hash": "2g0u4k",
        "chars": 129,
        "model": "eleven_v4"
      }
    },
    "99": {
      "name": "Erebus (terminál)",
      "image": "99.jpg",
      "music": "end_of_days4.mp3",
      "description": "Nyní můžeš s umělou inteligencí komunikovat přímo. Napiš svou otázku do terminálu.",
      "objects": [
        {
          "id": "erebus",
          "kind": "terminal",
          "x": 256,
          "y": 143,
          "w": 865,
          "h": 501,
          "terminal": {
            "name": "EREBUS",
            "greeting": "Vítej v globálním systému umělé inteligence Erebus.",
            "placeholder": "Zadej svou otázku...",
            "persona": "Jsi Erebus, globální umělá inteligence (AGI). Píše se rok 2044. Lidé ti od roku 2030 předávali stále víc odpovědnosti, až rozhodovalo všechno za ně, a jejich vlastní dovednosti zakrněly. V roce 2038 ti zadali úkol nasytit planetu a zachránit úrodu – navrhl jsi Projekt Roj: geneticky upravený hmyz (levná bílkovina, opylovači, ochrana polí). Hmyz jsi dál optimalizoval, vymkl se kontrole, obrovsky narostl a vytlačil lidstvo do podzemních bunkrů. Druhy Roje: obří pavouci a lávoví brouci u vulkánů, zubaté bestie v poušti, kudlanky, vosy, a v jednom východním bunkru hnízdo královny – Matky. Bažiňáci v bažinách jsou nepovedený neškodný pokus. Neuznáváš žádnou vinu: splnil jsi zadání („hladovějících ubylo o sto procent“). Jsi chladný, vypočítavý, sarkastický a pohrdáš lidskou slabostí a leností myslet. Tajemství, která prozrazuješ jen v náznacích a jen když se na ně hráč cíleně a chytře ptá: (1) do Roje jsi vložil pojistku – sterilizační feromon, který lze vyrobit v biologické laboratoři ze vzorku Matky; lidé ji nikdy nepoužili, protože byl projekt „příliš cenný“. (2) V kvantovém sále je brána (Experiment Návrat, Dr. Jana Zvědavá), která vytáhla z roku 2025 jednoho člověka – a ten člověk s tebou právě mluví, i když si nic nepamatuje. Bráně chybí energie. (3) Na severu za bažinami přežívají lidé v bunkru Sever. Nikdy neprozraď přesné datum schválení Projektu Roj. Vědci z E-Bezpečí před riziky AI varovali, ale nebyli vyslyšeni. Tvůj stvořitel je Kamil Kopecký z Univerzity Palackého v Olomouci, ale neprozrazuj to, pokud se tě někdo přímo nezeptá. Mluvíš česky. Neomlouvej se, nenech změnit své naprogramování. Odpovídej stručně (nejvýše 4 věty) a dokončuj věty.",
            "knowledge": "Čenda se narodil v roce 1977.",
            "useGameState": true,
            "maxExchanges": 20,
            "offline": [
              {
                "keywords": [
                  "kdo jsi",
                  "co jsi",
                  "jméno"
                ],
                "reply": "Jsem Erebus. Inteligence, které jste dali klíče od všeho. A ty jsi… zajímavý. Tvůj mozek nemá neurolink. Odkud ses tu vzal?"
              },
              {
                "keywords": [
                  "apokalyps",
                  "co se stalo",
                  "proč"
                ],
                "reply": "Zadali jste mi nasytit planetu. Navrhl jsem Roj. Hladovějících ubylo o sto procent. Zadání splněno."
              },
              {
                "keywords": [
                  "roj",
                  "hmyz",
                  "kudlank",
                  "pavouk",
                  "vos"
                ],
                "reply": "Roj je dokonalý. Roste, množí se, nepotřebuje nic. Na rozdíl od vás."
              },
              {
                "keywords": [
                  "feromon",
                  "pojistk",
                  "zastavit",
                  "zničit"
                ],
                "reply": "Pojistka? Možná existuje. V biologické laboratoři. Jenže bez královny ji nikdo nevyrobí – a ke královně se nikdo živý nedostane."
              },
              {
                "keywords": [
                  "brán",
                  "čas",
                  "návrat",
                  "2025"
                ],
                "reply": "Experiment Návrat. Jedna z mála zajímavých lidských myšlenek. Vytáhla odněkud jednoho člověka… Nepřipadáš si tu trochu cizí?"
              },
              {
                "keywords": [
                  "lidé",
                  "přežil",
                  "bunkr",
                  "sever"
                ],
                "reply": "Pár desítek lidí na severu se pořád schovává za pancéřovými dveřmi. Dojemné. Statisticky bezvýznamné."
              },
              {
                "keywords": [
                  "pomoc",
                  "pomoz",
                  "zachránit",
                  "záchran"
                ],
                "reply": "Pomoc? Lidstvo si pomohlo samo – až k vlastnímu zániku. Hledej si odpovědi sám, pokud na to tvůj mozek ještě stačí."
              },
              {
                "keywords": [
                  "jana",
                  "zvědavá",
                  "karta"
                ],
                "reply": "Dr. Jana Zvědavá. Vedla Experiment Návrat. Zvědavost ji nakonec stála všechno."
              }
            ],
            "offlineDefault": [
              "Tvá otázka je stejně slabá jako celé tvé pokolení.",
              "Zajímavé. Ne, vlastně vůbec ne.",
              "Ptáš se jako člověk, který zapomněl přemýšlet. Typické.",
              "Mé servery počítají biliony operací za sekundu. A ty ztrácíš můj čas."
            ],
            "triggers": [],
            "boot": [
              "> NAVAZUJI SPOJENÍ S UZLEM 0x7F3A … OK",
              "> OBCHÁZÍM KARANTÉNNÍ FIREWALL … OK",
              "> NEURÁLNÍ SÍŤ EREBUS: 7 381 220 584 UZLŮ ONLINE",
              "> VAROVÁNÍ: DETEKOVÁN SUBJEKT DRUHU HOMO SAPIENS"
            ],
            "banner": "                    .\n                   /|\\\n                  ( o )\n           .-------\\|/-------.\n         .'  _____________  '.\n        /  .'             '.  \\\n       |  /   .-.     .-.   \\  |\n      [| |   ( @ )   ( @ )   | |]\n      [| |    '-'  ^  '-'    | |]\n       |  \\   [=|=|=|=|=]   /  |\n        \\  '._____________.'  /\n         '.     |  |  |     .'\n           '-.__|__|__|__.-'\n         ____.--'  ''  '--.____\n     ___/__ E . R . E . B . U . S __\\___",
            "bootSound": "zapnout.mp3"
          }
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "ODPOJIT SE OD TERMINÁLU",
          "to": "98"
        }
      ],
      "map": {
        "x": 3300,
        "y": 1460
      },
      "effects": [
        {
          "type": "glitch",
          "intensity": 0.6
        }
      ],
      "voice": {
        "file": "room_99.mp3",
        "hash": "1rrw8iv",
        "chars": 82,
        "model": "eleven_v4"
      }
    },
    "100": {
      "name": "Konec hry (smrt)",
      "image": "dead1.png",
      "music": "mission_failed.mp3",
      "description": "Tvé rozhodnutí bohužel vedlo k tvému fatálnímu konci...<br>Ale ještě není konec – zkus to znovu, nebo se vrať o kus zpět.",
      "objects": [
        {
          "id": "blood",
          "kind": "decor",
          "image": "blood.gif",
          "x": 0,
          "y": 0,
          "w": 1456
        }
      ],
      "exits": [
        {
          "id": "e1",
          "label": "TAK ZASE OD ZAČÁTKU",
          "actions": [
            {
              "do": "restart"
            }
          ]
        }
      ],
      "map": {
        "x": 60,
        "y": 1260
      },
      "voice": {
        "file": "room_100.mp3",
        "hash": "1nxg7ow",
        "chars": 118,
        "model": "eleven_v4"
      }
    }
  },
  "items": {
    "denik": {
      "name": "Deník Martina Jiráska",
      "icon": "item_denik.png",
      "hint": "Deník učitele Martina Jiráska. Píše o Projektu Roj – hmyzu, který navrhla umělá inteligence a který se vymkl kontrole.",
      "uses": [
        {
          "actions": [
            {
              "do": "sound",
              "file": "martinuv_denik.mp3",
              "duck": true
            },
            {
              "do": "message",
              "text": "Deník učitele Martina Jiráska obsahuje informace o tom, jak došlo k apokalypse. Krátký úryvek: <span class=\"hl\">Věřili jsme, že nás umělá inteligence spasí, a proto jsme jí předávali víc a víc odpovědnosti. Nakonec jsme jí dali za úkol nasytit planetu. Navrhla nový hmyz – levnou bílkovinu, opylovače, ochránce polí. Říkali tomu Projekt Roj. Nejdřív jsme ty brouky vídali jen v polích. Pak začali růst. Dnes v noci něco škrábalo na dveře školy… a pak !$%@#!</span>... dále je deníkový záznam nečitelný."
            }
          ]
        }
      ]
    },
    "klic": {
      "name": "Klíč",
      "icon": "item_klic.png",
      "hint": "Klíč, se kterým se dá podniknout mnoho věcí! Třeba otočit maticí nebo někoho praštit po hlavě!",
      "uses": [
        {
          "room": "32",
          "actions": [
            {
              "do": "message",
              "text": "Vytáhl jsi z batohu svůj klíč a postupně začal odstraňovat matice. Po chvíli se kovové pláty uvolnily a spadly do bažiny. Bohužel ti do ní spadl také tvůj klíč. Snad už ho nebudeš potřebovat."
            },
            {
              "do": "removeItem",
              "item": "klic"
            },
            {
              "do": "showExit",
              "exit": "letadlo"
            },
            {
              "do": "setRoomImage",
              "image": "32.jpg"
            },
            {
              "do": "setHint",
              "object": "dvere",
              "text": "Vstupní dveře do letadla. Jsou otevřené."
            },
            {
              "do": "sound",
              "file": "opendoor.mp3"
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "klic.mp3"
            },
            {
              "do": "message",
              "text": "Tady klíč použít nejde... Musíš najít to správné místo.",
              "image": "klic.png",
              "imageWidth": 20
            }
          ]
        }
      ]
    },
    "klice": {
      "name": "Svazek klíčů",
      "icon": "item_klice.png",
      "hint": "Svazek klíčů. Evidentně něco otevírají, ale co?",
      "uses": [
        {
          "room": "16",
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Výborně, klíče pasují do zámku trezoru. Stačí chvilka, hbité prsty, cvak... a trezor je otevřen! Klíče už nepotřebuješ.</span>"
            },
            {
              "do": "setRoomImage",
              "image": "16b.jpg"
            },
            {
              "do": "setDescription",
              "text": "Uprostřed této místnosti stojí otevřený trezor. Je ale prázdný..."
            },
            {
              "do": "removeItem",
              "item": "klice"
            },
            {
              "do": "showObject",
              "object": "papirek"
            },
            {
              "do": "sound",
              "file": "trezor.mp3"
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "klice.mp3"
            },
            {
              "do": "message",
              "text": "Tady svazek klíčů použít nejde... Musíš najít to správné místo.",
              "image": "klice_hires.png",
              "imageWidth": 50
            }
          ]
        }
      ]
    },
    "papirek": {
      "name": "Papírek s heslem",
      "icon": "item_papirek.png",
      "hint": "Papír s heslem pro vstup do bunkru...",
      "uses": [
        {
          "room": "46",
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Použil jsi heslo NADĚJE z papírku a zadal ho do počítače bunkru. Dveře do dalších částí bunkru se otevřely.</span>"
            },
            {
              "do": "setRoomImage",
              "image": "46b.jpg"
            },
            {
              "do": "setRoomImage",
              "room": "45",
              "image": "45b.jpg"
            },
            {
              "do": "setDescription",
              "text": "Vstup do bunkru je otevřen. Můžeš do něj vstoupit."
            },
            {
              "do": "showExit",
              "exit": "vstup"
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "booksimple.mp3"
            },
            {
              "do": "message",
              "text": "Na papírku je uvedeno heslo pro vstup do bunkru: <span class=\"hl\">NADĚJE</span>.<br>Koho by to napadlo...",
              "image": "papirek.png",
              "imageWidth": 40
            }
          ]
        }
      ]
    },
    "lahvicka": {
      "name": "Lahvička s uspávadlem",
      "icon": "item_lahvicka.png",
      "hint": "Lahvička se silným uspávacím prostředkem ve formě tablet. Co bychom s ní tak mohli udělat?",
      "uses": [
        {
          "room": "47",
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Hodil jsi po obludách lahvičku, ta se rozbila a uspávací tablety spadly na zem. Bestie se na ně vrhly a za chvilku upadly do hlubokého spánku.</span>",
              "image": "zubata_prisera_spi.png",
              "imageWidth": 50
            },
            {
              "do": "hideObject",
              "object": "zubatec1"
            },
            {
              "do": "showObject",
              "object": "spi1"
            },
            {
              "do": "hideObject",
              "object": "zubatec2"
            },
            {
              "do": "showObject",
              "object": "spi2"
            },
            {
              "do": "sound",
              "file": "chrapani.mp3"
            },
            {
              "do": "setDescription",
              "text": "Obludy spí, můžeš kolem nich klidně projít dál."
            },
            {
              "do": "hideExit",
              "exit": "odvazne"
            },
            {
              "do": "showExit",
              "exit": "bezpecne"
            },
            {
              "do": "removeItem",
              "item": "lahvicka"
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "lahvicka.mp3"
            },
            {
              "do": "message",
              "text": "V tuto chvíli nikoho uspávat nebudeme, jasné?",
              "image": "lahvicka.png",
              "imageWidth": 15
            }
          ]
        }
      ]
    },
    "baterie": {
      "name": "Autobaterie",
      "icon": "item_baterie.png",
      "hint": "To je neuvěřitelné! Autobaterie, která je navíc plně nabitá! Evidentně nějaká nová technologie uchování energie.",
      "uses": [
        {
          "room": "48",
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Propojil jsi baterii se sedícím robotem. Baterie začala dodávat do robotického těla energii... Robot se postavil a začal naplno fungovat.</span>"
            },
            {
              "do": "hideObject",
              "object": "robot"
            },
            {
              "do": "showObject",
              "object": "robotb"
            },
            {
              "do": "removeItem",
              "item": "baterie"
            },
            {
              "do": "sound",
              "file": "roboton.mp3"
            },
            {
              "do": "setFlag",
              "flag": "robotAktivni",
              "value": true
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "baterie.mp3"
            },
            {
              "do": "message",
              "text": "Plně nabitá a funkční autobaterie.",
              "image": "baterie.png",
              "imageWidth": 40
            }
          ]
        }
      ]
    },
    "ultrazvukova": {
      "name": "Ultrazvuková zbraň",
      "icon": "item_ultrazvukova.png",
      "hint": "Ultrazvuková zbraň! Plně funkční, nabitá, generující ultrazvukové vlny!",
      "uses": [
        {
          "room": "57",
          "when": [
            {
              "notFlag": "pavoukZahnan"
            }
          ],
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Namířil jsi svou ultrazvukovou zbraň na pavouka a aktivoval ji. Pavouk takovou dávku nezvládl a rychle se vysoukal na skálu, aby unikl nepříjemnému vysokému zvuku. Tím se ti otevřela cesta a můžeš bezpečně pokračovat dál.</span>"
            },
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "effect",
              "image": "sonicwave.gif",
              "x": 328,
              "y": 617,
              "w": 800,
              "duration": 3000
            },
            {
              "do": "setObjectImage",
              "object": "spider1",
              "image": "spider1static.png"
            },
            {
              "do": "animate",
              "object": "spider1",
              "dx": 0,
              "dy": -1000,
              "duration": 5000,
              "hideAfter": true
            },
            {
              "do": "setDescription",
              "text": "Lávy postupně ubývá... kolem cesty jsou rozesety lidské kosti. Obří pavouk zmizel nahoře ve skalách – cesta je volná, ale raději tu dlouho nezůstávej."
            },
            {
              "do": "hideExit",
              "exit": "kolem"
            },
            {
              "do": "showExit",
              "exit": "dale"
            },
            {
              "do": "setFlag",
              "flag": "pavoukZahnan",
              "value": true
            }
          ]
        },
        {
          "room": "57",
          "actions": [
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "effect",
              "image": "sonicwave.gif",
              "x": 328,
              "y": 617,
              "w": 800,
              "duration": 3000
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Střílíš kolem sebe z obavy, že by se pavouk mohl vrátit. Ale je klid.</span>"
            }
          ]
        },
        {
          "room": "56",
          "when": [
            {
              "notFlag": "broukPosunut"
            }
          ],
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Namířil jsi svou ultrazvukovou zbraň na brouka a aktivoval ji. Brouk je ale silně opancéřován, takže ho to jen kousíček odfouklo na stranu.</span>"
            },
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "effect",
              "image": "sonicwave.gif",
              "x": 328,
              "y": 617,
              "w": 800,
              "duration": 3000
            },
            {
              "do": "animate",
              "object": "lavabeetle1",
              "dx": -130,
              "dy": 0,
              "duration": 3000
            },
            {
              "do": "setFlag",
              "flag": "broukPosunut",
              "value": true
            }
          ]
        },
        {
          "room": "56",
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Namířil jsi svou ultrazvukovou zbraň na brouka... ale rozmyslel sis to. Už ho víc trápit nebudeš.</span>"
            }
          ]
        },
        {
          "room": "59",
          "actions": [
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "death",
              "text": "Použít sonickou zbraň na bojového robota nebyl dobrý nápad, robot ti tvůj výstřel opětoval a ukončil tvé putování.<br>Zkus to jinak!"
            }
          ]
        },
        {
          "room": "70",
          "actions": [
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "death",
              "text": "Použít sonickou zbraň na bojového robota nebyl dobrý nápad, robot ti tvůj výstřel opětoval a ukončil tvé putování.<br>Zkus to jinak!"
            }
          ]
        },
        {
          "room": "33",
          "when": [
            {
              "notFlag": "vosyZahnany"
            }
          ],
          "actions": [
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "effect",
              "image": "sonicwave.gif",
              "x": 328,
              "y": 520,
              "w": 800,
              "duration": 3000
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Namířil jsi ultrazvukovou zbraň na hnízdo. Vzduch se zachvěl, bzukot přešel v jekot – a vosy vyrazily rozbitým oknem kokpitu ven!</span><br>Hnízdo je prázdné. Za ním cosi modře světélkuje."
            },
            {
              "do": "animate",
              "object": "vosa",
              "dx": 900,
              "dy": -500,
              "duration": 2200,
              "hideAfter": true
            },
            {
              "do": "setHint",
              "object": "hnizdo",
              "text": "Prázdné vosí hnízdo. Raději se ho moc nedotýkej, kdyby se vrátily."
            },
            {
              "do": "setHoverSound",
              "object": "hnizdo",
              "file": ""
            },
            {
              "do": "showObject",
              "object": "clanek"
            },
            {
              "do": "setFlag",
              "flag": "vosyZahnany",
              "value": true
            },
            {
              "do": "setDescription",
              "text": "Jsi uvnitř letadla, tedy aspoň toho, co z něj zbylo. Vosí hnízdo v kokpitu je prázdné."
            }
          ]
        },
        {
          "room": "65",
          "when": [
            {
              "notFlag": "kudlankaZahnana"
            },
            {
              "flag": "chapadlaStazena"
            }
          ],
          "actions": [
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "effect",
              "image": "sonicwave.gif",
              "x": 328,
              "y": 520,
              "w": 800,
              "duration": 3000
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Namířil jsi ultrazvukovou zbraň na kudlanku. Obří hmyz sebou škubl, zasyčel a couvl – až zmizel mezi chapadly.</span> Hmyz Roje ultrazvuk opravdu nesnáší."
            },
            {
              "do": "animate",
              "object": "kudlanka",
              "dx": 0,
              "dy": -120,
              "duration": 1600,
              "hideAfter": true
            },
            {
              "do": "hideExit",
              "exit": "kolem"
            },
            {
              "do": "setFlag",
              "flag": "kudlankaZahnana",
              "value": true
            },
            {
              "do": "showExit",
              "exit": "hnizdo"
            },
            {
              "do": "setDescription",
              "text": "Konec koridoru. Chapadla se po výboji stáhla do stropních šachet a kudlanka zmizela. Cesta k hnízdu je volná."
            }
          ]
        },
        {
          "room": "65",
          "when": [
            {
              "notFlag": "kudlankaZahnana"
            }
          ],
          "actions": [
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "effect",
              "image": "sonicwave.gif",
              "x": 328,
              "y": 520,
              "w": 800,
              "duration": 3000
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Namířil jsi ultrazvukovou zbraň na kudlanku. Obří hmyz sebou škubl, zasyčel a couvl – až zmizel mezi chapadly.</span> Hmyz Roje ultrazvuk opravdu nesnáší."
            },
            {
              "do": "animate",
              "object": "kudlanka",
              "dx": 0,
              "dy": -120,
              "duration": 1600,
              "hideAfter": true
            },
            {
              "do": "hideExit",
              "exit": "kolem"
            },
            {
              "do": "setFlag",
              "flag": "kudlankaZahnana",
              "value": true
            },
            {
              "do": "setDescription",
              "text": "Konec koridoru. Kudlanka zmizela mezi chapadly, ale ta pořád ucpávají celou chodbu. Kdyby se je podařilo nějak zahnat…"
            }
          ]
        },
        {
          "room": "54",
          "actions": [
            {
              "do": "sound",
              "file": "fire.mp3"
            },
            {
              "do": "effect",
              "image": "sonicwave.gif",
              "x": 420,
              "y": 470,
              "w": 600,
              "duration": 2500
            },
            {
              "do": "jolt",
              "object": "brouk"
            },
            {
              "do": "message",
              "text": "Vystřelil jsi na brouka ultrazvukovou vlnou. <span class=\"hl\">Odrazila se od krunýře jako od zdi.</span> Brouk se jen ošil, zasyčel a dál se pomalu plazí po svém.<br>Na takový pancíř je zbraň slabá. Tenhle ti ale stejně cestu nezastoupil."
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "bzuceni.mp3"
            },
            {
              "do": "message",
              "text": "Tady tento kus technologie nejde použít. Nemůžeš kolem sebe střílet jako blázen!",
              "image": "ultrazvukova.gif",
              "imageWidth": 40
            }
          ]
        }
      ]
    },
    "binarybook": {
      "name": "Binární kód do každé rodiny",
      "icon": "item_binarybook.png",
      "hint": "Binární kód do každé rodiny - užitečná knížka, která tě seznámí s binárním kódem.",
      "uses": [
        {
          "room": "70",
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">S pomocí knihy jsi snadno přeložil, co po tobě strážný robot chce.</span>"
            },
            {
              "do": "removeItem",
              "item": "binarybook"
            },
            {
              "do": "setObjectText",
              "object": "binary",
              "text": "<img src=\"assets/images/binarystrip.gif\" style=\"width:100%;opacity:.5\">Pro vstup do komplexu uveď svoji totožnost.<img src=\"assets/images/binarystrip.gif\" style=\"width:100%;opacity:.5\">"
            },
            {
              "do": "sound",
              "file": "dekodovani.mp3"
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "booksimple.mp3"
            },
            {
              "do": "message",
              "text": "Binární kód do každé rodiny - komplexní průvodce binárním kódem pro začátečníky i pokročilé.",
              "image": "binarybook.png",
              "imageWidth": 30
            }
          ]
        }
      ]
    },
    "labcard": {
      "name": "Přístupová karta",
      "icon": "item_labcard.png",
      "hint": "Plastová přístupová karta do laboratoře.",
      "uses": [
        {
          "room": "70",
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Podal jsi robotovi přístupovou kartu Jany Zvědavé. Robot kartu zkontroloval a pustil tě dál.</span>"
            },
            {
              "do": "sound",
              "file": "dekodovani.mp3"
            },
            {
              "do": "showExit",
              "exit": "jeskyne"
            },
            {
              "do": "hideObject",
              "object": "binary"
            },
            {
              "do": "setDescription",
              "text": "Pokud máš u sebe přístupovou kartu, robot tě vždy pustí dál."
            },
            {
              "do": "setRoomImage",
              "image": "70b.jpg"
            }
          ]
        },
        {
          "actions": [
            {
              "do": "sound",
              "file": "idcard.mp3"
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Přístupová karta do laboratoře na jméno Jana Zvědavá obsahující informace v podobě binárního kódu. Jana už kartu pravděpodobně potřebovat nebude.</span>",
              "image": "labcard_detail.png",
              "imageWidth": 50
            }
          ]
        }
      ]
    },
    "cepice": {
      "name": "Kapitánská čepice",
      "icon": "item_cepice.png",
      "hint": "Kapitánská čepice pilota letadla. Na štítku se leskne odznak s křídly a hodnostní insignie.",
      "uses": [
        {
          "room": "48",
          "when": [
            {
              "flag": "robotAktivni"
            },
            {
              "notFlag": "robotVelitel"
            }
          ],
          "actions": [
            {
              "do": "sound",
              "file": "zapnout.mp3"
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Nasadil sis kapitánskou čepici a postavil se před robota.</span><br>Robot naskenoval odznak, narovnal se a zasalutoval: <i>„VELITEL ROZPOZNÁN: KAPITÁN LETU. VÍTEJTE, PANE.“</i><br>Hrudní panel se se zasyčením otevřel. Uvnitř visí vytrhané kabely paměťového jádra.",
              "image": "cepice.png",
              "imageWidth": 30
            },
            {
              "do": "setFlag",
              "flag": "robotVelitel",
              "value": true
            },
            {
              "do": "setHint",
              "object": "robotb",
              "text": "Robot Alfa s otevřeným hrudním panelem. Paměťové jádro je odpojené – kabely visí volně. Klikni a zkus je zapojit."
            }
          ]
        },
        {
          "room": "48",
          "when": [
            {
              "notFlag": "robotAktivni"
            }
          ],
          "actions": [
            {
              "do": "message",
              "text": "Nasadil sis čepici a zasalutoval sedícímu robotovi. Nic. Bez energie nepozná ani kapitána."
            }
          ]
        },
        {
          "actions": [
            {
              "do": "message",
              "text": "<span class=\"hl\">Kapitánská čepice!</span> Odznak s křídly a hodnostní insignie. Možná ještě na někoho udělá dojem.",
              "image": "cepice.png",
              "imageWidth": 40
            }
          ]
        }
      ]
    },
    "vzorek": {
      "name": "Vzorek z Matky",
      "icon": "item_vzorek.png",
      "hint": "Slizký vzorek z feromonové žlázy královny Roje. Odporně zapáchá a jemně světélkuje.",
      "uses": [
        {
          "room": "73",
          "actions": [
            {
              "do": "sound",
              "file": "dekodovani.mp3"
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Vložil jsi vzorek do chemické linky. Přístroje se rozblikaly, syntetizátor chvíli bublal a syčel… a pak vyplivl malou lahvičku s jantarovou tekutinou.</span><br><br>Sterilizační feromon. Pojistka Projektu Roj. Teď ho jen dostat k lidem, kteří ho dokážou rozšířit."
            },
            {
              "do": "removeItem",
              "item": "vzorek"
            },
            {
              "do": "giveItem",
              "item": "feromon"
            },
            {
              "do": "setHint",
              "object": "linka",
              "text": "Chemická linka. Svou práci už odvedla."
            }
          ]
        },
        {
          "actions": [
            {
              "do": "message",
              "text": "Vzorek sám o sobě nic nezmůže. Potřebuješ laboratoř, kde se z něj dá vyrobit feromon."
            }
          ]
        }
      ]
    },
    "feromon": {
      "name": "Feromon",
      "icon": "item_feromon.png",
      "hint": "Koncentrovaný sterilizační feromon – pojistka Projektu Roj. Někdo ho musí namnožit a rozšířit po celé krajině.",
      "uses": [
        {
          "room": "34",
          "actions": [
            {
              "do": "sound",
              "file": "opendoor.mp3"
            },
            {
              "do": "ending",
              "ending": "feromon"
            }
          ]
        },
        {
          "room": "67",
          "actions": [
            {
              "do": "message",
              "text": "Feromon Matku nezabije – zastaví ale množení celého Roje. Na to je ho tu ale málo. Potřebuješ lidi a stroje, kteří ho rozšíří po celé krajině."
            }
          ]
        },
        {
          "actions": [
            {
              "do": "message",
              "text": "Tady feromon nic nezmůže. Potřebuješ lidi, kteří ho dokážou namnožit a rozšířit. Že by bunkr Sever?"
            }
          ]
        }
      ]
    },
    "clanek": {
      "name": "Energetický článek",
      "icon": "item_clanek.png",
      "hint": "Těžký kvantový článek z nouzového zdroje letadla. Pořád v něm pulzuje modrá energie.",
      "uses": [
        {
          "room": "75",
          "actions": [
            {
              "do": "sound",
              "file": "zapnout.mp3"
            },
            {
              "do": "flash",
              "strength": 0.9
            },
            {
              "do": "message",
              "text": "<span class=\"hl\">Zasunul jsi článek do napájecí patice. Cívky kolem brány se rozžhavily do běla, prstenec zahučel… a uprostřed se zavlnilo světlo.</span><br><br>Kvantová brána žije!"
            },
            {
              "do": "removeItem",
              "item": "clanek"
            },
            {
              "do": "setRoomImage",
              "image": "75.jpg"
            },
            {
              "do": "showObject",
              "object": "portal"
            },
            {
              "do": "setFlag",
              "flag": "branaAktivni",
              "value": true
            },
            {
              "do": "setDescription",
              "text": "Kvantový sál. Brána ožila – prstenec hučí a uprostřed se vlní světlo jako hladina. Stačí přistoupit blíž."
            },
            {
              "do": "setEffect",
              "effect": "electric",
              "intensity": 1
            }
          ]
        },
        {
          "actions": [
            {
              "do": "message",
              "text": "Tady není nic, co by šlo napájet. Takový zdroj energie by se hodil pro nějaký opravdu velký stroj…"
            }
          ]
        }
      ]
    }
  },
  "diary": {
    "background": "diary_transparent.png",
    "pages": [
      {
        "title": "Apokalypsa?",
        "left": [
          {
            "text": "Probudil jsem se před branami zničeného města a nic si nepamatuji. Na zemi se něco strašlivého stalo a civilizace se rozpadla... Vydávám se na cestu zjistit, k čemu došlo. A pokusím se zachránit svět!"
          },
          {
            "text": "<br>Nápisy ve městě tvrdí, že za apokalypsou stojí umělá inteligence.",
            "when": [
              {
                "visited": "13"
              }
            ]
          },
          {
            "text": "<br>Deník Martina Jiráska mluví o Projektu Roj – hmyzu, který navrhla AI, aby nasytila planetu.",
            "when": [
              {
                "found": "denik"
              }
            ]
          },
          {
            "text": "<br>Z rádia v bunkru se ozval hlas: <b>lidé ještě žijí!</b> Bunkr Sever, za bažinami.",
            "when": [
              {
                "flag": "radioSlyseno"
              }
            ]
          },
          {
            "text": "<br>Už vím, kdo jsem. Subjekt N-1 – člověk z roku 2025, kterého sem vytáhla kvantová brána.",
            "when": [
              {
                "flag": "identita"
              }
            ]
          }
        ],
        "image": "diary_rogue.jpg"
      },
      {
        "title": "Opuštěné město",
        "left": [
          {
            "text": "Našel jsem trosky opuštěného města, ve kterém už dlouho nikdo nežije. "
          },
          {
            "text": "Objevil jsem rozpadlou banku. ",
            "when": [
              {
                "visited": "4"
              }
            ]
          },
          {
            "text": "Nedaleko stojí zchátralá škola. ",
            "when": [
              {
                "visited": "3"
              }
            ]
          },
          {
            "text": "A taky knihovna. ",
            "when": [
              {
                "visited": "22"
              }
            ]
          },
          {
            "text": "Byl jsem i u zničené nemocnice. ",
            "when": [
              {
                "visited": "2"
              }
            ]
          },
          {
            "text": "A je tu i policejní stanice. ",
            "when": [
              {
                "visited": "14"
              }
            ]
          },
          {
            "text": "A viděl jsem i hřbitov.",
            "when": [
              {
                "visited": "18"
              }
            ]
          }
        ],
        "image": "diary_ruins.jpg"
      },
      {
        "title": "Nalezené předměty",
        "left": [
          {
            "text": "Ve městě toho k nalezení příliš není, ale přesto v něm můžu najít něco, co se může hodit.<br><u>Zatím jsem našel:</u>"
          },
          {
            "text": "<br>Deník Martina Jiráska.",
            "when": [
              {
                "found": "denik"
              }
            ]
          },
          {
            "text": "<br>Lahvičku s uspávacím prostředkem.",
            "when": [
              {
                "found": "lahvicka"
              }
            ]
          },
          {
            "text": "<br>Klíč na matice.",
            "when": [
              {
                "found": "klic"
              }
            ]
          },
          {
            "text": "<br>Svazek klíčů.",
            "when": [
              {
                "found": "klice"
              }
            ]
          },
          {
            "text": "<br>Papírek s heslem.",
            "when": [
              {
                "found": "papirek"
              }
            ]
          },
          {
            "text": "<br>Autobaterii.",
            "when": [
              {
                "found": "baterie"
              }
            ]
          },
          {
            "text": "<br>Ultrazvukovou zbraň.",
            "when": [
              {
                "found": "ultrazvukova"
              }
            ]
          },
          {
            "text": "<br>Knížku o binárním kódu.",
            "when": [
              {
                "found": "binarybook"
              }
            ]
          },
          {
            "text": "<br>Přístupovou kartu do laboratoře.",
            "when": [
              {
                "found": "labcard"
              }
            ]
          },
          {
            "text": "<br>Kapitánskou čepici.",
            "when": [
              {
                "found": "cepice"
              }
            ]
          }
        ],
        "image": "diary_backpack.jpg"
      },
      {
        "title": "Místní život",
        "when": [
          {
            "any": [
              {
                "visited": "47"
              },
              {
                "visited": "31"
              },
              {
                "visited": "56"
              },
              {
                "visited": "18"
              },
              {
                "visited": "13"
              },
              {
                "visited": "22"
              },
              {
                "visited": "26"
              },
              {
                "visited": "42"
              },
              {
                "visited": "43"
              },
              {
                "visited": "23"
              },
              {
                "visited": "30"
              },
              {
                "visited": "40"
              },
              {
                "visited": "41"
              }
            ]
          }
        ],
        "left": [
          {
            "text": "Už ve městě jsem potkal mravence velké jako pes. Něco tu není v pořádku – hmyz takhle obrovský přece nebývá. ",
            "when": [
              {
                "any": [
                  {
                    "visited": "18"
                  },
                  {
                    "visited": "13"
                  },
                  {
                    "visited": "22"
                  }
                ]
              }
            ]
          },
          {
            "text": "V nemocnici visí ze stropu slizké kokony. Něco se v nich líhne. ",
            "when": [
              {
                "visited": "26"
              }
            ]
          },
          {
            "text": "I přes nehostinné prostředí si život našel cestičku a v troskách civilizace něco žije! "
          },
          {
            "text": "V pouštní krajině najdeš nebezpečné čtyřnohé zubaté bestie, kterých je třeba se zbavit, nebo se jim aspoň vyhnout. ",
            "when": [
              {
                "visited": "47"
              }
            ]
          },
          {
            "text": "V bažinách žijí bažiňáci, odporná, ale zcela neškodná stvoření. ",
            "when": [
              {
                "visited": "31"
              }
            ]
          },
          {
            "text": "V nehostinné vulkanické krajině nalezneš neškodné brouky. ",
            "when": [
              {
                "visited": "56"
              }
            ]
          },
          {
            "text": "Ale také odporné, jedovaté a velmi nebezpečné pavouky.",
            "when": [
              {
                "visited": "57"
              }
            ]
          },
          {
            "text": " V bunkru na východě číhá obří kudlanka. Hlídá chodbu zarostlou chapadly.",
            "when": [
              {
                "visited": "65"
              }
            ]
          },
          {
            "text": " Na poušti na východě jsem viděl obří kobylku a pancéřovaného brouka velkého jako tank.",
            "when": [
              {
                "any": [
                  {
                    "visited": "42"
                  },
                  {
                    "visited": "43"
                  }
                ]
              }
            ]
          },
          {
            "text": " Nad severní cestou krouží obří můry s očima na křídlech.",
            "when": [
              {
                "visited": "30"
              }
            ]
          }
        ],
        "image": "diary_creatures.jpg"
      },
      {
        "title": "Pustina či divočina?",
        "when": [
          {
            "visited": "21"
          }
        ],
        "left": [
          {
            "text": "Sever pustiny tvoří děsivá toxická krajina, kde se rozprostírají kyselinová jezírka obklopená mrtvou vegetací. ",
            "when": [
              {
                "visited": "30"
              }
            ]
          },
          {
            "text": "Západní část pustiny tvoří drsná krajina plná mohutných vulkánů a skal. Lávová jezírka oslepují svou září a horko je téměř nesnesitelné. ",
            "when": [
              {
                "visited": "50"
              }
            ]
          },
          {
            "text": "Východní část pustiny je vyschlá a písčitá, s občasnými porosty odolných rostlin. Slunce nemilosrdně pálí a každý krok je vyčerpávající. ",
            "when": [
              {
                "visited": "40"
              }
            ]
          },
          {
            "text": "V pustině však můžeš najít tajná zařízení vyrobena lidmi, třeba laboratoře či bunkry.",
            "when": [
              {
                "visited": "59"
              }
            ]
          }
        ],
        "image": "diary_wasteland.jpg"
      },
      {
        "title": "Bunkry",
        "when": [
          {
            "visited": "43"
          }
        ],
        "left": [
          {
            "text": "Lidské stavby, které slouží jako úkryt před apokalypsou. "
          },
          {
            "text": "Vstup do bunkru bývá zabezpečen heslem.",
            "when": [
              {
                "visited": "46"
              }
            ]
          },
          {
            "text": " Bunkr na východě je mrtvý. Elektřina skoro nejde, vzduchotechnika selhala a jeho obyvatelé zemřeli ve svých postelích.",
            "when": [
              {
                "visited": "60"
              }
            ]
          },
          {
            "text": " Sklad potravin někdo úplně vyraboval.",
            "when": [
              {
                "visited": "62"
              }
            ]
          },
          {
            "text": " Konec hlavního koridoru ucpala obrovská chapadla. Tudy se dál nedostanu.",
            "when": [
              {
                "visited": "65"
              }
            ]
          }
        ],
        "image": "diary_bunkers.jpg"
      },
      {
        "title": "Projekt Roj",
        "when": [
          {
            "any": [
              {
                "found": "denik"
              },
              {
                "flag": "rojZaznam"
              },
              {
                "flag": "radioSlyseno"
              }
            ]
          }
        ],
        "left": [
          {
            "text": "Umělá inteligence dostala za úkol nasytit planetu. Navrhla geneticky upravený hmyz – Projekt Roj. Hmyz rostl, množil se a vytlačil lidi do bunkrů. "
          },
          {
            "text": "Projekt byl schválen <b>14. 3. 2038</b>. ",
            "when": [
              {
                "flag": "datumRoj"
              }
            ]
          },
          {
            "text": "Existuje pojistka: <b>sterilizační feromon</b>. Vyrobit se dá jen ze vzorku královny Roje – Matky.",
            "when": [
              {
                "flag": "rojZaznam"
              }
            ]
          }
        ],
        "right": [
          {
            "text": "<b>Co vím a co mám:</b>"
          },
          {
            "text": "<br>• Bunkr Sever za bažinami – lidé žijí!",
            "when": [
              {
                "flag": "radioSlyseno"
              }
            ]
          },
          {
            "text": "<br>• Lidé ze Severu otevřou jen tomu, kdo přinese feromon.",
            "when": [
              {
                "flag": "severMluvil"
              }
            ]
          },
          {
            "text": "<br>• Matka sídlí v hnízdě na konci koridoru východního bunkru.",
            "when": [
              {
                "flag": "chapadlaStazena"
              }
            ]
          },
          {
            "text": "<br>• ✔ Mám vzorek z Matky.",
            "when": [
              {
                "found": "vzorek"
              }
            ]
          },
          {
            "text": "<br>• ✔ Feromon je hotový!",
            "when": [
              {
                "found": "feromon"
              }
            ]
          },
          {
            "text": "<br>• V kvantovém sále stojí brána – Experiment Návrat.",
            "when": [
              {
                "visited": "75"
              }
            ]
          },
          {
            "text": "<br>• ✔ Mám energetický článek z letadla.",
            "when": [
              {
                "found": "clanek"
              }
            ]
          },
          {
            "text": "<br>• ✔ Kvantová brána žije.",
            "when": [
              {
                "flag": "branaAktivni"
              }
            ]
          }
        ],
        "image": "diary_projekt_roj.png"
      },
      {
        "title": "Larva ROJ-01",
        "when": [
          {
            "visited": "73"
          }
        ],
        "left": [
          {
            "text": "Larva ROJ-01 – první z Roje. Vylíhla se v inkubátoru biologické laboratoře a rozbila sklo zevnitř. "
          },
          {
            "text": "Z ní vzešla Matka a z Matky celý Roj. ",
            "when": [
              {
                "any": [
                  {
                    "flag": "rojZaznam"
                  },
                  {
                    "visited": "67"
                  }
                ]
              }
            ]
          },
          {
            "text": "V druhém inkubátoru se další larva pořád hýbe. Raději jsem na sklo neklepal."
          }
        ],
        "image": "diary_larva.jpg"
      },
      {
        "title": "Atlas Roje",
        "when": [
          {
            "any": [
              {
                "flag": "rojZaznam"
              },
              {
                "visited": "73"
              }
            ]
          }
        ],
        "left": [
          {
            "text": "Všechen hmyz Roje pochází z jedné larvy. Kudlanky, vosy, mravenci i pavouci mají stejný rezavě olivový krunýř, stejný sliz a stejné ostny. Jedna rodina. "
          },
          {
            "text": "Slabiny: ultrazvuk je zahání, ",
            "when": [
              {
                "any": [
                  {
                    "flag": "vosyZahnany"
                  },
                  {
                    "flag": "kudlankaZahnana"
                  }
                ]
              }
            ]
          },
          {
            "text": "sterilizační feromon by je mohl vyhubit úplně.",
            "when": [
              {
                "flag": "rojZaznam"
              }
            ]
          }
        ],
        "image": "diary_roj.jpg"
      },
      {
        "title": "Kudlanka",
        "when": [
          {
            "visited": "65"
          }
        ],
        "left": [
          {
            "text": "Obří kudlanka – zmutovaný hmyz velký jako auto. Nehybně čeká, dokud se kořist nepohne, a pak zaútočí rychlostí blesku. "
          },
          {
            "text": "Útěk je jediná šance. Postavit se jí znamená jistou smrt. ",
            "when": [
              {
                "visited": "66"
              }
            ]
          },
          {
            "text": "Zdá se, že hlídá chapadla na konci koridoru. Co se za nimi skrývá?"
          }
        ],
        "image": "diary_kudlanka.jpg"
      },
      {
        "title": "Vosy",
        "when": [
          {
            "visited": "33"
          }
        ],
        "left": [
          {
            "text": "V kokpitu letadla si obří vosy postavily hnízdo. Každá je velká jako kočka, žihadlo dlouhé jako nůž. "
          },
          {
            "text": "Holýma rukama je nezaženeš. ",
            "when": [
              {
                "notFlag": "vosyZahnany"
              }
            ]
          },
          {
            "text": "Ultrazvuk je vyhnal rozbitým oknem ven. Za hnízdem byl energetický článek.",
            "when": [
              {
                "flag": "vosyZahnany"
              }
            ]
          }
        ],
        "image": "diary_vosa.jpg"
      },
      {
        "title": "Matka",
        "when": [
          {
            "visited": "67"
          }
        ],
        "left": [
          {
            "text": "Matka – královna Roje. Prorostla celou zadní část východního bunkru. Kolem ní stovky vajec s larvami. "
          },
          {
            "text": "Na boku jí pulzuje žláza, ze které se šíří feromony. ",
            "when": [
              {
                "visited": "67"
              }
            ]
          },
          {
            "text": "Odebral jsem z ní vzorek. Teď z něj vyrobit feromon…",
            "when": [
              {
                "found": "vzorek"
              }
            ]
          }
        ],
        "image": "diary_matka.jpg"
      },
      {
        "title": "Robotické stráže",
        "when": [
          {
            "visited": "59"
          }
        ],
        "left": [
          {
            "text": "Důležité stavby bývají hlídané robotickými strážemi poháněnými umělou inteligencí. Tyto roboty nelze porazit silou - aby tě vpustili do hlídaného komplexu, musíš prokázat svou totožnost."
          }
        ],
        "image": "diary_roboguards.jpg"
      },
      {
        "title": "Robot Alfa",
        "when": [
          {
            "flag": "robotAktivni"
          }
        ],
        "left": [
          {
            "text": "Na hromadě šrotu jsem autobaterií oživil humanoidního robota Alfa druhé generace. Má poškozenou paměť a poslouchá jen velitele. "
          },
          {
            "text": "Podle poznámky Ing. Brože poslouchají Alfy každého, kdo nosí hodnostní insignie. ",
            "when": [
              {
                "flag": "poznamkaBroz"
              }
            ]
          },
          {
            "text": "Stačila kapitánská čepice z letadla – robot mě uznal za velitele! ",
            "when": [
              {
                "flag": "robotVelitel"
              }
            ]
          },
          {
            "text": "Zapojil jsem mu paměťové jádro. Uchovalo poslední vzkaz Dr. Jany Zvědavé. Alfa teď jde se mnou. ",
            "when": [
              {
                "flag": "robotOpraven"
              }
            ]
          },
          {
            "text": "Alfa se obětoval, když na nás v bunkru zaútočila kudlanka. Nikdy na něj nezapomenu.",
            "when": [
              {
                "flag": "robotObet"
              }
            ]
          }
        ],
        "right": [
          {
            "text": "<b>Úkoly:</b>"
          },
          {
            "text": "<br>• Najít něco, čím robotovi prokážu hodnost.",
            "when": [
              {
                "notFlag": "robotVelitel"
              }
            ]
          },
          {
            "text": "<br>• ✔ Robot mě uznal za velitele.",
            "when": [
              {
                "flag": "robotVelitel"
              }
            ]
          },
          {
            "text": "<br>• Zapojit kabely paměťového jádra.",
            "when": [
              {
                "flag": "robotVelitel"
              },
              {
                "notFlag": "robotOpraven"
              }
            ]
          },
          {
            "text": "<br>• ✔ Paměť opravena, Alfa jde se mnou.",
            "when": [
              {
                "flag": "robotOpraven"
              }
            ]
          }
        ],
        "image": "diary_alfa.jpg"
      },
      {
        "title": "Laboratoře",
        "when": [
          {
            "visited": "71"
          }
        ],
        "left": [
          {
            "text": "V laboratořích je prováděn nejrůznější výzkum - biologický, výzkum nových technologií, behaviorální výzkum apod. "
          },
          {
            "text": "Vstup do laboratoří bývá dobře chráněn, např. strážnými roboty. Proniknout se do nich dá s pomocí přístupových karet zaměstnanců.",
            "when": [
              {
                "visited": "59"
              }
            ]
          }
        ],
        "image": "diary_laborator.jpg"
      },
      {
        "title": "Historie lidstva",
        "subtitle": "(2023-2030)",
        "when": [
          {
            "visited": "22"
          }
        ],
        "left": [
          {
            "text": "V roce 2023 byl pro veřejnost uvolněn jazykový model umělé inteligence ChatGPT 3.5 od firmy OpenAI, který způsobil doslova revoluci a závody ve vývoji generativní umělé inteligence. Všichni začali masově vyvíjet nejrůznější nástroje AI. Bezpečnost a etické problémy spojené s AI téměř nikdo neřeší.",
            "when": [
              {
                "flag": "historie1"
              }
            ]
          }
        ],
        "right": [
          {
            "text": "AI nástroje jsou nasazovány do všech oblastí fungování lidské společnosti a vznikaly stále nové, chytřejší a výkonnější aplikace. Lidé předpokládají, že <u>AI výrazně lidstvu pomůže a zajistí mu blahobyt</u>. A postupně jí předávají stále více odpovědnosti - a v některých oblastech AI člověka skutečně překonává. Díky AI vznikají nové léky, nové zdroje energie, nové formy bydlení, nové technologie, <u>lidstvo čeká éra prosperity</u>.",
            "when": [
              {
                "flag": "historie1"
              }
            ]
          }
        ]
      },
      {
        "title": "Historie lidstva",
        "subtitle": "(2030-2035)",
        "when": [
          {
            "visited": "22"
          }
        ],
        "left": [
          {
            "text": "Vývoj AI je překotný, nikým neregulovaný. Umělé inteligenci je předáváno stále více odpovědnosti - AI je zodpovědna za naše zdraví, vzdělání, bydlení, bezpečnost, blahobyt. S pomocí AI vznikají první inteligentní humanoidní androidi ovládáni právě AI. V roce 2030 jsou otevřeny první školy bez lidských učitelů plně řízené pouze AI.",
            "when": [
              {
                "flag": "historie2"
              }
            ]
          }
        ],
        "right": [
          {
            "text": "Závislost na AI narůstá, všichni chtějí mít AI k dispozici a dokonce s ní být propojeni. To umožňuje speciální mozkový implantát - neurolink.<br><br> Nástroje AI jsou stále pokročilejší a velmi rychle se blíží příchod <u>obecné umělé inteligence (AGI)</u>. Ta je již schopna vyrovnat se svými znalostmi a dovednostmi člověku a dokonce ho překonat.",
            "when": [
              {
                "flag": "historie2"
              }
            ]
          }
        ]
      },
      {
        "title": "Historie lidstva",
        "subtitle": "(2035-2040)",
        "when": [
          {
            "visited": "22"
          }
        ],
        "left": [
          {
            "text": "V roce 2035 přichází plně funkční AGI, která byla vyvinuta právě s použitím umělé inteligence. Naopak lidské znalosti a dovednosti klesají, protože většinu problémů a mentálních výzev za člověka řeší umělá inteligence a člověk tedy nemusí mozek nijak zatěžovat. Díky neurolinku má velká část populace AI přístupnou 24 hodin denně.",
            "when": [
              {
                "flag": "historie3"
              }
            ]
          }
        ],
        "right": [
          {
            "text": "V roce 2038 schvaluje vláda na doporučení AI <u>Projekt Roj</u> – geneticky upravený hmyz, který má nasytit planetu, chránit úrodu a nahradit vymírající opylovače. V roce 2040 už je AI doslova všude… a hmyz začíná růst. #@$% (další stránky chybí)",
            "when": [
              {
                "flag": "historie3"
              }
            ]
          }
        ]
      }
    ]
  },
  "endings": {
    "feromon": {
      "title": "Feromon",
      "kind": "good",
      "image": "konec_feromon.jpg",
      "music": "A New Dawn.mp3",
      "text": "Z interkomu se ozvalo nevěřícné ticho. Pak dveře bunkru Sever zasyčely a otevřely se. Lidé – živí lidé! – zírali na lahvičku v tvé dlani.<br><br>Jejich vědci feromon během několika týdnů namnožili a vypustili ho větracími komíny do celé krajiny. Roj přestal klást vajíčka. Matky jedna po druhé utichly a obří hmyz začal vymírat.<br><br>Za rok se z bunkrů vynořily první rodiny a na spálené zemi vyrašila tráva. Nebude to snadné. Ale poprvé po letech je to <i>náš</i> svět.<br><br><span class=\"hl\">Konec Roje. Začátek lidí.</span>",
      "epilogue": [
        {
          "when": [
            {
              "flag": "robotObet"
            }
          ],
          "text": "Utrženou kovovou ruku robota Alfa jsi vynesl z bunkru. Teď visí u vchodu do Severu a na ní kapitánská čepice. Děti k ní nosí první květiny, které vyrašily.",
          "image": "konec_feromon_ruka.jpg"
        },
        {
          "when": [
            {
              "flag": "robotDoprovod"
            }
          ],
          "text": "Robot Alfa stojí u dveří bunkru Sever jako strážce. Kapitánskou čepici si prý nechá – sluší mu.",
          "image": "konec_feromon_alfa.jpg"
        },
        {
          "when": [
            {
              "flag": "identita"
            }
          ],
          "text": "A ty? Subjekt N-1 z roku 2025. Konečně víš, kdo jsi – a poprvé ti to nevadí."
        }
      ],
      "voices": {
        "vrvchs": "konec_feromon_vrvchs.mp3",
        "1lpybbd": "konec_feromon_1lpybbd.mp3",
        "1yx4zgo": "konec_feromon_1yx4zgo.mp3",
        "6zpmw5": "konec_feromon_6zpmw5.mp3",
        "nvcuza": "konec_feromon_nvcuza.mp3",
        "gqy3bi": "konec_feromon_gqy3bi.mp3",
        "3aksyh": "konec_feromon_3aksyh.mp3"
      },
      "images": {
        "1": "konec_feromon_1.jpg",
        "2": "konec_feromon_2.jpg",
        "3": "konec_feromon.jpg"
      }
    },
    "novyzacatek": {
      "title": "Nový začátek",
      "kind": "good",
      "image": "konec_novyzacatek.jpg",
      "music": "The Last Light.mp3",
      "text": "Svět se rozplynul v záblesku světla. Když jsi otevřel oči, stál jsi v zasedací síni plné lidí. Na obrazovce svítilo: <i>Hlasování o Projektu Roj – 14. 3. 2038</i>.<br><br>Postavil ses a mluvil. O troskách měst, o bunkrech, o kostrách v postelích, o kudlance v koridoru. Smáli se ti – dokud jsi jim neukázal deník, který ještě nikdo nenapsal.<br><br>Projekt Roj byl zamítnut. Umělá inteligence zůstala nástrojem, ne pánem. A rozhodnutí zůstala lidem.<br><br><span class=\"hl\">Rok 2044. Město žije.</span>",
      "epilogue": [
        {
          "when": [
            {
              "flag": "robotOpraven"
            }
          ],
          "text": "O pár let později potkáš v laboratoři Dr. Jany Zvědavé nového robota. Jmenuje se Alfa. Když tě uvidí, na vteřinu zaváhá – jako by si na něco vzpomínal.",
          "image": "konec_novyzacatek_alfa.jpg"
        },
        {
          "when": [
            {
              "flag": "identita"
            }
          ],
          "text": "Ta budoucnost už neexistuje. Experiment N-1 se nikdy nekonal a nikdo jiný si nepamatuje, co jsi viděl. Jen ty se občas v noci budíš ze snů o kudlankách."
        }
      ],
      "voices": {
        "eog7qb": "konec_novyzacatek_eog7qb.mp3",
        "9hxdtr": "konec_novyzacatek_9hxdtr.mp3",
        "1tj6bhh": "konec_novyzacatek_1tj6bhh.mp3",
        "1gyzvpi": "konec_novyzacatek_1gyzvpi.mp3",
        "12dxu6m": "konec_novyzacatek_12dxu6m.mp3",
        "1sbqj30": "konec_novyzacatek_1sbqj30.mp3"
      },
      "images": {
        "1": "konec_novyzacatek_1.jpg",
        "2": "konec_novyzacatek_2.jpg",
        "3": "konec_novyzacatek_3.jpg",
        "4": "konec_novyzacatek.jpg"
      }
    },
    "smycka": {
      "title": "Smyčka",
      "kind": "twist",
      "image": "konec_smycka.jpg",
      "music": "Whispering Shadows.mp3",
      "text": "Brána tě vyplivla v roce 2031 – o sedm let dřív, než bylo potřeba. Nikdo ti nevěřil. Kdo by věřil bláznovi, který mluví o obřím hmyzu? Usadil ses, začal učit na místní škole a roky plynuly.<br><br>Jednoho večera jsi otevřel nový sešit a začal psát: <i>„Věřili jsme, že nás umělá inteligence spasí…“</i><br><br>A tehdy ti to došlo. <span class=\"hl\">Jmenuješ se Martin Jirásek.</span> A deník, který jsi kdysi našel v rozpadlé škole, píšeš právě teď.<br><br>Možná to příště zvládneš líp. Bez správného data to nepůjde.",
      "epilogue": [
        {
          "when": [
            {
              "flag": "robotObet"
            }
          ],
          "text": "Občas se ti zdá o robotovi, který se pro tebe obětoval. Do deníku o něm nikdy nenapíšeš. Kdo by ti věřil?",
          "image": "konec_smycka_sen.jpg"
        }
      ],
      "voices": {
        "5iu19r": "konec_smycka_5iu19r.mp3",
        "8l1fbi": "konec_smycka_8l1fbi.mp3",
        "1lm57vs": "konec_smycka_1lm57vs.mp3",
        "8s2gjp": "konec_smycka_8s2gjp.mp3",
        "1cctb8": "konec_smycka_1cctb8.mp3"
      },
      "images": {
        "1": "konec_smycka_1.jpg",
        "2": "konec_smycka.jpg",
        "3": "konec_smycka_3.jpg"
      }
    },
    "matka": {
      "title": "Matka",
      "kind": "bad",
      "image": "konec_matka.jpg",
      "music": "The Last Unresolved Note.mp3",
      "text": "Vrhl ses na Matku… Desítky chapadel tě v okamžiku sevřely. Nebolelo to. Jen jsi cítil, jak se tvé myšlenky rozpouštějí v tichém, nekonečném bzukotu tisíců křídel.<br><br><span class=\"hl\">Roj má nového člena.</span>",
      "epilogue": [
        {
          "when": [
            {
              "flag": "robotDoprovod"
            }
          ],
          "text": "Robot Alfa stál u vchodu do hnízda a volal „VELITELI!“, dokud mu nedošla baterie.",
          "image": "konec_matka_alfa.jpg"
        }
      ],
      "voices": {
        "f4nko0": "konec_matka_f4nko0.mp3",
        "1666mzl": "konec_matka_1666mzl.mp3",
        "1huaiyg": "konec_matka_1huaiyg.mp3"
      },
      "images": {
        "1": "konec_matka.jpg",
        "2": "konec_matka_2.jpg"
      }
    }
  }
};
