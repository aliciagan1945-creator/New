import cv2,numpy as np,sys
fs=sys.argv[1].split(',');n=int(sys.argv[3]);T=[]
for f in fs:
    a=cv2.resize(cv2.imread(f'{sys.argv[4]}/{int(f):04d}.jpg'),(330,587),interpolation=cv2.INTER_AREA);cv2.putText(a,f,(8,28),0,.8,(0,0,255),2);T.append(a)
while len(T)%n:T.append(T[0]*0)
cv2.imwrite(sys.argv[2],np.vstack([np.hstack(T[i:i+n]) for i in range(0,len(T),n)]))
