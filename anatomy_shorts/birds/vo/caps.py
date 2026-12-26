import json,re,difflib,unicodedata
V={7:("08428299","""Gusto mo ng hari ng gubat na lumilipad? Gumawa ka ng Philippine Eagle! Kaso, masikip ang gubat. Sasabit ang pakpak niya sa mga puno. Kaya gawin mong malapad ang pakpak, halos dalawang metro. At dagdagan mo ng mahabang buntot, para may manibela siya. Kaso, magaling magtago ang pagkain niya. Kaya bigyan mo siya ng matang mas malinaw pa kaysa sa'yo. Kaso, unggoy ang huhulihin niya! Kaya lagyan mo ng kukong umaabot sa sampung sentimetro. At tukang kabilang sa pinakamalaki sa lahat ng agila. Balutan mo ng balahibo. At kapag nagalit siya, tatayo ang korona! Ayan, may Philippine Eagle ka na. Kaso, isang itlog lang siya kada dalawang taon. At sa buong Pilipinas, tinatayang tatlong daan at siyamnapu't dalawang pares na lang ang natitira. Kapag naubos ang gubat, ubos na rin ang hari. I-share mo ito, bago siya maging alamat.""",
"lumilipad? eagle! masikip sasabit malapad dalawang metro. buntot, manibela magtago matang malinaw unggoy kukong sampung sentimetro. tukang pinakamalaki balahibo. nagalit korona! itlog tatlong siyamnapu't pares ubos hari. i-share alamat."),
10:("0891615c","""Gusto mo ng ibon na martilyo ang ulo? Gumawa ka ng woodpecker! Kaso, dalawampung beses siyang pumupukpok kada segundo. At ang tama sa utak, umaabot sa apat na raang g. Mas mababa pa roon, hilo ka na! Kaya lalagyan mo ng foam ang bungo? Mali! Kapag may foam, hihina ang pukpok. Kaya tigasan mo ang bungo, parang totoong martilyo. Kaso, paano ang utak? Liitan mo! Kapag maliit ang utak, mas kaya nito ang bawat hampas. Kaso, nasa loob ng kahoy ang pagkain. Kaya bigyan mo siya ng sobrang habang dila. Kaso, saan mo itatago? Ipulupot mo sa likod ng bungo! Kaso, mahuhulog siya sa puno. Kaya patigasin mo ang buntot, para may pangtukod siya. Balutan mo ng balahibo. Ayan, may woodpecker ka na! Ikaw, ilang beses ka nang nauntog ngayong linggo? I-comment mo na!""",
"martilyo martilyo. ulo? woodpecker! dalawampung raang hilo foam mali! hihina tigasan utak? liitan maliit pagkain. dila. itatago? ipulupot mahuhulog buntot, pangtukod balahibo. nauntog i-comment"),
2:("927c6a61","""Gusto mo ng alarm clock na hindi nalo-lowbat? Gumawa ka ng tandang! Kaso, sobrang lakas ng tilaok niya. Umaabot sa isandaan at apatnapu't dalawang decibels, sa mismong tainga niya! Kaso, siya ang unang mabibingi. Kaya lagyan mo ng pinto ang tainga. Pagbuka ng tuka, sumisikip ang butas. At natatakpan pa ang kalahati ng eardrum. May sarili siyang earplug! Kaso, paano kung may masira pa rin sa loob? Kaya bigyan mo siya ng hair cells na tumutubo ulit. Ang sa'yo, kapag nasira, wala na. Kaso, madilim pa. Paano niya malalaman na umaga na? Kaya lagyan mo ng orasan ang utak niya. Kaya tumitilaok na siya, bago pa sumikat ang araw! Balutan mo ng balahibo. Ayan, may tandang ka na! Sinong kapitbahay mo ang may ganito? I-tag mo na!""",
"nalo-lowbat? tandang! lakas isandaan apatnapu't decibels, tainga mabibingi. pinto sumisikip kalahati earplug! masira tumutubo wala madilim umaga orasan tumitilaok araw! balahibo. kapitbahay i-tag")}
NUM={"10":"sampung","42":"apatnaputdalawang","cm":"sentimetro"}
n=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
for k,(f,txt,hi) in V.items():
    W=json.load(open(f+".json"));A="";T=[]
    for w,a,b in W:
        q=NUM.get(n(w),n(w)); 
        for i,c in enumerate(q):A+=c;T.append(a+(b-a)*i/len(q))
    ws=txt.split();B="";own=[]
    for i,w in enumerate(ws):
        for c in n(w):B+=c;own.append(i)
    m={}
    for a,b,s in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
        for i in range(s):m[b+i]=T[a+i]
    print(k,"matched chars %.1f%%"%(100*len(m)/len(B)))
    ks=sorted(m);st=[]
    pos=0
    for i,w in enumerate(ws):
        L=len(n(w));p=pos;pos+=L
        if p in m:st.append(m[p]);continue
        lo=[x for x in ks if x<p];hi_=[x for x in ks if x>p]
        a=lo[-1] if lo else hi_[0];b=hi_[0] if hi_ else a
        st.append(m[a]+(m[b]-m[a])*(p-a)/max(1,b-a))
    H=set(hi.split());dur=W[-1][2]
    out=[];cur=[]
    def flush():
        global cur
        if cur:out.append((st[cur[0]]," ".join(re.sub(r"[,.]","",ws[i]) for i in cur).upper(),next((re.sub(r"[,.]","",ws[i]).upper() for i in cur if ws[i].lower() in H),"")));cur=[]
    for i,w in enumerate(ws):
        if cur and (len(" ".join(ws[j] for j in cur+[i]))>13 or len(cur)>=3 or (any(ws[j].lower() in H for j in cur) and w.lower() in H)):flush()
        cur.append(i)
        if w[-1] in ",.!?":flush()
    flush()
    with open(f"caps_{k}.txt","w") as o:
        for i,(s,t,h) in enumerate(out):
            a=max(0,round(s*30)-1);e=(round(out[i+1][0]*30)-1) if i+1<len(out) else round(dur*30)+20
            o.write(f"{a}\t{max(e,a+3)}\t{t}\t{h}\n")
    print(len(out)," | ".join(f"{t}@{s:.2f}" for s,t,h in out))
