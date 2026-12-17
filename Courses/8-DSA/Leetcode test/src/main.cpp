class MinStack {
private:
    int size;
    int cap;
    int min;
    long long* stackArr;
    long long* minArr;
public:
    MinStack() {
        cap = 10;
        size = 0;
        stackArr = new long long[cap];
        minArr = new long long[cap];
    }

    ~MinStack(){
        delete[] stackArr;
        delete[] minArr;
    }
    
    void extend(){
        int* newStack = new int[cap * 2];
        int* newMin = new int[cap * 2];
        for(int i = 0; i < size; i++){
            newStack[i] = stackArr[i];
            newMin[i] = minArr[i];
        }
        cap *= 2;
        stackArr = newStack;
        minArr = newMin;
        delete[] newStack;
        delete[] newMin;
    }
    /*void shrink(){
        int* arr2 = new int[cap / 2];
        for(int i = 0; i < size; i++) arr2[i] = arr[i];
        cap /= 2;
        arr = arr2;
        delete[] arr2;
    }*/

    void push(int val) {
        if(size == cap) extend();
        size++;
        stackArr[size] = val;
        minArr[size] = (val < minArr[size - 1]) ? val : minArr[size - 1];
    }
    
    void pop() {
        // if(cap < size / 2) shrink();
        size--;
    }
    
    int top() {
        return stackArr[size];
    }
    
    int getMin() {
        return minArr[size];
    }
};

/**
 * Your MinStack object will be instantiated and called as such:
 * MinStack* obj = new MinStack();
 * obj->push(value);
 * obj->pop();
 * int param_3 = obj->top();
 * int param_4 = obj->getMin();
 */