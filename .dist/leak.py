bucketCapacity=4
leakRate=3
bucketRemainder=0
sent=0
Received=0
n=int(input("ente rnumber"))
packetsSize=[]
for i in range(n):
    packetsSize.append(int(input(f"enter {i+1} number of packets")))
print("Clockt\tPacket size\tReceived\tSent\tbucketRemainder")
for i in range(len(packetsSize)):
    if packetsSize[i]+bucketRemainder<=bucketCapacity:
        Received=packetsSize[i]
        bucketRemainder+=Received
    else:
        Received=-1
    if bucketRemainder<=leakRate:
        sent=bucketRemainder
        bucketRemainder=0
    else:
        sent=leakRate
        bucketRemainder-=1
    if Received==-1:
      print(f"{i}\t{packetsSize[i]}\t\tDropped\t\t{sent}\t\t{bucketRemainder}")
    else:
        print(f"{i}\t{packetsSize[i]}\t\tReceived\t\t{sent}\t\t{bucketRemainder}")


