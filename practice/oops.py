class main:
    def __init__(self,name,surname):
        self.name=name
        self.surname=surname
    
    def display(self):
        print("Name is:",self.name,self.surname)
       
if __name__=="__main__":
    object=main("Rushikesh","khaire")
    object.display()
        