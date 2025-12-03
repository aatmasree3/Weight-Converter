n=int(input("enter number"))
distMatrix=[]
nodes=[]
for i in range(n):
    b=[]
    node = {"distance": [], "from": []}
    for j in range(n):
        dist = int(input(f"Enter the distance from node {chr(65 + i)} to node {chr(65 + j)}: "))
        node["distance"].append(dist)
        node["from"].append(j)
        b.append(dist)
        distMatrix.append(b)
        nodes.append(node)

print("\nDistance Matrix:")
for row in distMatrix:
    print(row)
print("\nInitial Node Structures:")
for node in nodes:
    print(node)

for i in range(n):
    for j in range(n):
        for k in range(n):
            if nodes[i]["distance"][j] > distMatrix[i][k] + distMatrix[k][j]:
                nodes[i]["distance"][j]=distMatrix[i][k]+distMatrix[k][j]
                nodes[i]["from"][j]=k

for i in range(n):
    print(f"\nDistance table for node {chr(i + 65)}:")
    for j in range(n):
        print(f"\tTO NODE {chr(j+65)} via {chr(nodes[i]['from'][j]+65)} ,distance:{nodes[i]['from'][j]}")




