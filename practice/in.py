# def sumzero(arr):
#     prefix_sum=0
#     seen=set()
#     for sum in arr:
#         prefix_sum+=sum
#         if prefix_sum==0 or prefix_sum in seen:
#             return True 
#         seen.add(prefix_sum)
#     return False
# print(sumzero([1, 2, -3, 4, 5]))

# def sumzero(arr):
#     n=len(arr)
#     for i in range(len(arr)):
#         curr_sum=0
#         for j in range(i,n):
#             curr_sum+=arr[j]
#             if curr_sum==0:
#                 print(f"{i} and {j}")
    
# arr=list(map(int, input().split()))
# sumzero(arr)

# def max_product(arr):
#     max_pr=arr[0]
#     min_pr=arr[0]
#     result=arr[0]
#     for i in range(1,len(arr)):
#         num=arr[i]
#         if num<0:
#             max_pr, min_pr=min_pr, max_pr
#         max_pr=max(num, max_pr*num)
#         min_pr=min(num,min_pr*num)
        
#         result=max(result, max_pr)
#     return result
# arr=list(map(int,input().split()))
# print(max_product(arr))    

# def max_sumad(arr):
#     incl=arr[0]
#     excl=0
#     for i in range(1,len(arr)):
#         new_excl=max(incl,excl)
#         incl=excl+arr[i]
#         excl=new_excl
#     return max(incl,excl)
# arr=list(map(int,input().split()))
# print(max_sumad(arr))

# def count_zero(arr):
#     countzero=arr.count(0)
#     for i in range(countzero):
#         arr[i]=0
#     for i in range(countzero,len(arr)):
#         arr[i]=1
#     return arr
# arr=[1,0,0,1,1,0]
# print(count_zero(arr))

# def merge(arr1,arr2):
#     n=len(arr1)
#     m=len(arr2)
#     for i in range(n):
#         if arr1[i]>arr2[0]:
#             arr1[i],arr2[0]=arr2[0],arr1[i]
#             first=arr2[0]
#             k=1
#             while k<m and arr2[k]<first:
#                 arr2[k-1]=arr2[k]
#                 k+=1
#                 arr2[k-1]=first
#     print(arr1)
#     print(arr2)
# arr1=[1,3,5,7]
# arr2=[2,6,8,9]
# merge(arr1,arr2)

# def kadan(arr):
#     max_sum=arr[0]
#     vurr_sum=arr[0]
#     for i in range(1,len(arr)):
#         vurr_sum=max(arr[i],vurr_sum+arr[i])
#         max_sum=max(vurr_sum,max_sum)
#     return max_sum
# arr=[-2, -3, 4, -1, -2, 1, 5, -3]
# print(kadan(arr))

# def combinations(arr,k,start,current):
#     if len(current)==k:
#         print(current)
#         return
#     for i in range(start,len(arr)):
#         current.append(arr[i])
#         combinations(arr,k,i,current)
#         current.pop()
# arr=[1,2,3]
# print(combinations(arr,2,0,[]))

# def combine(remaining,start,current):
#     if remaining==0:
#         print(current)
#         return
#     for num in  range(start,remaining+1):
#         current.append(num)
#         combine(remaining-num,num,current)
#         current.pop()
# arr=[1,2,3,4,5]
# print(combine(5,1,[]))

# def print_ap(arr):
#     n=len(arr)
#     for j in range(1,n-1):
#         i=j-1
#         k=j+1
#         while i>=0 and k<n:
#             if arr[i]+arr[k]==2*arr[j]:
#                 print(arr[i],arr[j],arr[k])
#                 i-=1
#                 k+=1
#             elif arr[i]+arr[k]<2*arr[j]:
#                 k+=1
#             else:
#                 i-=1
# arr=[1,3,5,7,9]
# print(print_ap(arr))

# def maxproduct(arr):
#     if not arr:
#         return 0
#     max_far=arr[0]
#     min_end=arr[0]
#     max_end=arr[0]
#     for i in range(1,len(arr)):
#         x=arr[i]
#         temp_max=max(x,max_end*x,min_end*x)
#         temp_min=max(x,max_end*x,min_end*x)
#         max_end=temp_max
#         min_end=temp_min
#         max_far=max(max_far,max_end)
#     return max_far
# arr=[2,3,-3,4]
# print(maxproduct(arr))
        
