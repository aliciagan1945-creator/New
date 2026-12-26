import json
L="""This building is moving.|And there are six hundred people working inside.|It's nineteen thirty, in Indianapolis.|The phone company needs a bigger headquarters, and this one is in the way.|Simple. Knock it down.|Except the city's phone calls run through here.|Shut it off, and the lines go dead.|So they try something ridiculous.|Move the whole thing.|Eight stories. Eleven thousand tons.|First, they lift it off its foundation with jacks.|Then they slide heavy rollers underneath.|But what about the pipes?|One inch of movement, and they snap.|So they swap them for long, flexible hoses.|Water, gas and power stay on.|Now, push.|About fifteen inches an hour.|So slow, the workers inside barely feel it.|Even the entrance walkway moves with them.|One month later, the building has slid, turned ninety degrees, and slid again.|And the phones never stopped working.|So, would you have gone to work that day?|Tell me in the comments, and follow for more true stories that sound fake.""".split('|')
mn={1:2.1,5:2.0,9:1.5,10:2.5,14:2.6,15:2.9,16:2.3,17:1.5,18:2.3,21:5.0,23:3.3,24:5.0}
t=0;o=[]
for i,l in enumerate(L,1):
    d=max(len(l.split())/3.15+.28,mn.get(i,0));o.append(dict(n=i,s=round(t,3),e=round(t+d,3),text=l));t+=d
json.dump(o,open('cues.json','w'),indent=1);print(len(L),t)
