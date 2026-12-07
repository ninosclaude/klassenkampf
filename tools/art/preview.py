import sys
from PIL import Image
from px import anchored_frame
def contact(frames, path, scale=3, bg=(40,80,168,255)):
    ims=[(n,anchored_frame(l)[0]) for n,l in frames.items()]
    W=sum(i.size[0]+6 for _,i in ims); H=max(i.size[1] for _,i in ims)+6
    sheet=Image.new('RGBA',(W,H),bg); x=3
    for n,i in ims:
        sheet.alpha_composite(i,(x,H-3-i.size[1])); x+=i.size[0]+6
    sheet=sheet.resize((W*scale,H*scale),Image.NEAREST); sheet.save(path)
