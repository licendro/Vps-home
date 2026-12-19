#!/usr/bin/env bash
# Genere les sons de l'ATM (synthese ffmpeg, libres de droits) dans web/sounds/
set -euo pipefail
cd "$(dirname "$0")/../web/sounds"
enc=(-c:a libvorbis -q:a 5 -ar 44100 -ac 1 -y -loglevel error)
# bip de touche : 1 kHz court avec attaque/relache douces
ffmpeg -f lavfi -i "aevalsrc='0.5*sin(2*PI*1046*t)*exp(-t*28)':d=0.12" "${enc[@]}" beep.ogg
# aspiration de carte : moteur (dents de scie filtrees) + frottement (bruit rose)
ffmpeg -f lavfi -i "aevalsrc='0.35*(2*mod(t*(95+40*t),1)-1)*(0.6+0.4*sin(2*PI*31*t))*min(1,t*12)*min(1,(1.1-t)*6)':d=1.1" \
       -f lavfi -i "anoisesrc=c=pink:a=0.18:d=1.1" \
       -filter_complex "[1]bandpass=f=2400:w=1800,volume=0.7[n];[0]lowpass=f=900[m];[m][n]amix=inputs=2:normalize=0,afade=t=out:st=0.9:d=0.2" "${enc[@]}" card_in.ogg
ffmpeg -i card_in.ogg -af areverse "${enc[@]}" card_out.ogg
# erreur : deux tons descendants
ffmpeg -f lavfi -i "aevalsrc='0.32*sgn(sin(2*PI*(if(lt(t,0.2),440,311))*t))*if(between(t,0.18,0.22),0,1)*exp(-max(0,t-0.22)*3)':d=0.6" -af "lowpass=f=2500" "${enc[@]}" error.ogg
# surprise : arpege joyeux + glissando "coucou" + petite cloche
ffmpeg -f lavfi -i "aevalsrc='0.28*sin(2*PI*(if(lt(t,0.13),523,if(lt(t,0.26),659,if(lt(t,0.39),784,if(lt(t,0.6),1046,if(lt(t,0.75),784,1318))))))*t)*exp(-mod(t,0.13)*6)':d=1.0" \
       -f lavfi -i "aevalsrc='0.22*sin(2*PI*(600*t+900*t*t))*min(1,t*8)*exp(-t*1.6)':d=1.4" \
       -f lavfi -i "aevalsrc='0.25*sin(2*PI*1568*t)*exp(-t*3)+0.12*sin(2*PI*3136*t)*exp(-t*5)':d=1.5" \
       -filter_complex "[1]adelay=1000|1000[b];[2]adelay=2350|2350[c];[0][b][c]amix=inputs=3:normalize=0,aecho=0.8:0.6:60:0.25,afade=t=out:st=3.4:d=0.5" "${enc[@]}" surprise.ogg
ls -la