# def decreasing(arr):
#     n=len(arr)
#     if n==0:
#         return 0
#     dp=[1] * n
#     for i in range(n):
#         for j in range(i):
#             if arr[j]>arr[i]:
#                 dp[i]=max(dp[i],dp[j]+1)
                
#     return max(dp)
# arr=[20, 10, 15, 5, 3, 1]
# print(decreasing(arr))

# def increasing(arr):
#     n=len(arr)
#     if n==0:
#         return n
#     dp=[1]*n
#     for i in range(n):
#         for j in range(i):
#             if arr[j]<arr[i]:
#                 dp[i]=max(dp[i],dp[j]+1)
#     return max(dp)
# arr=[10, 9, 2, 5, 3, 7, 101, 18]
 #print(increasing(arr))

# def max_profit(arr):
#     profit=0
#     for i in range(1,len(arr)):
#       if arr[i]>arr[i-1]:
#           profit+=arr[i]-arr[i-1]
#     return profit
# arr=[7, 1, 5, 3, 6, 4]
# print(max_profit(arr))

# def max_sum(arr1,arr2):
#     i,j=0,0
#     sum1,sum2=0,0
#     result=0
#     m,n=len(arr1),len(arr2)
#     while i<m and j<n:
#         if arr1[i]<arr2[j]:
#             sum2+=arr2[j]
#             j+=1
#         else:
#             result+=max(sum1,sum2)
#             result+=arr1[i]
#             sum1=0
#             sum2=0
#             i+=1
#             j+=1
#     while i<m:
#         sum1+=arr1[i]
#         i+=1
#     while j<n:
#         sum2+=arr2[j]
#         j+=1        
#     result=max(sum1,sum2)
#     return result
# arr1=[2, 3, 7, 10, 12]
# arr2=[1, 5, 7, 8]
# print(max_sum(arr1,arr2))

# def decode(encoded,first):
#     n=len(encoded)+1
#     arr=[0]*n
#     arr[0]=first
#     for i in range(len(encoded)):
#         arr[i+1]=arr[i]^encoded[i]
#     return arr
# encoded=[1,2,3]
# first=1
# print(decode(encoded,first))    

# def triple_sum(arr,target):
#     arr.sort()
#     n=len(arr)
#     for i in range(n-2):
#         left, right=i+1,n-1
#         while left<right:
#             current_sum=arr[i]+arr[left]+arr[right]
#             if current_sum==target:
#                 return [arr[i],arr[left],arr[right]]
#             elif current_sum <target:
#                 left +=1
#             else:
#                 right -=1
#     return None
# arr=[12, 3, 4, 1, 6, 9]
# target=24
# print(triple_sum(arr,target))

# def rearrnage(A):
#     n=len(A)
#     for i in range(n):
#         target=A[i]%n
#         A[target]+=n*i
        
#     for i in range(n):
#         A[i]//=n
#     return A
# A=[2,0,1]
# print(rearrnage(A))

# def symetric(pairs):
#     seen=set()
#     found=set()
#     for a,b in pairs:
#         if (b,a) in seen:
#             print (f"{a},{b}and {b},{a}")
#         seen.add((a,b))
# pairs=[(1, 2), (2, 1), (3, 4), (5, 6), (4, 3)]
# print(symetric(pairs))
                       
# def can_split(arr):
#     total=sum(arr)
#     if total %2 !=0:
#         return False
#     target=total//2
#     running=0
#     for i in range(len(arr)-1):
#         running +=arr[i]
#         if running ==target:
#             return True
#     return False
# print(can_split([1, 2, 3, 6]))   # True (split after index 2)
# print(can_split([1, 2, 3, 4])) 

# def twopointer(arr):
#     left=0
#     for right in range(len(arr)):
#         if arr[right]==1:
#             arr[left],arr[right]=arr[right],arr[left]
#             left +=1
#     return arr
# arr=[1,0,0,1,1,0]
# print(twopointer(arr))

# def dupicate(arr):
#     seen=set()
#     for num in arr:
#         if num in seen:
#             return num
#         seen.add(num)
#     return None
        
# arr=[1,3,4,3,5] 
# print(dupicate(arr))


    