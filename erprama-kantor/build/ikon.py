# Membuat ikon aplikasi (asli, bukan milik pihak lain): python3 build/ikon.py
from PIL import Image, ImageDraw
import os
S=1024; im=Image.new('RGBA',(S,S)); d=ImageDraw.Draw(im); here=os.path.dirname(os.path.abspath(__file__))
d.rounded_rectangle((40,40,984,984),200,fill='#1b2340')
d.rounded_rectangle((250,190,640,740),36,fill='#ffffff')
for y,w in((290,250),(370,250),(450,170)): d.rounded_rectangle((315,y,315+w,y+34),17,fill='#9aa3bd')
d.rounded_rectangle((430,500,810,840),36,fill='#d2463d')
for x in(557,683): d.line((x,500,x,840),fill='#ffffff',width=20)
for y in(613,727): d.line((430,y,810,y),fill='#ffffff',width=20)
im.resize((512,512),Image.LANCZOS).save(here+'/icon.png'); im.save(here+'/icon.ico',sizes=[(s,s) for s in(16,24,32,48,64,128,256)])
