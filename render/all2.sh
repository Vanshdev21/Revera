cd "$(dirname "$0")"
env/bin/python seq.py 1600x900 56 seq 56,28,42,21,35,49,24,31,38,45,52,18,20 && node pack2.mjs && echo KEYS
env/bin/python seq.py 1600x900 56 seq && node pack2.mjs && echo SEQDONE
env/bin/python layers2.py 1920x1080 130 layers2 && echo LAYERSDONE
env/bin/python film.py l 1600x900 40 film_l && echo FILMLDONE
env/bin/python film.py p 720x1280 40 film_p && echo ALLDONE
