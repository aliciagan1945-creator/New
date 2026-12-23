cd "$(dirname "$0")"
for i in 1 2 3; do (echo "window.CAST=$i;"; cat sets.js) > s$i.js; node shot.cjs s$i.js c$i.png 1080 1920 & done; wait
python3 -I -c "
from PIL import Image,ImageDraw,ImageFont
a=Image.new('RGB',(1950,1155))
for i in(1,2,3):a.paste(Image.open(f'c{i}.png').convert('RGB').resize((650,1155)),((i-1)*650,0))

d=ImageDraw.Draw(a);F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
for i,t in enumerate(['SWITCHBOARD OPERATOR','LATE CLERK','JACK CREW FOREMAN']):
    x=i*650;d.rectangle((x,1070,x+650,1155),fill=(18,16,14));d.text((x+22,1080),str(i+1),font=ImageFont.truetype(F,54),fill=(255,190,70));d.text((x+80,1096),t,font=ImageFont.truetype(F,34),fill='white')
    if i:d.rectangle((x-3,0,x+3,1155),fill=(18,16,14))
a.save('p.png')"
